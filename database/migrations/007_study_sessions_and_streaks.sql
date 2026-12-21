-- LogicGalaxy Migration 007: Active Study Time Tracking, Practice Modes & Scenario Titles
-- Non-destructive additive migration preserving all existing student records.

-- 1. Optional scenario headline on public.questions
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS scenario_title TEXT;

-- 2. Extend assessment_sessions mode check to support separate practice & mistake-review modes
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'assessment_sessions_mode_check'
      AND conrelid = 'public.assessment_sessions'::regclass
  ) THEN
    ALTER TABLE public.assessment_sessions DROP CONSTRAINT assessment_sessions_mode_check;
  END IF;
END $$;

ALTER TABLE public.assessment_sessions
  ADD CONSTRAINT assessment_sessions_mode_check
  CHECK (mode IN ('initial', 'adaptive', 'practice', 'mistakes'));

-- 3. Active study time tracking per student & skill
CREATE TABLE IF NOT EXISTS public.study_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('diagnostic', 'practice', 'mission', 'lab', 'review')),
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  active_seconds INTEGER NOT NULL DEFAULT 0 CHECK (active_seconds >= 0 AND active_seconds <= 14400),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_study_sessions_user_skill
  ON public.study_sessions(user_id, skill_slug, started_at DESC);

ALTER TABLE public.study_sessions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users select own study sessions" ON public.study_sessions;
CREATE POLICY "Users select own study sessions"
  ON public.study_sessions FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "Users insert own study sessions" ON public.study_sessions;
CREATE POLICY "Users insert own study sessions"
  ON public.study_sessions FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "Users update own study sessions" ON public.study_sessions;
CREATE POLICY "Users update own study sessions"
  ON public.study_sessions FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session())
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "Users delete own study sessions" ON public.study_sessions;
CREATE POLICY "Users delete own study sessions"
  ON public.study_sessions FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());
