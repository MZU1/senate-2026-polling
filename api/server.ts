// ============================================================================
// The data service between the persistent store and the map. Built on Node's built-in
// http module rather than a framework — "avoid unnecessary dependencies" (dev rules), and
// five routes don't need one. Reads from the same PostgresPollStore the scheduler writes to.
//
// Run with: DATABASE_URL=postgresql://... PORT=4001 INGEST_SECRET=... ALLOWED_ORIGINS=https://yoursite.com npx tsx api/server.ts
//
// Routes:
//   GET  /health                                            -> liveness check (for the host's health probe)
//   GET  /api/races                                         -> race list (id, geography, chamber)
//   GET  /api/polls?raceId=senate_2026&geographicId=IA      -> polls, in the map's row shape
//   GET  /api/polls/emerson?raceId=senate_2026              -> ALL Emerson-covered states' polls
//                                                                in one response, keyed by state
//                                                                (what the map actually fetches)
//   GET  /api/polls/average?raceId=...&geographicId=...     -> weighted average (weighting.ts, defaults)
//   GET  /api/ingestion-status?raceId=senate_2026           -> real counts from ingestion_runs /
//                                                                ingestion_failures, for the map's
//                                                                admin-only Data Center. Read-only
//                                                                aggregates, same openness as the
//                                                                routes above — gate it behind the
//                                                                INGEST_SECRET bearer check too if
//                                                                these counts shouldn't be public.
//   POST /api/ingest                                        -> run one ingestion pass now. Requires
//                                                                `Authorization: Bearer $INGEST_SECRET`
//                                                                — this is a public API; without auth,
//                                                                anyone could trigger repeated Emerson
//                                                                fetches through it.
//
// Deployment: this is one process serving plain HTTP. It can run as-is on any Node host
// (a VM, a container, Railway/Render/Fly), or the route bodies below can be lifted into
// framework-specific routes (Next.js API routes, Vercel/Cloudflare functions) with minimal
// change — they're already separated from the http-plumbing. See DEPLOYMENT.md.
// ============================================================================
import http from "http";
import { randomUUID } from "crypto";
import { URL } from "url";
import { getPool } from "../db/connection";
import { PostgresPollStore, rowToPoll } from "../db/postgres-store";
import { weightedPollingAverage } from "../polling-average/weighting";
import { runIngestionPass } from "../ingestion/run-pass";
import { POLLSTERS } from "../config/pollsters";
import type { Poll } from "../types/poll";
import type { IngestionStatusResponse } from "./contract";
import { modelEligiblePollSql, publishedPollSql } from "./publication";
import { reviewDecisionError } from "./review-policy";
import { toPublicPollRecord } from "./public-poll";
import { generateElectionBrief } from "../integrations/grok/election-analyst";
import { createInMemoryRateLimiter } from "./rate-limit";
import { corsHeadersForOrigin } from "./grok-request";
import { handleGrokBriefRoute } from "./grok-route";
import { extractGrokClaimReviewItems, grokClaimReviewDecisionError } from "./grok-claim-review";
import { getPollster } from "../config/pollsters";
import { createConfiguredReviewerAuthenticator, reviewerAuthFailureStatus } from "./reviewer-auth";
import { isValidGrokClaimReviewId, isValidPollReviewId } from "./review-route-validation";
import { parseReviewDecisionInput } from "./review-decision-input";
import { runReviewTransaction } from "./review-transaction";
import { checkTrustedOrigin } from "./origin-gate";

const PORT = Number(process.env.PORT) || 4001;
const INGEST_SECRET = process.env.INGEST_SECRET;
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",").map(s => s.trim()).filter(Boolean);

const REVIEWER_AUTH = createConfiguredReviewerAuthenticator({
  teamDomain: process.env.CF_ACCESS_TEAM_DOMAIN ?? "",
  audience: process.env.CF_ACCESS_AUDIENCE ?? "",
  allowedEmails: (process.env.REVIEWER_EMAILS ?? "").split(",").map(value => value.trim()).filter(Boolean),
  allowedOrigins: ALLOWED_ORIGINS,
  schemaReady: process.env.REVIEWER_SCHEMA_VERSION === "008",
});

