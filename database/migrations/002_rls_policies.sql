-- LogicGalaxy Row Level Security (RLS) Policies (002)

-- Helper: check if current authenticated user is an admin
CREATE OR REPLACE FUNCTION public.is_admin_user()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concepts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.question_answer_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assessment_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mission_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.code_drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_reports ENABLE ROW LEVEL SECURITY;

-- Profiles: owners can view/update their own profile (admin flag protected by trigger)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Public read-only catalogs (writes restricted to admins)
DROP POLICY IF EXISTS "skills_public_read" ON public.skills;
CREATE POLICY "skills_public_read" ON public.skills FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "skills_admin_write" ON public.skills;
CREATE POLICY "skills_admin_write" ON public.skills FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "courses_public_read" ON public.courses;
CREATE POLICY "courses_public_read" ON public.courses FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "courses_admin_write" ON public.courses;
CREATE POLICY "courses_admin_write" ON public.courses FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "concepts_public_read" ON public.concepts;
CREATE POLICY "concepts_public_read" ON public.concepts FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "concepts_admin_write" ON public.concepts;
CREATE POLICY "concepts_admin_write" ON public.concepts FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "questions_public_read" ON public.questions;
CREATE POLICY "questions_public_read" ON public.questions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "questions_admin_write" ON public.questions;
CREATE POLICY "questions_admin_write" ON public.questions FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "missions_public_read" ON public.missions;
CREATE POLICY "missions_public_read" ON public.missions FOR SELECT USING (TRUE);
DROP POLICY IF EXISTS "missions_admin_write" ON public.missions;
CREATE POLICY "missions_admin_write" ON public.missions FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "achievements_public_read" ON public.achievements;
CREATE POLICY "achievements_public_read" ON public.achievements FOR SELECT USING (TRUE);

-- Protected answer keys & hidden test cases: NO direct student SELECT; admins/service_role only
DROP POLICY IF EXISTS "answer_keys_admin_only" ON public.question_answer_keys;
CREATE POLICY "answer_keys_admin_only" ON public.question_answer_keys
  FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

DROP POLICY IF EXISTS "test_cases_admin_only" ON public.mission_test_cases;
CREATE POLICY "test_cases_admin_only" ON public.mission_test_cases
  FOR ALL USING (public.is_admin_user()) WITH CHECK (public.is_admin_user());

-- Student private records (strict owner-only)
DROP POLICY IF EXISTS "user_skills_owner" ON public.user_skills;
CREATE POLICY "user_skills_owner" ON public.user_skills
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_courses_owner" ON public.user_courses;
CREATE POLICY "user_courses_owner" ON public.user_courses
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "assessment_sessions_owner" ON public.assessment_sessions;
CREATE POLICY "assessment_sessions_owner" ON public.assessment_sessions
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "assessment_answers_owner" ON public.assessment_answers;
CREATE POLICY "assessment_answers_owner" ON public.assessment_answers
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "mission_attempts_owner" ON public.mission_attempts;
CREATE POLICY "mission_attempts_owner" ON public.mission_attempts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "code_drafts_owner" ON public.code_drafts;
CREATE POLICY "code_drafts_owner" ON public.code_drafts
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "feedback_owner" ON public.feedback;
CREATE POLICY "feedback_owner" ON public.feedback
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_achievements_owner" ON public.user_achievements;
CREATE POLICY "user_achievements_owner" ON public.user_achievements
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "shared_reports_owner" ON public.shared_reports;
CREATE POLICY "shared_reports_owner" ON public.shared_reports
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Public lookup RPC for non-revoked shared reports (never returns user_id or email)
CREATE OR REPLACE FUNCTION public.get_shared_report_by_token(p_token TEXT)
RETURNS TABLE (
  title TEXT,
  snapshot JSONB,
  created_at TIMESTAMPTZ
) AS $$
  SELECT r.title, r.snapshot, r.created_at
  FROM public.shared_reports r
  WHERE r.token = p_token AND r.is_revoked = FALSE
  LIMIT 1;
$$ LANGUAGE sql SECURITY DEFINER STABLE;
