export interface GrokBriefRequest {
  question: string;
  raceId: string;
  geographicId: string | null;
}

export type GrokBriefValidation =
  | { ok: true; value: GrokBriefRequest }
  | { ok: false; error: string };

const VALID_GEOGRAPHIC_ID = /^(?:US|[A-Z]{2}(?:-[0-9]{1,2})?)$/i;

export function validateGrokBriefRequest(body: unknown): GrokBriefValidation {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, error: "question and raceId are required" };
  }
  const value = body as Record<string, unknown>;
  if (typeof value.question !== "string" || typeof value.raceId !== "string") {
    return { ok: false, error: "question and raceId are required" };
  }
  const geographicId = value.geographicId == null ? null : value.geographicId;
  if (geographicId !== null && (typeof geographicId !== "string" || !VALID_GEOGRAPHIC_ID.test(geographicId))) {
    return { ok: false, error: "invalid geographicId" };
  }
  if (!/^[a-z0-9_-]{3,80}$/i.test(value.raceId)) {
    return { ok: false, error: "invalid_race_id" };
  }
  if (value.question.trim().length < 8 || value.question.length > 600) {
    return { ok: false, error: "question_must_be_8_to_600_characters" };
  }
  return { ok: true, value: { question: value.question, raceId: value.raceId, geographicId } };
}

export function corsHeadersForOrigin(origin: string | undefined, allowedOrigins: readonly string[]): Record<string, string> {
  if (origin && allowedOrigins.includes(origin)) {
    return {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Credentials": "true",
      "Vary": "Origin",
    };
  }
  return {};
}