if (!INGEST_SECRET) {
  console.warn("[api] WARNING: INGEST_SECRET is not set — POST /api/ingest will reject all requests until it is. Generate one with `openssl rand -hex 32` and set it as an env var on both this service and the scheduler that calls it.");
}
if (ALLOWED_ORIGINS.length === 0) {
  console.warn("[api] WARNING: ALLOWED_ORIGINS is not set — no cross-origin browser requests will be allowed (the map's fetch will fail with a CORS error) until it's set to the map's actual deployed origin, e.g. ALLOWED_ORIGINS=https://your-map-domain.com");
}

async function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of req) {
    const part = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += part.length;
    if (size > 16_384) throw new Error("request_body_too_large");
    chunks.push(part);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

// ---- Poll -> the map's existing row shape (same conversion as the earlier manual pass,
// now applied automatically to whatever's actually in the persistent store) ----
interface MapPollRow {
  pollster: string; date: string; n: number | null; pop: string | null; moe: number | null;
  dem: number; rep: number; cand: string; src: string; houseLeanD?: number;
}
function pollToMapRow(poll: Poll, pollsterDisplayName: string): MapPollRow | null {
  const dem = poll.candidates.find(c => c.party === "D");
  const rep = poll.candidates.find(c => c.party === "R");
  if (!dem || !rep) return null; // not a clean two-party race; nothing sane to show the map
  return {
    pollster: pollsterDisplayName,
    date: poll.fieldEnd ?? poll.fieldStart ?? "unknown",
    n: poll.sampleSize,
    pop: poll.population === "unknown" ? null : poll.population,
    moe: poll.marginOfError,
    dem: dem.share,
    rep: rep.share,
    cand: `${dem.name.trim().split(/\s+/).at(-1)}/${rep.name.trim().split(/\s+/).at(-1)}`,
    src: poll.sourceUrl,
  };
}

// ---- CORS: echo back the request's Origin only if it's on the allowlist, never '*'.
// No Origin header (server-to-server calls, curl, the GitHub Actions cron) isn't a browser
// request, so it isn't subject to CORS at all — this only matters for browser fetches. ----
function corsHeaders(req: http.IncomingMessage): Record<string, string> {
  return corsHeadersForOrigin(req.headers.origin, ALLOWED_ORIGINS);
}

function sendJson(req: http.IncomingMessage, res: http.ServerResponse, status: number, body: unknown) {
  const json = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store", ...corsHeaders(req) });
  res.end(json);
}

// ---- Minimal in-memory rate limit for the ingest endpoint: even with the bearer-token
// check, this keeps one leaked/misused secret from being able to hammer Emerson's site by
// spamming this endpoint. Not distributed-safe (fine — this runs as one process). ----
const checkGrokRateLimit = createInMemoryRateLimiter({ limit: 3, windowMs: 10 * 60_000, maxKeys: 10_000 });
const checkReviewerReadRateLimit = createInMemoryRateLimiter({ limit: 60, windowMs: 60_000, maxKeys: 2_000 });
const checkReviewerMutationRateLimit = createInMemoryRateLimiter({ limit: 20, windowMs: 60_000, maxKeys: 2_000 });

let lastIngestAt = 0;
const MIN_INGEST_INTERVAL_MS = Number(process.env.MIN_INGEST_INTERVAL_MS) || 60_000;

const server = http.createServer(async (req, res) => {
  const startedAt = Date.now();
  const { method, url: reqUrl } = req;
  const url = new URL(reqUrl ?? "/", `http://localhost:${PORT}`);
  const originGate = checkTrustedOrigin({
    enabled: process.env.ORIGIN_GATE_ENABLED === "true",
    configuredSecret: process.env.ORIGIN_GATE_SECRET,
    suppliedSecret: typeof req.headers["x-origin-verify"] === "string" ? req.headers["x-origin-verify"] : undefined,
    pathname: url.pathname,
  });
  if (!originGate.allowed) {
    return sendJson(req, res, originGate.status, { error: originGate.error });
  }

  if (method === "OPTIONS") {
    res.writeHead(204, corsHeaders(req));
    res.end();
    return;
  }

  res.on("finish", () => {
    console.log(`[api] ${method} ${url.pathname} -> ${res.statusCode} (${Date.now() - startedAt}ms)`);
  });

  try {
    if (method === "GET" && url.pathname === "/health") {
      return sendJson(req, res, 200, { ok: true });
    }

    let requestPool: ReturnType<typeof getPool> | null = null;
    const db = () => requestPool ?? (requestPool = getPool());

    // Defer database-pool creation until a route actually needs data. In particular,
    // protected reviewer endpoints authenticate before touching database configuration.

    if (method === "GET" && url.pathname === "/api/races") {
      const { rows } = await db().query(`SELECT race_id AS "raceId", geographic_id AS "geographicId", chamber, election_day AS "electionDay" FROM races ORDER BY geographic_id`);
      return sendJson(req, res, 200, rows);
    }

    // Private review queue; all four review endpoints require verified Cloudflare Access identity.
    if (url.pathname === "/api/admin/review-queue" && method === "GET") {
      const mutation = req.method === "POST";
      const reviewer = await REVIEWER_AUTH.authenticate(req, mutation);
      if (!reviewer) return sendJson(req, res, reviewerAuthFailureStatus(REVIEWER_AUTH.configured, req, mutation, ALLOWED_ORIGINS), { error: "review authentication unavailable or unauthorized" });
      const retryAfterMs = (mutation ? checkReviewerMutationRateLimit : checkReviewerReadRateLimit)(reviewer.subject);
      if (retryAfterMs !== null) return sendJson(req, res, 429, { error: "review rate limited", retryAfterMs });
      const requestedLimit = Number(url.searchParams.get("limit") ?? 50);
      const limit = Number.isFinite(requestedLimit) ? Math.min(100, Math.max(1, Math.floor(requestedLimit))) : 50;
      const { rows } = await db().query(
        `SELECT p.*, ps.name AS pollster_name,
                COALESCE(json_agg(json_build_object('name', c.candidate_name, 'party', c.party, 'share', c.share))
                         FILTER (WHERE c.candidate_name IS NOT NULL), '[]') AS candidates
         FROM polls p
         LEFT JOIN races r ON r.race_id = p.race_id AND r.geographic_id IS NOT DISTINCT FROM p.geographic_id
         LEFT JOIN pollsters ps ON ps.id = p.pollster_id
         LEFT JOIN poll_candidates c ON c.poll_id = p.poll_id
         WHERE p.review_status = 'pending'
         GROUP BY p.poll_id, r.chamber, ps.name ORDER BY p.ingested_at ASC LIMIT $1`,
        [limit]
      );
      return sendJson(req, res, 200, { reviewer: { email: reviewer.email }, pending: rows.map(row => ({
        ...rowToPoll(row), pollsterName: row.pollster_name ?? row.pollster_id,
        raceId: row.race_id, geographicId: row.geographic_id,
      })) });
    }

    const reviewPrefix = "/api/admin/polls/";
    const reviewSuffix = "/review";
    const reviewPollIdPath = method === "POST" && url.pathname.startsWith(reviewPrefix) && url.pathname.endsWith(reviewSuffix)
      ? url.pathname.slice(reviewPrefix.length, -reviewSuffix.length)
      : null;
    if (reviewPollIdPath !== null) {
      const mutation = req.method === "POST";
      const reviewer = await REVIEWER_AUTH.authenticate(req, mutation);
      if (!reviewer) return sendJson(req, res, reviewerAuthFailureStatus(REVIEWER_AUTH.configured, req, mutation, ALLOWED_ORIGINS), { error: "review authentication unavailable or unauthorized" });
      const retryAfterMs = (mutation ? checkReviewerMutationRateLimit : checkReviewerReadRateLimit)(reviewer.subject);
      if (retryAfterMs !== null) return sendJson(req, res, 429, { error: "review rate limited", retryAfterMs });
      let body: any;
      try { body = await readJsonBody(req); }
      catch (err) {
        const message = err instanceof Error ? err.message : "";
        return sendJson(req, res, 400, { error: message === "request_body_too_large" ? "request body too large" : "invalid JSON body" });
      }
      const parsedDecision = parseReviewDecisionInput(body);
      if (!parsedDecision.ok) return sendJson(req, res, 400, { error: parsedDecision.error });
      const decision = parsedDecision.decision;
      let pollId: string;
      try { pollId = decodeURIComponent(reviewPollIdPath); }
      catch { return sendJson(req, res, 400, { error: "invalid poll id" }); }
      if (!isValidPollReviewId(pollId)) return sendJson(req, res, 400, { error: "invalid poll id" });

      const outcome = await runReviewTransaction<{ status: number; body: Record<string, unknown> }>(await db().connect(), async client => {
        const selected = await client.query("SELECT p.*, r.chamber FROM polls p LEFT JOIN races r ON r.race_id = p.race_id AND r.geographic_id IS NOT DISTINCT FROM p.geographic_id WHERE p.poll_id = $1 FOR UPDATE OF p", [pollId]);
        if (selected.rows.length === 0) return { commit: false, value: { status: 404, body: { error: "poll not found" } } };
        const candidateRows = await client.query(
          "SELECT candidate_name AS name, party, share FROM poll_candidates WHERE poll_id = $1 ORDER BY candidate_name",
          [pollId]
        );
        const poll = rowToPoll({ ...selected.rows[0], candidates: candidateRows.rows });
        const policyError = reviewDecisionError(poll, decision);
        if (policyError) return { commit: false, value: { status: 422, body: { error: policyError } } };
        const previousStatus = poll.provenance?.reviewStatus ?? "legacy_unreviewed";
        await client.query("UPDATE polls SET review_status = $2 WHERE poll_id = $1", [pollId, decision.status]);
        await client.query(
          `INSERT INTO poll_review_events (poll_id, previous_status, new_status, reviewer_id, reason, reviewer_subject, reviewer_email)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          [pollId, previousStatus, decision.status, reviewer.email, decision.reason, reviewer.subject, reviewer.email]
        );
        return { commit: true, value: { status: 200, body: { pollId, status: decision.status, reviewedBy: reviewer.email } } };
      });
      return sendJson(req, res, outcome.status, outcome.body);
    }

    // Private Grok claim queue. Claim approval is separate from poll approval and never
    // changes poll publication status. A reviewer must inspect the original source snapshot.
    if (url.pathname === "/api/admin/grok-claim-reviews" && method === "GET") {
      const mutation = req.method === "POST";
      const reviewer = await REVIEWER_AUTH.authenticate(req, mutation);
      if (!reviewer) return sendJson(req, res, reviewerAuthFailureStatus(REVIEWER_AUTH.configured, req, mutation, ALLOWED_ORIGINS), { error: "review authentication unavailable or unauthorized" });
      const retryAfterMs = (mutation ? checkReviewerMutationRateLimit : checkReviewerReadRateLimit)(reviewer.subject);
      if (retryAfterMs !== null) return sendJson(req, res, 429, { error: "review rate limited", retryAfterMs });
      const requestedLimit = Number(url.searchParams.get("limit") ?? 50);
      const limit = Number.isFinite(requestedLimit) ? Math.min(100, Math.max(1, Math.floor(requestedLimit))) : 50;
      const { rows } = await db().query(
        `SELECT id, analysis_id AS "analysisId", race_id AS "raceId", claim_index AS "claimIndex",
                claim_text AS "claimText", cited_poll_ids AS "citedPollIds",
                eligible_cited_poll_ids AS "eligibleCitedPollIds", evidence_snapshot AS "evidenceSnapshot",
                created_at AS "createdAt"
         FROM grok_claim_reviews WHERE status = 'pending' ORDER BY created_at ASC LIMIT $1`,
        [limit]
      );
      return sendJson(req, res, 200, { reviewer: { email: reviewer.email }, pending: rows });
    }

    const claimReviewPrefix = "/api/admin/grok-claim-reviews/";
    const claimReviewSuffix = "/review";
    const claimReviewIdPath = method === "POST" && url.pathname.startsWith(claimReviewPrefix) && url.pathname.endsWith(claimReviewSuffix)
      ? url.pathname.slice(claimReviewPrefix.length, -claimReviewSuffix.length)
      : null;
    if (claimReviewIdPath !== null) {
      const mutation = req.method === "POST";
      const reviewer = await REVIEWER_AUTH.authenticate(req, mutation);
      if (!reviewer) return sendJson(req, res, reviewerAuthFailureStatus(REVIEWER_AUTH.configured, req, mutation, ALLOWED_ORIGINS), { error: "review authentication unavailable or unauthorized" });
      const retryAfterMs = (mutation ? checkReviewerMutationRateLimit : checkReviewerReadRateLimit)(reviewer.subject);
      if (retryAfterMs !== null) return sendJson(req, res, 429, { error: "review rate limited", retryAfterMs });
      if (!isValidGrokClaimReviewId(claimReviewIdPath)) return sendJson(req, res, 400, { error: "invalid claim review id" });
      let body: any;
      try { body = await readJsonBody(req); }
      catch (err) {
        const message = err instanceof Error ? err.message : "";
        return sendJson(req, res, 400, { error: message === "request_body_too_large" ? "request body too large" : "invalid JSON body" });
      }
      const parsedDecision = parseReviewDecisionInput(body);
      if (!parsedDecision.ok) return sendJson(req, res, 400, { error: parsedDecision.error });
      const decision = parsedDecision.decision;
      const outcome = await runReviewTransaction<{ status: number; body: Record<string, unknown> }>(await db().connect(), async client => {
        const selected = await client.query(
          "SELECT * FROM grok_claim_reviews WHERE id = $1 FOR UPDATE",
          [Number(claimReviewIdPath)]
        );
        if (selected.rows.length === 0) return { commit: false, value: { status: 404, body: { error: "claim review not found" } } };
        const claim = selected.rows[0];
        const policyError = grokClaimReviewDecisionError({
          status: claim.status,
          citedPollIds: claim.cited_poll_ids ?? [],
          eligibleCitedPollIds: claim.eligible_cited_poll_ids ?? [],
        }, decision);
        if (policyError) return { commit: false, value: { status: 422, body: { error: policyError } } };
        if (decision.status === "approved") {
          const ids: string[] = claim.cited_poll_ids ?? [];
          const current = await client.query(
            `SELECT p.poll_id FROM polls p
             WHERE p.poll_id = ANY($1::text[]) AND p.race_id = $2 AND ${modelEligiblePollSql("p")}
             FOR SHARE OF p`,
            [ids, claim.race_id]
          );
          if (current.rows.length !== ids.length) {
            return { commit: false, value: { status: 422, body: { error: "one or more cited polls are no longer approved and licence-cleared" } } };
          }
        }
        await client.query(
          `UPDATE grok_claim_reviews
           SET status = $2, reviewer_id = $3, review_reason = $4, reviewed_at = now(), reviewer_subject = $5, reviewer_email = $6
           WHERE id = $1`,
          [claim.id, decision.status, reviewer.email, decision.reason, reviewer.subject, reviewer.email]
        );
        await client.query(
          `INSERT INTO grok_claim_review_events
           (claim_review_id, previous_status, new_status, reviewer_id, reason, reviewer_subject, reviewer_email)
           VALUES ($1,'pending',$2,$3,$4,$5,$6)`,
          [claim.id, decision.status, reviewer.email, decision.reason, reviewer.subject, reviewer.email]
        );
        return { commit: true, value: { status: 200, body: { claimReviewId: claim.id, status: decision.status, reviewedBy: reviewer.email } } };
      });
      return sendJson(req, res, outcome.status, outcome.body);
    }

    // Grok analysis is a billable, private staging capability. Authenticate the
    // Cloudflare Access assertion in the application before reading the body, touching
    // PostgreSQL, or invoking xAI. CORS and edge policy are defence in depth, not auth.
    if (method === "POST" && url.pathname === "/api/analysis/election-brief") {
      const grokCaller = await REVIEWER_AUTH.authenticate(req, true);
      if (!grokCaller) {
        return sendJson(req, res,
          reviewerAuthFailureStatus(REVIEWER_AUTH.configured, req, true, ALLOWED_ORIGINS),
          { error: "Grok analysis authentication unavailable or unauthorized" });
      }
      let body: unknown;
      try { body = await readJsonBody(req); }
      catch (err) {
        const message = err instanceof Error ? err.message : "";
        return sendJson(req, res, 400, { error: message === "request_body_too_large" ? "request body too large" : "invalid JSON body" });
      }
      const result = await handleGrokBriefRoute({
        body, apiKeyConfigured: !!process.env.XAI_API_KEY,
        clientKey: `${grokCaller.subject}:${req.socket.remoteAddress ?? "unknown"}`, origin: req.headers.origin,
        allowedOrigins: ALLOWED_ORIGINS, checkRateLimit: checkGrokRateLimit,
        getPublishedPolls: (raceId, geographicId, allGeographies) =>
          new PostgresPollStore(db()).getModelEligiblePollsForRace(raceId, geographicId, allGeographies),
        generate: ({ question, raceId, polls }) => generateElectionBrief({ question, raceId, polls }),
        persistClaims: async ({ raceId, polls, result }) => {
          if (!result || typeof result !== "object" || typeof (result as any).answer !== "string" || !Array.isArray((result as any).evidence)) {
            throw new Error("claim_review_persistence_failed");
          }
          const evidenceIds = (result as any).evidence
            .filter((item: any) => item && typeof item.pollId === "string")
            .map((item: any) => item.pollId as string);
          const claims = extractGrokClaimReviewItems((result as any).answer, evidenceIds);
          const analysisId = randomUUID();
          const byId = new Map(polls.map(poll => [poll.pollId, poll]));
          const client = await db().connect();
          try {
            await client.query("BEGIN");
            for (const claim of claims) {
              const evidenceSnapshot = claim.eligibleCitedPollIds.map(id => {
                const poll = byId.get(id);
                if (!poll) return null;
                return {
                  pollId: id,
                  pollsterId: poll.pollsterId,
                  pollsterName: getPollster(poll.pollsterId)?.name ?? "Unknown pollster",
                  sourceUrl: poll.provenance?.originalSourceUrl ?? poll.sourceUrl,
                  fieldStart: poll.fieldStart,
                  fieldEnd: poll.fieldEnd,
                  publishedAt: poll.publishedAt,
                  sampleSize: poll.sampleSize,
                  population: poll.population,
                  marginOfError: poll.marginOfError,
                  candidates: poll.candidates,
                  methodologyNote: poll.methodologyNote ?? null,
                  methodologyDisclosure: poll.methodologyDisclosure ?? null,
                };
              }).filter(Boolean);
              await client.query(
                `INSERT INTO grok_claim_reviews
                 (analysis_id, race_id, claim_index, claim_text, cited_poll_ids,
                  eligible_cited_poll_ids, evidence_snapshot)
                 VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb)`,
                [analysisId, raceId, claim.claimIndex, claim.claimText, claim.citedPollIds,
                 claim.eligibleCitedPollIds, JSON.stringify(evidenceSnapshot)]
              );
            }
            await client.query("COMMIT");
            return { analysisId, queuedClaimCount: claims.length };
          } catch {
            await client.query("ROLLBACK");
            throw new Error("claim_review_persistence_failed");
          } finally {
            client.release();
          }
        },
      });
      res.writeHead(result.status, result.headers); res.end(JSON.stringify(result.body)); return;
    }

    // Public, approved-only source and methodology detail. This is separate from the
    // compact map payload so the UI can show attribution without exposing internal ingestion
    // identifiers, raw excerpts, parser metadata, or payload hashes.
    if (method === "GET" && url.pathname === "/api/polls/details") {
      const raceId = url.searchParams.get("raceId") ?? "senate_2026";
      const geographicId = url.searchParams.get("geographicId");
      // Omit geographicId to retrieve every geography for this race; pass an empty
      // value to select national-only records, or a code such as "IA" for one geography.
      const allGeographies = geographicId === null;
      const store = new PostgresPollStore(db());
      const polls = await store.getPublishedPollsForRace(raceId, geographicId || null, allGeographies);
      const { rows: pollsterRows } = await db().query("SELECT id, name FROM pollsters");
      const nameById = new Map(pollsterRows.map((r: any) => [r.id, r.name]));
      return sendJson(req, res, 200, {
        raceId,
        geographicId: allGeographies ? null : geographicId || null,
        geographyScope: allGeographies ? "all" : geographicId ? "specific" : "national",
        polls: polls.map(poll => ({
          ...toPublicPollRecord(poll),
          pollsterName: nameById.get(poll.pollsterId) ?? poll.pollsterId,
        })),
      });
    }

    if (method === "GET" && url.pathname === "/api/polls") {
      const raceId = url.searchParams.get("raceId") ?? "senate_2026";
      const geographicId = url.searchParams.get("geographicId");
      if (!geographicId) return sendJson(req, res, 400, { error: "geographicId query param is required" });
      const store = new PostgresPollStore(db());
      const polls = await store.getPublishedPollsForRace(raceId, geographicId);
      const { rows: pollsterRows } = await db().query(`SELECT id, name FROM pollsters`);
      const nameById = new Map(pollsterRows.map((r: any) => [r.id, r.name]));
      const displayNames: Record<string, string> = { emerson: "Emerson College" }; // matches the map's existing short-form convention
      const rows = polls
        .map(p => pollToMapRow(p, displayNames[p.pollsterId] ?? nameById.get(p.pollsterId) ?? p.pollsterId))
        .filter((r): r is MapPollRow => r !== null);
      return sendJson(req, res, 200, { raceId, geographicId, polls: rows });
    }

    // Bulk variant: every Emerson-covered state's polls in one response. The map needs all
    // states' data up front (national view computes a model for all 35 races on load, not
    // lazily per click), so 11 separate round trips would be worse than one query grouped here.
    if (method === "GET" && url.pathname === "/api/polls/emerson") {
      const raceId = url.searchParams.get("raceId") ?? "senate_2026";
      const { rows: emersonRows } = await db().query(
        `SELECT p.*,
                COALESCE(json_agg(json_build_object('name', c.candidate_name, 'party', c.party, 'share', c.share))
                         FILTER (WHERE c.candidate_name IS NOT NULL), '[]') AS candidates
         FROM polls p
         LEFT JOIN poll_candidates c ON c.poll_id = p.poll_id
         WHERE p.race_id = $1 AND p.pollster_id = 'emerson' AND ${publishedPollSql("p")}
         GROUP BY p.poll_id`,
        [raceId]
      );
      const byState: Record<string, MapPollRow[]> = {};
      for (const row of emersonRows) {
        const poll = rowToPoll(row);
        const mapped = pollToMapRow(poll, "Emerson College");
        if (!mapped) continue;
        (byState[row.geographic_id] ??= []).push(mapped);
      }
      return sendJson(req, res, 200, { raceId, states: byState });
    }

    if (method === "GET" && url.pathname === "/api/polls/average") {
      const raceId = url.searchParams.get("raceId") ?? "senate_2026";
      const geographicId = url.searchParams.get("geographicId");
      if (!geographicId) return sendJson(req, res, 400, { error: "geographicId query param is required" });
      const store = new PostgresPollStore(db());
      const polls = await store.getPublishedPollsForRace(raceId, geographicId);
      const avg = weightedPollingAverage(polls);
      return sendJson(req, res, 200, { raceId, geographicId, average: avg });
    }

    // Real counts only — every field here is either a genuine query result or an explicit
    // db.reachable:false, never a guess (spec item 21). Wraps its own queries in try/catch,
    // separate from this handler's outer one, because a DB hiccup here should be reported as
    // *data* ("the database isn't reachable") with a 200, not surfaced as a 500 to whatever's
    // rendering a status page from this — a monitoring endpoint that itself throws on the
    // exact condition it exists to report is not useful.
    if (method === "GET" && url.pathname === "/api/ingestion-status") {
      const raceId = url.searchParams.get("raceId") ?? "senate_2026";
      const checkedAt = new Date().toISOString();
      try {
        const [totals, recentRuns, lastByPollster, failCount, recentFailures, pollCount] = await Promise.all([
          db().query(
            `SELECT COALESCE(SUM(fetched),0)::int AS fetched, COALESCE(SUM(accepted),0)::int AS accepted,
                    COALESCE(SUM(duplicates),0)::int AS duplicates, COALESCE(SUM(rejected),0)::int AS rejected
             FROM ingestion_runs WHERE race_id = $1 AND run_at > now() - interval '24 hours'`,
            [raceId]
          ),
          db().query(
            `SELECT pollster_id AS "pollsterId", geographic_id AS "geographicId", run_at AS "runAt",
                    fetched, accepted, duplicates, rejected
             FROM ingestion_runs WHERE race_id = $1 ORDER BY run_at DESC LIMIT 15`,
            [raceId]
          ),
          db().query(
            `SELECT DISTINCT ON (pollster_id) pollster_id AS "pollsterId", run_at AS "lastRunAt",
                    accepted AS "lastRunAccepted", rejected AS "lastRunFailures"
             FROM ingestion_runs WHERE race_id = $1 ORDER BY pollster_id, run_at DESC`,
            [raceId]
          ),
          db().query(`SELECT COUNT(*)::int AS n FROM ingestion_failures WHERE occurred_at > now() - interval '24 hours'`),
          db().query(
            `SELECT pollster_id AS "pollsterId", source_url AS "sourceUrl", reason, detail, occurred_at AS "occurredAt"
             FROM ingestion_failures ORDER BY occurred_at DESC LIMIT 10`
          ),
          db().query(`SELECT COUNT(*)::int AS n FROM polls WHERE race_id = $1`, [raceId]),
        ]);

        const lastByPollsterMap = new Map(lastByPollster.rows.map((r: any) => [r.pollsterId, r]));
        const pollsters = POLLSTERS.map(p => {
          const last: any = lastByPollsterMap.get(p.id);
          return {
            pollsterId: p.id,
            name: p.name,
            ingestionMethod: p.ingestionMethod,
            hasAdapter: !!p.adapterId,
            lastRunAt: last?.lastRunAt ?? null,
            lastRunAccepted: last ? Number(last.lastRunAccepted) : null,
            lastRunFailures: last ? Number(last.lastRunFailures) : null,
          };
        });

        const response: IngestionStatusResponse = {
          checkedAt,
          db: { reachable: true },
          pollsters,
          totals24h: totals.rows[0],
          recentRuns: recentRuns.rows,
          failuresLast24h: failCount.rows[0].n,
          recentFailures: recentFailures.rows,
          totalPollsStored: pollCount.rows[0].n,
        };
        return sendJson(req, res, 200, response);
      } catch (err) {
        console.error(`[api] /api/ingestion-status query failed:`, err);
        const response: IngestionStatusResponse = {
          checkedAt, db: { reachable: false, error: "query failed — see server logs" },
          pollsters: [], totals24h: { fetched: 0, accepted: 0, duplicates: 0, rejected: 0 },
          recentRuns: [], failuresLast24h: 0, recentFailures: [], totalPollsStored: 0,
        };
        return sendJson(req, res, 200, response);
      }
    }

    if (method === "POST" && url.pathname === "/api/ingest") {
      if (!INGEST_SECRET) return sendJson(req, res, 503, { error: "INGEST_SECRET is not configured on this server" });
      const authHeader = req.headers.authorization ?? "";
      if (authHeader !== `Bearer ${INGEST_SECRET}`) return sendJson(req, res, 401, { error: "unauthorized" });

      const now = Date.now();
      if (now - lastIngestAt < MIN_INGEST_INTERVAL_MS) {
        return sendJson(req, res, 429, { error: "rate limited", retryAfterMs: MIN_INGEST_INTERVAL_MS - (now - lastIngestAt) });
      }
      lastIngestAt = now;

      const summary = await runIngestionPass();
      return sendJson(req, res, 200, summary);
    }

    sendJson(req, res, 404, { error: "not found" });
  } catch (err) {
    // Full detail server-side; a generic message to the client so internal errors (which
    // could, in principle, echo back query fragments or stack traces) never leak details.
    console.error(`[api] error handling ${method} ${url.pathname}:`, err);
    sendJson(req, res, 500, { error: "internal error" });
  }
});

// Request/header timeouts: without these, a slow or hung client connection can tie up a
// server socket indefinitely.
server.headersTimeout = 15_000;
server.requestTimeout = 30_000;

server.listen(PORT, () => console.log(`[api] listening on http://localhost:${PORT}`));

process.on("SIGTERM", () => { console.log("[api] SIGTERM received, shutting down."); server.close(() => process.exit(0)); });
