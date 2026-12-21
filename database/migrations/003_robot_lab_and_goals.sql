-- LogicGalaxy Additive Migration (003): Learning Goals & Battle Arena Personal Bests
-- Non-destructive: preserves all existing profiles, assessments, drafts, and mission attempts.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS learning_goals JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE TABLE IF NOT EXISTS public.battle_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mode TEXT NOT NULL CHECK (mode IN ('practice', 'speed', 'debugging', 'logic', 'daily')),
  challenge_id TEXT NOT NULL,
  passed BOOLEAN NOT NULL,
  accuracy_pct INTEGER NOT NULL CHECK (accuracy_pct BETWEEN 0 AND 100),
  tests_passed INTEGER NOT NULL DEFAULT 0,
  tests_total INTEGER NOT NULL DEFAULT 0,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_battle_records_user ON public.battle_records(user_id, completed_at DESC);

ALTER TABLE public.battle_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "battle_records_owner" ON public.battle_records;
CREATE POLICY "battle_records_owner" ON public.battle_records
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
