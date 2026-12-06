-- Durable, append-only audit trail for human publication decisions.
CREATE TABLE IF NOT EXISTS poll_review_events (
  id             BIGSERIAL PRIMARY KEY,
  poll_id        TEXT NOT NULL REFERENCES polls(poll_id),
  previous_status TEXT NOT NULL,
  new_status     TEXT NOT NULL CHECK (new_status IN ('approved','rejected')),
  reviewer_id    TEXT NOT NULL,
  reason         TEXT NOT NULL CHECK (length(trim(reason)) BETWEEN 12 AND 1000),
  reviewed_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_poll_review_events_poll ON poll_review_events (poll_id, reviewed_at DESC);

CREATE OR REPLACE FUNCTION prevent_poll_review_event_mutation()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  RAISE EXCEPTION 'poll_review_events is append-only';
END;
$$;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'poll_review_events_immutable') THEN
    CREATE TRIGGER poll_review_events_immutable
      BEFORE UPDATE OR DELETE ON poll_review_events
      FOR EACH ROW EXECUTE FUNCTION prevent_poll_review_event_mutation();
  END IF;
END $$;
