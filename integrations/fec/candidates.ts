/**
 * FEC Senate candidate directory client.
 *
 * This is a separate candidate-registration reference integration, NOT a poll adapter.
 * FEC registration does not establish state ballot qualification.
 * No API key is hard-coded; callers must supply FEC_API_KEY from a server-side secret.
 */
export interface FecCandidateApiRecord {
  candidate_id?: string;
  name?: string;
  office?: string;
  state?: string;
  party?: string | null;
  candidate_status?: string | null;
  incumbent_challenge?: string | null;
  incumbent_challenge_full?: string | null;
  first_file_date?: string | null;
  last_file_date?: string | null;
}

export interface FecCandidateApiResponse {
  results?: FecCandidateApiRecord[];
  pagination?: { pages?: number; per_page?: number; count?: number };
}

export interface FecSenateCandidate {
  fecCandidateId: string;
  name: string;
  electionCycle: 2028;
  office: "S";
  state: string;
  party: string | null;
  fecCandidateStatus: string | null;
  incumbentChallenge: string | null;
  firstFilingDate: string | null;
  lastFilingDate: string | null;
  profileUrl: string;
  sourceUrl: string;
  retrievedAt: string;
  stateBallotStatus: "unknown";
  publishable: false;
}

export class FecApiError extends Error {
  constructor(message: string, public readonly status?: number) {
    super(message);
    this.name = "FecApiError";
  }
}

const FEC_API_BASE = "https://api.open.fec.gov/v1";
const FEC_CANDIDATE_PROFILE = "https://www.fec.gov/data/candidate";
const DEFAULT_MAX_PAGES = 10;

function normalizeCandidate(
  row: FecCandidateApiRecord,
  state: string,
  retrievedAt: string,
): FecSenateCandidate | null {
  if (!row.candidate_id || !row.name || row.office !== "S" || row.state !== state) return null;
  return {
    fecCandidateId: row.candidate_id,
    name: row.name,
    electionCycle: 2028,
    office: "S",
    state,
    party: row.party ?? null,
    fecCandidateStatus: row.candidate_status ?? null,
    incumbentChallenge: row.incumbent_challenge_full ?? row.incumbent_challenge ?? null,
    firstFilingDate: row.first_file_date ?? null,
    lastFilingDate: row.last_file_date ?? null,
    profileUrl: `${FEC_CANDIDATE_PROFILE}/${encodeURIComponent(row.candidate_id)}/?cycle=2028`,
    sourceUrl: `${FEC_API_BASE}/candidates/search/?cycle=2028&office=S&state=${state}`,
    retrievedAt,
    stateBallotStatus: "unknown",
    publishable: false,
  };
}

/**
 * Fetches one state's FEC-registered 2028 Senate candidates.
 * Pagination is bounded; HTTP errors (including rate limiting) fail closed.
 * The caller is responsible for respecting API limits and scheduling cadence.
 */
export async function fetchFecSenateCandidates(
  state: string,
  apiKey: string,
  fetchImpl: typeof fetch = fetch,
  now: () => Date = () => new Date(),
  maxPages = DEFAULT_MAX_PAGES,
): Promise<FecSenateCandidate[]> {
  const normalizedState = state.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(normalizedState)) throw new FecApiError("State must be a two-letter USPS abbreviation");
  if (!apiKey.trim()) throw new FecApiError("FEC_API_KEY is required; do not use a hard-coded or client-side key");
  if (!Number.isInteger(maxPages) || maxPages < 1) throw new FecApiError("maxPages must be a positive integer");

  const retrievedAt = now().toISOString();
  const candidates = new Map<string, FecSenateCandidate>();
  let pages = 1;

  for (let page = 1; page <= pages && page <= maxPages; page++) {
    const url = new URL(`${FEC_API_BASE}/candidates/search/`);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("cycle", "2028");
    url.searchParams.set("office", "S");
    url.searchParams.set("state", normalizedState);
    url.searchParams.set("per_page", "100");
    url.searchParams.set("page", String(page));
    url.searchParams.set("sort", "name");

    let response: Response;
    try {
      response = await fetchImpl(url.toString(), { headers: { "Accept": "application/json" } });
    } catch (error) {
      throw new FecApiError(`Network error querying FEC candidate search for ${normalizedState}: ${error instanceof Error ? error.message : String(error)}`);
    }
    if (!response.ok) {
      throw new FecApiError(`FEC candidate API returned HTTP ${response.status} for ${normalizedState}`, response.status);
    }

    let payload: FecCandidateApiResponse;
    try {
      payload = await response.json() as FecCandidateApiResponse;
    } catch {
      throw new FecApiError(`FEC candidate API returned invalid JSON for ${normalizedState}`);
    }
    if (!Array.isArray(payload.results)) {
      throw new FecApiError(`FEC candidate API response is missing results[] for ${normalizedState}`);
    }

    const reportedPages = payload.pagination?.pages;
    if (page === 1 && typeof reportedPages === "number" && Number.isFinite(reportedPages) && reportedPages >= 1) {
      pages = Math.min(Math.floor(reportedPages), maxPages);
    }
    for (const row of payload.results) {
      const candidate = normalizeCandidate(row, normalizedState, retrievedAt);
      if (candidate) candidates.set(candidate.fecCandidateId, candidate);
    }
  }

  return [...candidates.values()];
}

/** Production entry point: only reads the key from a server-side environment. */
export async function fetchFecSenateCandidatesFromEnvironment(
  state: string,
  fetchImpl: typeof fetch = fetch,
): Promise<FecSenateCandidate[]> {
  const apiKey = process.env.FEC_API_KEY;
  if (!apiKey) throw new FecApiError("FEC_API_KEY is not configured on the server");
  return fetchFecSenateCandidates(state, apiKey, fetchImpl);
}
