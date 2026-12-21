-- LogicGalaxy Migration 004: Multi-Skill Scenario Assessments, Content Review Queue & Draft Kinds
-- Non-destructive additive migration preserving all existing tables and student data.

-- 1. Extend public.questions for scenario-based question types
ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS scenario TEXT,
  ADD COLUMN IF NOT EXISTS data_table JSONB,
  ADD COLUMN IF NOT EXISTS numeric_unit TEXT,
  ADD COLUMN IF NOT EXISTS ordering_items JSONB,
  ADD COLUMN IF NOT EXISTS rubric_criteria JSONB,
  ADD COLUMN IF NOT EXISTS stage_label TEXT;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'questions_question_type_check'
      AND conrelid = 'public.questions'::regclass
  ) THEN
    ALTER TABLE public.questions DROP CONSTRAINT questions_question_type_check;
  END IF;
END $$;

ALTER TABLE public.questions
  ADD CONSTRAINT questions_question_type_check
  CHECK (question_type IN (
    'multiple_choice',
    'scenario_mcq',
    'multi_select',
    'situational_judgment',
    'numerical',
    'short_written',
    'ordering',
    'code_output',
    'debugging'
  ));

-- 2. Extend protected server-only answer keys for numerical, multi-select, ordering, and rubric grading
ALTER TABLE public.question_answer_keys
  ADD COLUMN IF NOT EXISTS rubric_json JSONB,
  ADD COLUMN IF NOT EXISTS numeric_answer DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS numeric_tolerance DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS correct_options JSONB,
  ADD COLUMN IF NOT EXISTS correct_order JSONB;

-- 3. Distinguish code drafts vs written response drafts
ALTER TABLE public.code_drafts
  ADD COLUMN IF NOT EXISTS draft_kind TEXT NOT NULL DEFAULT 'code'
  CHECK (draft_kind IN ('code', 'written'));

-- 4. Student content review requests for custom or coming-soon skills
CREATE TABLE IF NOT EXISTS public.content_review_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  skill_slug TEXT NOT NULL,
  skill_name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Custom',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'reviewed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_review_requests_user ON public.content_review_requests(user_id);

ALTER TABLE public.content_review_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users read own review requests" ON public.content_review_requests;
CREATE POLICY "Users read own review requests"
  ON public.content_review_requests FOR SELECT
  USING (auth.uid() = user_id OR EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = TRUE));

DROP POLICY IF EXISTS "Users insert own review requests" ON public.content_review_requests;
CREATE POLICY "Users insert own review requests"
  ON public.content_review_requests FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- 5. AI-generated candidate scenarios awaiting admin approval
CREATE TABLE IF NOT EXISTS public.generated_scenarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  skill_slug TEXT NOT NULL,
  concept_slug TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  scenario_type TEXT NOT NULL,
  payload_json JSONB NOT NULL,
  validation_passed BOOLEAN NOT NULL DEFAULT FALSE,
  validation_issues JSONB NOT NULL DEFAULT '[]'::jsonb,
  review_status TEXT NOT NULL DEFAULT 'pending' CHECK (review_status IN ('pending', 'approved', 'rejected')),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  approved_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.generated_scenarios ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins manage generated scenarios" ON public.generated_scenarios;
CREATE POLICY "Admins manage generated scenarios"
  ON public.generated_scenarios FOR ALL
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = TRUE))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin = TRUE));
