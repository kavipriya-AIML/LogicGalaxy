-- LogicGalaxy Migration 014: Innovative Evidence-Based Learning Platform
-- Strictly additive migration preserving all existing accounts, answers, and progress.
-- Adds tables for: Transfer Challenges, Spaced Recall, Cross-Skill Missions,
-- Decision Simulations, Learning Studio Progress, Generated Practice Challenges, and Question Reports.

-- 1. Transfer Challenges
CREATE TABLE IF NOT EXISTS public.transfer_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  submitted_answer TEXT NOT NULL,
  score_pct INTEGER NOT NULL CHECK (score_pct >= 0 AND score_pct <= 100),
  passed BOOLEAN NOT NULL,
  rubric_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_transfer_attempts_user_skill
  ON public.transfer_attempts (user_id, skill_slug, created_at DESC);

-- 2. Spaced Recall Schedules
CREATE TABLE IF NOT EXISTS public.recall_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  interval_days INTEGER NOT NULL DEFAULT 1 CHECK (interval_days IN (1, 3, 7, 14)),
  next_review_at TIMESTAMPTZ NOT NULL,
  postponed_until TIMESTAMPTZ,
  last_reviewed_at TIMESTAMPTZ,
  consecutive_correct INTEGER NOT NULL DEFAULT 0,
  previous_accuracy_pct INTEGER,
  recall_accuracy_pct INTEGER,
  status TEXT NOT NULL DEFAULT 'due' CHECK (status IN ('due', 'upcoming', 'retained', 'needs_review', 'postponed')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, skill_slug, concept_slug)
);
CREATE INDEX IF NOT EXISTS idx_recall_schedules_user_next
  ON public.recall_schedules (user_id, next_review_at ASC);

-- 3. Spaced Recall Attempts
CREATE TABLE IF NOT EXISTS public.recall_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  question_id TEXT NOT NULL,
  submitted_answer TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL,
  interval_days_at_attempt INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_recall_attempts_user_skill
  ON public.recall_attempts (user_id, skill_slug, created_at DESC);

-- 4. Cross-Skill Mission Attempts
CREATE TABLE IF NOT EXISTS public.cross_skill_mission_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mission_id TEXT NOT NULL,
  step_responses_json JSONB NOT NULL,
  skill_scores_json JSONB NOT NULL,
  overall_score_pct INTEGER NOT NULL CHECK (overall_score_pct >= 0 AND overall_score_pct <= 100),
  passed BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cross_skill_attempts_user
  ON public.cross_skill_mission_attempts (user_id, created_at DESC);

-- 5. Realistic Decision Simulation Attempts
CREATE TABLE IF NOT EXISTS public.decision_simulation_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  simulation_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  inspected_clues_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  decisions_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  reasoning_text TEXT NOT NULL DEFAULT '',
  outcome_id TEXT NOT NULL,
  score_pct INTEGER NOT NULL CHECK (score_pct >= 0 AND score_pct <= 100),
  skill_evidence_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_simulation_attempts_user_skill
  ON public.decision_simulation_attempts (user_id, skill_slug, created_at DESC);

-- 6. Interactive Learning Studio Lesson Progress
CREATE TABLE IF NOT EXISTS public.studio_lesson_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  completed_steps_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  check_passed BOOLEAN NOT NULL DEFAULT false,
  last_state_json JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_studio_progress_user_skill
  ON public.studio_lesson_progress (user_id, skill_slug, updated_at DESC);

-- 7. Generated Practice Challenges (unscored practice unless verified)
CREATE TABLE IF NOT EXISTS public.generated_practice_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  scenario_type TEXT NOT NULL,
  language TEXT NOT NULL DEFAULT 'en',
  challenge_json JSONB NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT false,
  source TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_generated_challenges_user
  ON public.generated_practice_challenges (user_id, skill_slug, created_at DESC);

-- 8. Learner Question Reports
CREATE TABLE IF NOT EXISTS public.challenge_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL,
  skill_slug TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_challenge_reports_user
  ON public.challenge_reports (user_id, created_at DESC);

-- Enable Row Level Security & owner-only verified-session policies on every new table
ALTER TABLE public.transfer_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recall_schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recall_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cross_skill_mission_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.decision_simulation_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.studio_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.generated_practice_challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_reports ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'transfer_attempts',
    'recall_schedules',
    'recall_attempts',
    'cross_skill_mission_attempts',
    'decision_simulation_attempts',
    'studio_lesson_progress',
    'generated_practice_challenges',
    'challenge_reports'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_select_own', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_insert_own', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_update_own', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I;', tbl || '_delete_own', tbl);

    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR SELECT USING (auth.uid() = user_id AND public.is_verified_login_session());',
      tbl || '_select_own', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR INSERT WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());',
      tbl || '_insert_own', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR UPDATE USING (auth.uid() = user_id AND public.is_verified_login_session()) WITH CHECK (auth.uid() = user_id AND public.is_verified_login_session());',
      tbl || '_update_own', tbl
    );
    EXECUTE format(
      'CREATE POLICY %I ON public.%I FOR DELETE USING (auth.uid() = user_id AND public.is_verified_login_session());',
      tbl || '_delete_own', tbl
    );
  END LOOP;
END $$;
