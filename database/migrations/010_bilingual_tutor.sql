-- LogicGalaxy Migration 010: Bilingual Live AI Tutor Preferences & Chat History
-- Non-destructive additive migration preserving all existing user data.
-- Strict owner-only RLS gated by public.is_verified_login_session().

CREATE TABLE IF NOT EXISTS public.tutor_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  language_mode TEXT NOT NULL DEFAULT 'auto'
    CHECK (language_mode IN ('en', 'ta', 'tanglish', 'auto')),
  avatar_mode TEXT NOT NULL DEFAULT 'robot'
    CHECK (avatar_mode IN ('robot', 'human', 'lightweight', 'text')),
  voice_style TEXT NOT NULL DEFAULT 'soft'
    CHECK (voice_style IN ('soft', 'calm', 'friendly', 'professional')),
  voice_name TEXT NOT NULL DEFAULT '',
  speech_speed TEXT NOT NULL DEFAULT 'normal'
    CHECK (speech_speed IN ('slow', 'normal', 'fast')),
  volume NUMERIC(3,2) NOT NULL DEFAULT 0.90
    CHECK (volume >= 0 AND volume <= 1),
  auto_speak BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.tutor_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tutor_prefs_select_own" ON public.tutor_preferences;
CREATE POLICY "tutor_prefs_select_own"
  ON public.tutor_preferences FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_prefs_insert_own" ON public.tutor_preferences;
CREATE POLICY "tutor_prefs_insert_own"
  ON public.tutor_preferences FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_prefs_update_own" ON public.tutor_preferences;
CREATE POLICY "tutor_prefs_update_own"
  ON public.tutor_preferences FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session())
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_prefs_delete_own" ON public.tutor_preferences;
CREATE POLICY "tutor_prefs_delete_own"
  ON public.tutor_preferences FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

CREATE TABLE IF NOT EXISTS public.tutor_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL DEFAULT 'general',
  question_id TEXT,
  role TEXT NOT NULL CHECK (role IN ('user', 'tutor')),
  language TEXT NOT NULL DEFAULT 'en'
    CHECK (language IN ('en', 'ta', 'tanglish')),
  content TEXT NOT NULL,
  metadata_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_tutor_messages_user_created
  ON public.tutor_messages(user_id, created_at DESC);

ALTER TABLE public.tutor_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tutor_messages_select_own" ON public.tutor_messages;
CREATE POLICY "tutor_messages_select_own"
  ON public.tutor_messages FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_messages_insert_own" ON public.tutor_messages;
CREATE POLICY "tutor_messages_insert_own"
  ON public.tutor_messages FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "tutor_messages_delete_own" ON public.tutor_messages;
CREATE POLICY "tutor_messages_delete_own"
  ON public.tutor_messages FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());
