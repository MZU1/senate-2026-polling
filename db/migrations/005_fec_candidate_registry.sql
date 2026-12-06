-- Separate FEC candidate-registration reference from polling records and state ballot access.
-- Apply after the existing poll provenance/methodology migrations.
CREATE TABLE IF NOT EXISTS fec_federal_candidates (
  fec_candidate_id       TEXT NOT NULL,
  election_cycle         INTEGER NOT NULL CHECK (election_cycle = 2028),
  candidate_name         TEXT NOT NULL,
  office                 TEXT NOT NULL CHECK (office = 'S'),
  state                  CHAR(2) NOT NULL,
  party                  TEXT,
  fec_candidate_status   TEXT,
  incumbent_challenge    TEXT,
  first_filing_date      DATE,
  last_filing_date       DATE,
  profile_url            TEXT NOT NULL,
  source_url             TEXT NOT NULL,
  retrieved_at           TIMESTAMPTZ NOT NULL,
  state_ballot_status    TEXT NOT NULL DEFAULT 'unknown'
    CHECK (state_ballot_status IN ('unknown','not_yet_checked','qualified','not_qualified','withdrawn')),
  ballot_evidence_url    TEXT,
  verification_notes     TEXT,
  publishable            BOOLEAN NOT NULL DEFAULT FALSE CHECK (publishable = FALSE),
  PRIMARY KEY (fec_candidate_id, election_cycle)
);

CREATE INDEX IF NOT EXISTS idx_fec_candidates_state_cycle
  ON fec_federal_candidates (state, election_cycle);

COMMENT ON TABLE fec_federal_candidates IS
  'FEC-registered Senate candidate reference records. FEC registration is not state ballot qualification; public publication remains disabled pending independent state verification.';
