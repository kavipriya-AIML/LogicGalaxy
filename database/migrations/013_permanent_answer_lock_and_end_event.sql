-- LogicGalaxy Migration 013: Permanent Answer Immutability Trigger & Assessment Ended/Paused Events
-- Additive non-destructive migration preserving all existing student progress and history.

-- 1. Allow 'ended' status on assessment_sessions when a learner explicitly ends an assessment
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
  CHECK (status IN ('in_progress', 'completed', 'abandoned', 'interrupted', 'ended'));

-- 2. Allow 'assessment_paused' and 'assessment_ended' in assessment_focus_events
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'assessment_focus_events_event_type_check'
      AND conrelid = 'public.assessment_focus_events'::regclass
  ) THEN
    ALTER TABLE public.assessment_focus_events DROP CONSTRAINT assessment_focus_events_event_type_check;
  END IF;
END $$;

ALTER TABLE public.assessment_focus_events
  ADD CONSTRAINT assessment_focus_events_event_type_check
  CHECK (
    event_type IN (
      'fullscreen_exited',
      'tab_switched',
      'window_hidden',
      'camera_unavailable',
      'camera_permission_revoked',
      'presence_unconfirmed',
      'possible_phone_visible',
      'multiple_people_visible',
      'assessment_paused',
      'assessment_ended',
      'session_resumed'
    )
  );

-- 3. Enforce permanent answer immutability at the DATABASE level (blocks even service_role overwrites)
CREATE OR REPLACE FUNCTION public.prevent_assessment_answer_mutation()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    RAISE EXCEPTION 'Submitted assessment answers are permanently locked and cannot be updated.'
      USING ERRCODE = '23514';
  END IF;

  IF TG_OP = 'DELETE' THEN
    -- Allow ON DELETE CASCADE solely when the parent session/user account itself is being deleted
    IF pg_trigger_depth() = 1 AND EXISTS (
      SELECT 1 FROM public.assessment_sessions s WHERE s.id = OLD.session_id
    ) THEN
      RAISE EXCEPTION 'Submitted assessment answers are permanently locked and cannot be deleted.'
        USING ERRCODE = '23514';
    END IF;
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_lock_assessment_answers ON public.assessment_answers;
CREATE TRIGGER trg_lock_assessment_answers
  BEFORE UPDATE OR DELETE ON public.assessment_answers
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_assessment_answer_mutation();
