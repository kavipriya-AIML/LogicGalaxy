-- LogicGalaxy Migration 011: AI Tutor Pitch Preference & Lesson Progress Persistence
-- Non-destructive additive migration preserving all existing user data.
-- Strict owner-only RLS gated by public.is_verified_login_session().

ALTER TABLE public.tutor_preferences
  ADD COLUMN IF NOT EXISTS pitch NUMERIC(3,2) NOT NULL DEFAULT 1.00
    CHECK (pitch >= 0.70 AND pitch <= 1.30);

CREATE TABLE IF NOT EXISTS public.tutor_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  lesson_title TEXT NOT NULL,
  last_step INTEGER NOT NULL DEFAULT 0 CHECK (last_step >= 0),
  total_steps INTEGER NOT NULL DEFAULT 1 CHECK (total_steps >= 1),
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  language_mode TEXT NOT NULL DEFAULT 'auto'
    CHECK (language_mode IN ('en', 'ta', 'tanglish', 'auto')),
  studied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_id)
);

CREATE INDEX IF NOT EXISTS idx_tutor_progress_user_studied
  ON public.tutor_progress(user_id, studied_at DESC);

ALTER TABLE public.tutor_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tutor_progress_select_own" ON public.tutor_progress;
CREATE POLICY "tutor_progress_select_own"
  ON public.tutor_progress FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_progress_insert_own" ON public.tutor_progress;
CREATE POLICY "tutor_progress_insert_own"
  ON public.tutor_progress FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_progress_update_own" ON public.tutor_progress;
CREATE POLICY "tutor_progress_update_own"
  ON public.tutor_progress FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session())
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_progress_delete_own" ON public.tutor_progress;
CREATE POLICY "tutor_progress_delete_own"
  ON public.tutor_progress FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());
