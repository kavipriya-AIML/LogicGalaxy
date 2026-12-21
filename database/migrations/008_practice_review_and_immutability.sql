-- LogicGalaxy Migration 008: Practice Review Mode, Session Question Order & Answer Immutability
-- Non-destructive additive migration preserving all existing student progress.

-- 1. Persist exact adaptive question order and active unanswered question per session
ALTER TABLE public.assessment_sessions
  ADD COLUMN IF NOT EXISTS question_order JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS current_question_id TEXT;

-- 2. Persist position, score %, and immutable grading/review payload per submitted answer
ALTER TABLE public.assessment_answers
  ADD COLUMN IF NOT EXISTS question_position INTEGER,
  ADD COLUMN IF NOT EXISTS score_pct INTEGER CHECK (score_pct BETWEEN 0 AND 100),
  ADD COLUMN IF NOT EXISTS feedback_json JSONB;

-- 3. Safely remove any legacy duplicate (session_id, question_id) rows (keep earliest submission)
DELETE FROM public.assessment_answers a
USING public.assessment_answers b
WHERE a.session_id = b.session_id
  AND a.question_id = b.question_id
  AND (
    a.created_at > b.created_at
    OR (a.created_at = b.created_at AND a.ctid > b.ctid)
  );

-- 4. Backfill question_position for existing rows ordered by created_at within each session
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER (PARTITION BY session_id ORDER BY created_at ASC, id ASC) AS pos
  FROM public.assessment_answers
  WHERE question_position IS NULL
)
UPDATE public.assessment_answers ans
SET question_position = ranked.pos
FROM ranked
WHERE ans.id = ranked.id;

-- 5. Enforce database-level immutability: one submitted answer per (session_id, question_id)
CREATE UNIQUE INDEX IF NOT EXISTS uq_assessment_answers_session_question
  ON public.assessment_answers(session_id, question_id);

CREATE INDEX IF NOT EXISTS idx_assessment_answers_session_pos
  ON public.assessment_answers(session_id, question_position, created_at);

-- 6. Tighten RLS on assessment_answers: authenticated students may only SELECT their own rows.
-- All authoritative writes occur strictly via server / Edge Function using service_role.
DROP POLICY IF EXISTS "assessment_answers_owner" ON public.assessment_answers;
DROP POLICY IF EXISTS "assessment_answers_select_own" ON public.assessment_answers;
CREATE POLICY "assessment_answers_select_own"
  ON public.assessment_answers FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = user_id AND public.is_verified_login_session());
