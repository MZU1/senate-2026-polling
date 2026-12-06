-- ============================================================================
-- Schema for the normalized poll store. Plain, portable SQL — no extensions, no superuser
-- privileges required, so it runs unmodified on Neon, Supabase, RDS, or a local instance.
-- Run once against a fresh database: `psql "$DATABASE_URL" -f db/schema.sql`, then
-- `npx tsx db/seed.ts <path-to-map-tsx>`. See DEPLOYMENT.md for the exact sequence.
-- Actually executed against a real local Postgres 16 instance this session — not just
-- reviewed for syntax; see DEPLOYMENT.md "What was verified" for specifics.
-- ============================================================================

CREATE TABLE pollsters (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  approved            BOOLEAN NOT NULL DEFAULT false,
  official_domains    TEXT[] NOT NULL,
  ingestion_method    TEXT NOT NULL CHECK (ingestion_method IN ('official_api','official_feed','source_page_adapter','manual')),
  adapter_id          TEXT,
  quality_notes       TEXT,
  historical_lean_d   NUMERIC,
  source_url          TEXT NOT NULL
);

CREATE TABLE races (
  race_id             TEXT NOT NULL,       -- e.g. 'senate_2026'
  geographic_id       TEXT,                -- e.g. 'NC', or 'NC-13' for House, NULL for president
  chamber             TEXT NOT NULL CHECK (chamber IN ('senate','house','governor','president')),
  election_day        DATE NOT NULL,
  PRIMARY KEY (race_id, geographic_id)
);

CREATE TABLE polls (
  poll_id             TEXT PRIMARY KEY,              -- deterministic hash, see validation/dedupe.ts
  pollster_id         TEXT NOT NULL REFERENCES pollsters(id),
  sponsor             TEXT,
  source_url          TEXT NOT NULL,
  race_id             TEXT NOT NULL,
  geographic_id       TEXT,
  field_start         DATE,
  field_end           DATE,
  published_at        TIMESTAMPTZ,
  sample_size         INTEGER,
  population          TEXT NOT NULL DEFAULT 'unknown' CHECK (population IN ('LV','RV','A','V','unknown')),
  margin_of_error     NUMERIC,
  methodology_note    TEXT,
  undecided_share     NUMERIC,
  other_share         NUMERIC,
  raw_excerpt         TEXT,                          -- audit trail: what the adapter actually parsed
  ingestion_method    TEXT NOT NULL,
  ingested_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Provider lineage is separate from pollster identity. Unknown legacy values stay explicit.
  provider_id         TEXT NOT NULL DEFAULT 'legacy_unknown',
  provider_record_id  TEXT,
  provider_source_url TEXT,
  original_source_url TEXT,
  source_license      TEXT NOT NULL DEFAULT 'unknown' CHECK (source_license IN ('CC-BY-4.0','CC-BY-SA-4.0','public-domain','permission','unknown','restricted')),
  source_grade        TEXT NOT NULL DEFAULT 'unknown' CHECK (source_grade IN ('A','B','C','unknown')),
  source_type         TEXT NOT NULL DEFAULT 'direct_pollster_release' CHECK (source_type IN ('direct_pollster_release','aggregator_record','wikipedia_derived','manual_entry')),
  retrieved_at        TIMESTAMPTZ,
  raw_payload_sha256  TEXT,
  parser_version      TEXT,
  review_status       TEXT NOT NULL DEFAULT 'legacy_unreviewed' CHECK (review_status IN ('pending','approved','rejected','legacy_unreviewed')),
  supersedes_poll_id  TEXT REFERENCES polls(poll_id),
  -- AAPOR-aligned methodology disclosures; nullable means not disclosed/verified.
  sample_method       TEXT CHECK (sample_method IN ('probability','non_probability','ai_generated','mixed','unknown')),
  sample_frame        TEXT,
  human_response_count INTEGER CHECK (human_response_count IS NULL OR human_response_count >= 0),
  ai_used             BOOLEAN,
  ai_tasks            TEXT[],
  ai_oversight        TEXT,
  weighting_note      TEXT,
  data_quality_note   TEXT,
  limitations_note    TEXT,
  rights_evidence_url TEXT,
  rights_evidence_public_url TEXT,
  rights_scope        TEXT[] NOT NULL DEFAULT '{}' CHECK (rights_scope <@ ARRAY[
    'automated_retrieval','internal_storage','public_display','model_input',
    'commercial_use','crosstab_use','questionnaire_use'
  ]::TEXT[]),
  permission_granted_at TIMESTAMPTZ,
  CHECK (rights_evidence_url IS NULL OR rights_evidence_url ~ '^https://'),
  CHECK (rights_evidence_public_url IS NULL OR rights_evidence_public_url ~ '^https://'),
  CHECK (
    source_license NOT IN ('CC-BY-4.0','public-domain','permission')
    OR (rights_evidence_url IS NOT NULL AND rights_scope @> ARRAY['internal_storage']::TEXT[])
  ),
  CHECK (
    source_license <> 'permission'
    OR (
      rights_evidence_url IS NOT NULL
      AND permission_granted_at IS NOT NULL
      AND rights_scope @> ARRAY['internal_storage']::TEXT[]
    )
  ),
  FOREIGN KEY (race_id, geographic_id) REFERENCES races(race_id, geographic_id)
);
CREATE INDEX idx_polls_race ON polls (race_id, geographic_id);
CREATE INDEX idx_polls_pollster ON polls (pollster_id);
CREATE INDEX idx_polls_field_end ON polls (field_end);

