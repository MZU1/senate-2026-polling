export interface ReviewDecisionInput { status: "approved" | "rejected"; reason: string; }
export type ReviewDecisionParseResult = { ok: true; decision: ReviewDecisionInput } | { ok: false; error: string };

/** Parse and normalize the untrusted payload before a database connection is opened. */
export function parseReviewDecisionInput(value: unknown): ReviewDecisionParseResult {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "status must be approved or rejected and reason must be text" };
  }
  const candidate = value as Record<string, unknown>;
  if ((candidate.status !== "approved" && candidate.status !== "rejected") || typeof candidate.reason !== "string") {
    return { ok: false, error: "status must be approved or rejected and reason must be text" };
  }
  const reason = candidate.reason.trim();
  if (reason.length < 12 || reason.length > 1000) {
    return { ok: false, error: "A review reason between 12 and 1000 characters is required" };
  }
  return { ok: true, decision: { status: candidate.status, reason } };
}
