-- LogicGalaxy Migration 005: Password-First Login + Per-Login Email Verification Enforcement
-- Non-destructive additive migration preserving all existing student records.
--
-- Security model:
-- 1. Supabase password sign-in issues a JWT with a `session_id` claim.
-- 2. The backend validates the password first, keeps the session tokens encrypted server-side,
--    and emails a single-use, hashed 6-digit verification code via an authorized server email API.
-- 3. Only after the student enters the valid code does the backend record
--    (user_id, supabase_session_id, expires_at) in public.verified_login_sessions.
-- 4. PostgreSQL RLS requires public.is_verified_login_session() on every private table and on
--    public.is_admin_user(). Even direct PostgREST calls using an unverified JWT are denied.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Server-only login email challenges (NO student SELECT/INSERT/UPDATE/DELETE policies)
CREATE TABLE IF NOT EXISTS public.login_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  code_salt TEXT NOT NULL,
  encrypted_session TEXT NOT NULL,
  remember_me BOOLEAN NOT NULL DEFAULT FALSE,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  resend_count INTEGER NOT NULL DEFAULT 0,
  last_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  consumed_at TIMESTAMPTZ,
  invalidated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_login_challenges_user ON public.login_challenges(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_login_challenges_expires ON public.login_challenges(expires_at);

ALTER TABLE public.login_challenges ENABLE ROW LEVEL SECURITY;

-- Explicitly block all direct access from non-service_role clients
REVOKE ALL ON public.login_challenges FROM anon, authenticated;

-- 2. Verified login sessions bound to specific Supabase JWT session_id
CREATE TABLE IF NOT EXISTS public.verified_login_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  supabase_session_id TEXT NOT NULL,
  verification_method TEXT NOT NULL DEFAULT 'password_email_otp'
    CHECK (verification_method IN ('password_email_otp', 'signup_email_confirmation')),
  verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  UNIQUE(user_id, supabase_session_id)
);

CREATE INDEX IF NOT EXISTS idx_verified_sessions_lookup
  ON public.verified_login_sessions(user_id, supabase_session_id);

ALTER TABLE public.verified_login_sessions ENABLE ROW LEVEL SECURITY;

-- Students may never insert/update/delete their own verified session records
REVOKE INSERT, UPDATE, DELETE ON public.verified_login_sessions FROM anon, authenticated;
DROP POLICY IF EXISTS "verified_sessions_select_own" ON public.verified_login_sessions;
CREATE POLICY "verified_sessions_select_own" ON public.verified_login_sessions
  FOR SELECT USING (
    auth.uid() = user_id
    AND supabase_session_id = (auth.jwt() ->> 'session_id')
  );

-- 3. Helper function checked by all private RLS policies and admin checks
CREATE OR REPLACE FUNCTION public.is_verified_login_session()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.verified_login_sessions v
    WHERE v.user_id = auth.uid()
      AND v.supabase_session_id = (auth.jwt() ->> 'session_id')
      AND v.revoked_at IS NULL
      AND v.expires_at > NOW()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Update admin helper to also require a verified login session
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN AS $$
  SELECT public.is_verified_login_session() AND EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 4. Tighten EVERY private student table RLS policy to require public.is_verified_login_session()
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "user_skills_owner" ON public.user_skills;
CREATE POLICY "user_skills_owner" ON public.user_skills
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "user_courses_owner" ON public.user_courses;
CREATE POLICY "user_courses_owner" ON public.user_courses
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "assessment_sessions_owner" ON public.assessment_sessions;
CREATE POLICY "assessment_sessions_owner" ON public.assessment_sessions
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "assessment_answers_owner" ON public.assessment_answers;
CREATE POLICY "assessment_answers_owner" ON public.assessment_answers
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "mission_attempts_owner" ON public.mission_attempts;
CREATE POLICY "mission_attempts_owner" ON public.mission_attempts
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "code_drafts_owner" ON public.code_drafts;
CREATE POLICY "code_drafts_owner" ON public.code_drafts
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "feedback_owner" ON public.feedback;
CREATE POLICY "feedback_owner" ON public.feedback
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "user_achievements_owner" ON public.user_achievements;
CREATE POLICY "user_achievements_owner" ON public.user_achievements
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DROP POLICY IF EXISTS "shared_reports_owner" ON public.shared_reports;
CREATE POLICY "shared_reports_owner" ON public.shared_reports
  FOR ALL
  USING (auth.uid() = user_id AND public.is_verified_login_session())
  WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'content_review_requests'
  ) THEN
    DROP POLICY IF EXISTS "Users read own review requests" ON public.content_review_requests;
    CREATE POLICY "Users read own review requests"
      ON public.content_review_requests FOR SELECT
      USING (
        (auth.uid() = user_id AND public.is_verified_login_session())
        OR public.is_admin_user()
      );

    DROP POLICY IF EXISTS "Users insert own review requests" ON public.content_review_requests;
    CREATE POLICY "Users insert own review requests"
      ON public.content_review_requests FOR INSERT
      WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());
  END IF;
END $$;