CREATE TABLE poll_candidates (
  poll_id             TEXT NOT NULL REFERENCES polls(poll_id) ON DELETE CASCADE,
  candidate_name      TEXT NOT NULL,
  party               TEXT NOT NULL CHECK (party IN ('D','R','I','O')),
  share               NUMERIC NOT NULL CHECK (share >= 0 AND share <= 100),
  PRIMARY KEY (poll_id, candidate_name)
);

-- Every rejected/failed ingestion attempt — "log ingestion failures instead of silently
-- creating incorrect data" (spec item 5), kept as real rows, not just console output.
CREATE TABLE ingestion_failures (
  id                  BIGSERIAL PRIMARY KEY,
  pollster_id         TEXT NOT NULL,
  source_url          TEXT,
  reason              TEXT NOT NULL,
  detail              TEXT,
  occurred_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- One row per scheduled run, per pollster/race — lets the frontend (or an ops dashboard)
-- show "last checked" freshness honestly instead of a vague "live" badge.
CREATE TABLE ingestion_runs (
  id                  BIGSERIAL PRIMARY KEY,
  pollster_id         TEXT NOT NULL,
  race_id             TEXT NOT NULL,
  geographic_id       TEXT,
  run_at              TIMESTAMPTZ NOT NULL,
  fetched             INTEGER NOT NULL,
  accepted            INTEGER NOT NULL,
  duplicates          INTEGER NOT NULL,
  rejected            INTEGER NOT NULL
);
CREATE INDEX idx_runs_race ON ingestion_runs (race_id, geographic_id, run_at DESC);

-- Human review decisions are append-only for an auditable publication history.
CREATE TABLE poll_review_events (
  id              BIGSERIAL PRIMARY KEY,
  poll_id         TEXT NOT NULL REFERENCES polls(poll_id),
  previous_status TEXT NOT NULL,
  new_status      TEXT NOT NULL CHECK (new_status IN ('approved','rejected')),
  reviewer_id     TEXT NOT NULL,
  reason          TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 12 AND 1000),
  reviewed_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_poll_review_events_poll ON poll_review_events (poll_id, reviewed_at DESC);

CREATE OR REPLACE FUNCTION prevent_poll_review_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'poll_review_events is append-only';
END;
$$;
CREATE TRIGGER poll_review_events_immutable
  BEFORE UPDATE OR DELETE ON poll_review_events
  FOR EACH ROW EXECUTE FUNCTION prevent_poll_review_event_mutation();


-- Grok claim-review tables for fresh installations (also in migration 006).
-- Human review ledger for factual claims in AI-generated election briefings.
-- Claim approval is separate from poll approval and never changes poll publication status.
CREATE TABLE IF NOT EXISTS grok_claim_reviews (
  id                    BIGSERIAL PRIMARY KEY,
  analysis_id           TEXT NOT NULL,
  race_id               TEXT NOT NULL,
  claim_index           INTEGER NOT NULL CHECK (claim_index >= 0),
  claim_text            TEXT NOT NULL CHECK (length(trim(claim_text)) BETWEEN 36 AND 2000),
  cited_poll_ids        TEXT[] NOT NULL DEFAULT '{}',
  eligible_cited_poll_ids TEXT[] NOT NULL DEFAULT '{}',
  evidence_snapshot     JSONB NOT NULL DEFAULT '[]'::jsonb,
  status                TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewer_id           TEXT,
  review_reason         TEXT,
  reviewed_at           TIMESTAMPTZ,
  UNIQUE (analysis_id, claim_index),
  CHECK (
    (status = 'pending' AND reviewer_id IS NULL AND review_reason IS NULL AND reviewed_at IS NULL)
    OR
    (status IN ('approved','rejected') AND reviewer_id IS NOT NULL AND length(trim(review_reason)) BETWEEN 12 AND 1000 AND reviewed_at IS NOT NULL)
  )
);
CREATE INDEX IF NOT EXISTS idx_grok_claim_reviews_pending
  ON grok_claim_reviews (created_at ASC) WHERE status = 'pending';
CREATE INDEX IF NOT EXISTS idx_grok_claim_reviews_analysis
  ON grok_claim_reviews (analysis_id, claim_index);

CREATE TABLE IF NOT EXISTS grok_claim_review_events (
  id BIGSERIAL PRIMARY KEY,
  claim_review_id BIGINT NOT NULL REFERENCES grok_claim_reviews(id),
  previous_status TEXT NOT NULL,
  new_status TEXT NOT NULL CHECK (new_status IN ('approved','rejected')),
  reviewer_id TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 12 AND 1000),
  reviewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_grok_claim_review_events_claim
  ON grok_claim_review_events (claim_review_id, reviewed_at DESC);

CREATE OR REPLACE FUNCTION prevent_grok_claim_review_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'grok_claim_review_events is append-only';
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'grok_claim_review_events_immutable') THEN
    CREATE TRIGGER grok_claim_review_events_immutable
      BEFORE UPDATE OR DELETE ON grok_claim_review_events
      FOR EACH ROW EXECUTE FUNCTION prevent_grok_claim_review_event_mutation();
  END IF;
END $$;
