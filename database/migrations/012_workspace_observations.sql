-- LogicGalaxy Migration 012: Neutral Workspace Observation Event Types
-- Additive constraint update allowing uncertain local camera observations
-- ('possible_phone_visible', 'multiple_people_visible') without interrupting sessions or storing media.

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'assessment_focus_events_event_type_check'
      AND conrelid = 'public.assessment_focus_events'::regclass
  ) THEN
    ALTER TABLE public.assessment_focus_events
      DROP CONSTRAINT assessment_focus_events_event_type_check;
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
      'session_resumed'
    )
  );
