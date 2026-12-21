-- LogicGalaxy Migration 006: Question Visualization Metadata & Review Status
-- Non-destructive additive migration preserving all existing data.

ALTER TABLE public.questions
  ADD COLUMN IF NOT EXISTS visualization_type TEXT,
  ADD COLUMN IF NOT EXISTS visualization_data JSONB,
  ADD COLUMN IF NOT EXISTS accessible_description TEXT,
  ADD COLUMN IF NOT EXISTS review_status TEXT NOT NULL DEFAULT 'reviewed'
    CHECK (review_status IN ('draft', 'reviewed', 'archived'));

ALTER TABLE public.question_answer_keys
  ADD COLUMN IF NOT EXISTS partial_options JSONB,
  ADD COLUMN IF NOT EXISTS uncertainty_note TEXT,
  ADD COLUMN IF NOT EXISTS reasoning_steps JSONB;

INSERT INTO public.skills (id, slug, name, category, description, planet_name, planet_theme, is_featured, is_supported, accent_color)
VALUES
  (
    'time-management',
    'time-management',
    'Time Management',
    'Professional Skills',
    'Prioritize competing deadlines, allocate focus blocks, and protect critical milestones.',
    'Chrono Operations Hub',
    'timeline-hub',
    false,
    true,
    '#f59e0b'
  ),
  (
    'data-science',
    'data-science',
    'Data Science',
    'Data Science',
    'Interpret datasets, evaluate metrics, spot outliers, and guide evidence-based decisions.',
    'Data Analytics Tower',
    'analytics-tower',
    false,
    true,
    '#06b6d4'
  )
ON CONFLICT (slug) DO UPDATE SET
  is_supported = true,
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  description = EXCLUDED.description,
  planet_name = EXCLUDED.planet_name,
  planet_theme = EXCLUDED.planet_theme,
  accent_color = EXCLUDED.accent_color;
