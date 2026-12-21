-- LogicGalaxy Initial Schema Migration (001)
-- Covers all 16 required tables plus protected grading key tables.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  display_name TEXT NOT NULL DEFAULT 'Space Explorer',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  reduced_motion BOOLEAN NOT NULL DEFAULT FALSE,
  low_graphics BOOLEAN NOT NULL DEFAULT FALSE,
  sound_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Skills catalog
CREATE TABLE IF NOT EXISTS public.skills (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  planet_name TEXT,
  planet_theme TEXT,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_supported BOOLEAN NOT NULL DEFAULT FALSE,
  accent_color TEXT NOT NULL DEFAULT '#22d3ee',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_skills_category ON public.skills(category);

-- 3. Courses catalog
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  provider TEXT NOT NULL,
  category TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_courses_category ON public.courses(category);

-- 4. User selected skills
CREATE TABLE IF NOT EXISTS public.user_skills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  skill_name TEXT NOT NULL,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  estimated_level TEXT NOT NULL DEFAULT 'More Evidence Needed'
    CHECK (estimated_level IN ('Beginner', 'Intermediate', 'Advanced', 'More Evidence Needed')),
  confidence_rating INTEGER CHECK (confidence_rating BETWEEN 1 AND 5),
  last_assessed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, skill_slug)
);
CREATE INDEX IF NOT EXISTS idx_user_skills_user ON public.user_skills(user_id);

-- 5. User self-reported courses
CREATE TABLE IF NOT EXISTS public.user_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  course_slug TEXT,
  title TEXT NOT NULL,
  provider TEXT,
  is_custom BOOLEAN NOT NULL DEFAULT FALSE,
  is_self_reported BOOLEAN NOT NULL DEFAULT TRUE,
  completed_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_user_courses_user ON public.user_courses(user_id);

-- 6. Concepts
CREATE TABLE IF NOT EXISTS public.concepts (
  id TEXT PRIMARY KEY,
  skill_slug TEXT NOT NULL,
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  UNIQUE(skill_slug, slug)
);
CREATE INDEX IF NOT EXISTS idx_concepts_skill ON public.concepts(skill_slug);

-- 7. Questions (public metadata, no answer keys)
CREATE TABLE IF NOT EXISTS public.questions (
  id TEXT PRIMARY KEY,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  prompt TEXT NOT NULL,
  code_snippet TEXT,
  question_type TEXT NOT NULL CHECK (question_type IN ('multiple_choice', 'code_output')),
  options JSONB,
  hints JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_initial BOOLEAN NOT NULL DEFAULT FALSE,
  initial_order INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_questions_skill ON public.questions(skill_slug, difficulty);

-- Protected Question Answer Keys (server/service_role only)
CREATE TABLE IF NOT EXISTS public.question_answer_keys (
  question_id TEXT PRIMARY KEY REFERENCES public.questions(id) ON DELETE CASCADE,
  correct_option TEXT NOT NULL,
  explanation TEXT NOT NULL
);

-- 8. Missions
CREATE TABLE IF NOT EXISTS public.missions (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  planet_area TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  story TEXT NOT NULL,
  objective TEXT NOT NULL,
  starter_code TEXT NOT NULL,
  schema_sql TEXT,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  hints JSONB NOT NULL DEFAULT '[]'::jsonb,
  what_if JSONB,
  coming_soon BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_missions_skill ON public.missions(skill_slug);

-- Protected Mission Test Cases (server/service_role only)
CREATE TABLE IF NOT EXISTS public.mission_test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mission_id TEXT NOT NULL REFERENCES public.missions(id) ON DELETE CASCADE,
  is_what_if BOOLEAN NOT NULL DEFAULT FALSE,
  harness_code TEXT,
  schema_sql TEXT,
  expected_output TEXT,
  expected_columns JSONB,
  expected_rows JSONB,
  expected_prediction TEXT
);

-- 9. Assessment Sessions
CREATE TABLE IF NOT EXISTS public.assessment_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'initial' CHECK (mode IN ('initial', 'adaptive')),
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed')),
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  estimated_level TEXT NOT NULL DEFAULT 'More Evidence Needed',
  explanation TEXT,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS idx_assessment_sessions_user ON public.assessment_sessions(user_id, started_at DESC);

-- 10. Assessment Answers
CREATE TABLE IF NOT EXISTS public.assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.assessment_sessions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  submitted_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  hints_used INTEGER NOT NULL DEFAULT 0,
  confidence_rating INTEGER CHECK (confidence_rating BETWEEN 1 AND 5),
  mistake_category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_assessment_answers_user ON public.assessment_answers(user_id, skill_slug);

-- 11. Mission Attempts
CREATE TABLE IF NOT EXISTS public.mission_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  code TEXT NOT NULL,
  passed BOOLEAN NOT NULL,
  is_what_if BOOLEAN NOT NULL DEFAULT FALSE,
  what_if_prediction TEXT,
  what_if_prediction_correct BOOLEAN,
  output TEXT NOT NULL DEFAULT '',
  error_message TEXT,
  hints_used INTEGER NOT NULL DEFAULT 0,
  mistake_analysis JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_mission_attempts_user ON public.mission_attempts(user_id, mission_id, created_at DESC);

-- 12. Code Drafts (autosave)
CREATE TABLE IF NOT EXISTS public.code_drafts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  code TEXT NOT NULL,
  hints_used INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, mission_id)
);
CREATE INDEX IF NOT EXISTS idx_code_drafts_user ON public.code_drafts(user_id);

-- 13. AI / Rule-Based Feedback
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attempt_id UUID REFERENCES public.mission_attempts(id) ON DELETE CASCADE,
  mission_id TEXT,
  source TEXT NOT NULL CHECK (source IN ('ollama', 'configured-llm', 'rule-based-fallback')),
  is_fallback BOOLEAN NOT NULL DEFAULT TRUE,
  feedback_text TEXT NOT NULL,
  follow_up_question TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_feedback_user ON public.feedback(user_id, created_at DESC);

-- 14. Achievements catalog
CREATE TABLE IF NOT EXISTS public.achievements (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL
);

-- 15. User Achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  achievement_slug TEXT NOT NULL REFERENCES public.achievements(slug) ON DELETE CASCADE,
  awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, achievement_slug)
);
CREATE INDEX IF NOT EXISTS idx_user_achievements_user ON public.user_achievements(user_id);

-- 16. Shared Reports (private by default until explicitly shared; revocable)
CREATE TABLE IF NOT EXISTS public.shared_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
  snapshot JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_shared_reports_user ON public.shared_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_shared_reports_token ON public.shared_reports(token);

-- Updated_at trigger helper
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON public.profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_user_skills_updated ON public.user_skills;
CREATE TRIGGER trg_user_skills_updated BEFORE UPDATE ON public.user_skills
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

DROP TRIGGER IF EXISTS trg_code_drafts_updated ON public.code_drafts;
CREATE TRIGGER trg_code_drafts_updated BEFORE UPDATE ON public.code_drafts
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Prevent users from escalating their own is_admin flag
CREATE OR REPLACE FUNCTION public.prevent_admin_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_admin IS DISTINCT FROM OLD.is_admin THEN
    IF current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role' THEN
      RAISE EXCEPTION 'Only service_role may modify admin privileges';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_admin_escalation ON public.profiles;
CREATE TRIGGER trg_prevent_admin_escalation
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.prevent_admin_escalation();

-- Auto-create profile row when a new auth user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(split_part(NEW.email, '@', 1), ''), 'Space Explorer')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
