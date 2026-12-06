-- Add verified Cloudflare Access identity to review records.
-- Existing reviewer_id fields remain for backwards compatibility and are populated with email.
ALTER TABLE poll_review_events
  ADD COLUMN IF NOT EXISTS reviewer_subject TEXT,
  ADD COLUMN IF NOT EXISTS reviewer_email TEXT;

ALTER TABLE grok_claim_reviews
  ADD COLUMN IF NOT EXISTS reviewer_subject TEXT,
  ADD COLUMN IF NOT EXISTS reviewer_email TEXT;

ALTER TABLE grok_claim_review_events
  ADD COLUMN IF NOT EXISTS reviewer_subject TEXT,
  ADD COLUMN IF NOT EXISTS reviewer_email TEXT;

CREATE INDEX IF NOT EXISTS idx_grok_claim_reviews_pending_created
  ON grok_claim_reviews (created_at ASC)
  WHERE status = 'pending';
