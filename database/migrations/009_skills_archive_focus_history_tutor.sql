-- LogicGalaxy Migration 009: Skill Archiving, Fullscreen/Focus Monitoring History & AI Tutor Assistance Tracking
-- Non-destructive additive migration preserving all existing user accounts, skills, questions, progress, and achievements.

-- 1. Soft-archive support for tracked skills (never deletes historical evidence)
ALTER TABLE public.user_skills
  ADD COLUMN IF NOT EXISTS is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_user_skills_user_active
  ON public.user_skills(user_id, is_archived);

-- 2. Assessment session focus mode, interruption metadata, and tutor-assisted flag
ALTER TABLE public.assessment_sessions
  ADD COLUMN IF NOT EXISTS focus_mode TEXT NOT NULL DEFAULT 'standard',
  ADD COLUMN IF NOT EXISTS interruption_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS last_interruption_reason TEXT,
  ADD COLUMN IF NOT EXISTS interrupted_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS resumed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS assisted_by_tutor BOOLEAN NOT NULL DEFAULT FALSE;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'assessment_sessions_focus_mode_check'
      AND conrelid = 'public.assessment_sessions'::regclass
  ) THEN
    ALTER TABLE public.assessment_sessions DROP CONSTRAINT assessment_sessions_focus_mode_check;
  END IF;
END $$;

ALTER TABLE public.assessment_sessions
  ADD CONSTRAINT assessment_sessions_focus_mode_check
  CHECK (focus_mode IN ('standard', 'fullscreen', 'fullscreen_camera'));

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'assessment_sessions_status_check'
      AND conrelid = 'public.assessment_sessions'::regclass
  ) THEN
    ALTER TABLE public.assessment_sessions DROP CONSTRAINT assessment_sessions_status_check;
  END IF;
END $$;

ALTER TABLE public.assessment_sessions
  ADD CONSTRAINT assessment_sessions_status_check
  CHECK (status IN ('in_progress', 'completed', 'abandoned', 'interrupted'));

-- 3. Private neutral Assessment Session Focus History (metadata only — NEVER images, video, or biometrics)
CREATE TABLE IF NOT EXISTS public.assessment_focus_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.assessment_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK (
    event_type IN (
      'fullscreen_exited',
      'tab_switched',
      'window_hidden',
      'camera_unavailable',
      'camera_permission_revoked',
      'presence_unconfirmed',
      'session_resumed'
    )
  ),
  reason_label TEXT NOT NULL,
  completed_questions INTEGER NOT NULL DEFAULT 0 CHECK (completed_questions >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_assessment_focus_events_user
  ON public.assessment_focus_events(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_assessment_focus_events_session
  ON public.assessment_focus_events(session_id, created_at DESC);

ALTER TABLE public.assessment_focus_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "focus_events_select_own" ON public.assessment_focus_events;
CREATE POLICY "focus_events_select_own"
  ON public.assessment_focus_events FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "focus_events_insert_own" ON public.assessment_focus_events;
CREATE POLICY "focus_events_insert_own"
  ON public.assessment_focus_events FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "focus_events_delete_own" ON public.assessment_focus_events;
CREATE POLICY "focus_events_delete_own"
  ON public.assessment_focus_events FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());
