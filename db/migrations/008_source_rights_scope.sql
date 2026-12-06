-- Add explicit evidence and scope for source reuse rights.
-- Existing records are preserved but remain ineligible for publication/model input until
-- their rights evidence and permitted scopes are reviewed and populated.
ALTER TABLE polls
  ADD COLUMN IF NOT EXISTS rights_evidence_url TEXT,
  ADD COLUMN IF NOT EXISTS rights_evidence_public_url TEXT,
  ADD COLUMN IF NOT EXISTS rights_scope TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS permission_granted_at TIMESTAMPTZ;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_rights_scope_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_rights_scope_check
      CHECK (rights_scope <@ ARRAY[
        'automated_retrieval','internal_storage','public_display','model_input',
        'commercial_use','crosstab_use','questionnaire_use'
      ]::TEXT[]) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_rights_evidence_https_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_rights_evidence_https_check
      CHECK (rights_evidence_url IS NULL OR rights_evidence_url ~ '^https://') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_rights_evidence_public_https_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_rights_evidence_public_https_check
      CHECK (rights_evidence_public_url IS NULL OR rights_evidence_public_url ~ '^https://') NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_reusable_rights_evidence_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_reusable_rights_evidence_check
      CHECK (
        source_license NOT IN ('CC-BY-4.0','public-domain','permission')
        OR (
          rights_evidence_url IS NOT NULL
          AND rights_scope @> ARRAY['internal_storage']::TEXT[]
        )
      ) NOT VALID;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'polls_permission_evidence_check') THEN
    ALTER TABLE polls ADD CONSTRAINT polls_permission_evidence_check
      CHECK (
        source_license <> 'permission'
        OR (
          rights_evidence_url IS NOT NULL
          AND permission_granted_at IS NOT NULL
          AND rights_scope @> ARRAY['internal_storage']::TEXT[]
        )
      ) NOT VALID;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_polls_rights_scope ON polls USING GIN (rights_scope);
