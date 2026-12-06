-- AAPOR-aligned methodology disclosures. Nullable values mean not disclosed or not verified.
ALTER TABLE polls
  ADD COLUMN IF NOT EXISTS sample_method TEXT,
  ADD COLUMN IF NOT EXISTS sample_frame TEXT,
  ADD COLUMN IF NOT EXISTS human_response_count INTEGER,
  ADD COLUMN IF NOT EXISTS ai_used BOOLEAN,
  ADD COLUMN IF NOT EXISTS ai_tasks TEXT[],
  ADD COLUMN IF NOT EXISTS ai_oversight TEXT,
  ADD COLUMN IF NOT EXISTS weighting_note TEXT,
  ADD COLUMN IF NOT EXISTS data_quality_note TEXT,
  ADD COLUMN IF NOT EXISTS limitations_note TEXT;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_sample_method_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_sample_method_check
      CHECK (sample_method IN ('probability','non_probability','ai_generated','mixed','unknown'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_human_response_count_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_human_response_count_check
      CHECK (human_response_count IS NULL OR human_response_count >= 0);
  END IF;
END $$;
