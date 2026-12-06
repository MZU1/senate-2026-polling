-- Add durable provenance and reuse-rights metadata to normalized poll records.
-- Safe to apply to an existing database; schema.sql includes the same columns for fresh installs.
ALTER TABLE polls
  ADD COLUMN IF NOT EXISTS provider_id TEXT NOT NULL DEFAULT 'legacy_unknown',
  ADD COLUMN IF NOT EXISTS provider_record_id TEXT,
  ADD COLUMN IF NOT EXISTS provider_source_url TEXT,
  ADD COLUMN IF NOT EXISTS original_source_url TEXT,
  ADD COLUMN IF NOT EXISTS source_license TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS source_grade TEXT NOT NULL DEFAULT 'unknown',
  ADD COLUMN IF NOT EXISTS source_type TEXT NOT NULL DEFAULT 'direct_pollster_release',
  ADD COLUMN IF NOT EXISTS retrieved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS raw_payload_sha256 TEXT,
  ADD COLUMN IF NOT EXISTS parser_version TEXT,
  ADD COLUMN IF NOT EXISTS review_status TEXT NOT NULL DEFAULT 'legacy_unreviewed',
  ADD COLUMN IF NOT EXISTS supersedes_poll_id TEXT;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_source_license_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_source_license_check
      CHECK (source_license IN ('CC-BY-4.0','CC-BY-SA-4.0','public-domain','permission','unknown','restricted'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_source_grade_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_source_grade_check
      CHECK (source_grade IN ('A','B','C','unknown'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_source_type_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_source_type_check
      CHECK (source_type IN ('direct_pollster_release','aggregator_record','wikipedia_derived','manual_entry'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_review_status_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_review_status_check
      CHECK (review_status IN ('pending','approved','rejected','legacy_unreviewed'));
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_supersedes_poll_fk') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_supersedes_poll_fk
      FOREIGN KEY (supersedes_poll_id) REFERENCES polls(poll_id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_polls_provider ON polls (provider_id, provider_record_id);
CREATE INDEX IF NOT EXISTS idx_polls_review_status ON polls (review_status, source_license);
