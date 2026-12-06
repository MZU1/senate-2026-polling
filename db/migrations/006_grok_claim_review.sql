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
