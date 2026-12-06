import type { Poll } from "../types/poll";
import { corsHeadersForOrigin, validateGrokBriefRequest } from "./grok-request";
export interface GrokRouteResponse { status: number; headers: Record<string, string>; body: unknown; }
export interface GrokRouteDependencies {
  body: unknown; apiKeyConfigured: boolean; clientKey: string; origin?: string;
  allowedOrigins: readonly string[]; checkRateLimit: (key: string) => number | null;
  getPublishedPolls: (raceId: string, geographicId: string | null, allGeographies: boolean) => Promise<Poll[]>;
  generate: (input: { question: string; raceId: string; polls: Poll[] }) => Promise<unknown>;
  persistClaims?: (input: { raceId: string; polls: Poll[]; result: unknown }) => Promise<{ analysisId: string; queuedClaimCount: number }>;
}
export async function handleGrokBriefRoute(deps: GrokRouteDependencies): Promise<GrokRouteResponse> {
  const headers = { "Content-Type": "application/json", ...corsHeadersForOrigin(deps.origin, deps.allowedOrigins) };
  const respond = (status: number, body: unknown): GrokRouteResponse => ({ status, headers, body });
  if (!deps.apiKeyConfigured) return respond(503, { error: "Grok analysis is not configured" });
  const validation = validateGrokBriefRequest(deps.body);
  if (!validation.ok) return respond(400, { error: validation.error });
  const { question, raceId, geographicId } = validation.value;
  const retryAfterMs = deps.checkRateLimit(deps.clientKey);
  if (retryAfterMs !== null) return respond(429, { error: "Grok analysis rate limit reached", retryAfterMs });
  try {
    const polls = await deps.getPublishedPolls(raceId, geographicId, geographicId === null);
    const generated = await deps.generate({ question, raceId, polls });
    if (deps.persistClaims) {
      const humanReview = await deps.persistClaims({ raceId, polls, result: generated });
      if (generated && typeof generated === "object" && !Array.isArray(generated)) {
        return respond(200, { ...(generated as Record<string, unknown>), humanReview });
      }
    }
    return respond(200, generated);
  } catch (err) {
    const code = err instanceof Error ? err.message : "";
    if (code === "question_must_be_8_to_600_characters" || code === "invalid_race_id") return respond(400, { error: code });
    if (code === "no_approved_model_eligible_polls_for_race") return respond(422, { error: "No approved, licence-cleared polls are available for this race yet." });
    if (code === "grok_api_not_configured") return respond(503, { error: "Grok analysis is not configured" });
    if (code === "grok_rate_limited") return respond(429, { error: "Grok provider rate limit reached" });
    if (code === "grok_request_timeout") return respond(504, { error: "Grok analysis timed out" });
    if (code === "claim_review_persistence_failed") return respond(503, { error: "Grok analysis review ledger is unavailable; the briefing was not returned." });
    return respond(502, { error: "Grok analysis provider error" });
  }
}
