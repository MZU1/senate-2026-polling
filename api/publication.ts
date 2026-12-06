import type { RightsScope, SourceLicense, ReviewStatus } from "../types/poll";

const ALLOWED_LICENSES = new Set<SourceLicense>(["CC-BY-4.0", "public-domain", "permission"]);
const VALID_RIGHTS_SCOPES = new Set<RightsScope>([
  "automated_retrieval", "internal_storage", "public_display", "model_input",
  "commercial_use", "crosstab_use", "questionnaire_use",
]);

export function isHttpsEvidenceUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try { return new URL(value).protocol === "https:"; } catch { return false; }
}

export function hasRightsEvidence(
  license: SourceLicense | string,
  rightsEvidenceUrl: unknown,
  rightsScope: unknown,
  permissionGrantedAt?: unknown,
): boolean {
  if (!ALLOWED_LICENSES.has(license as SourceLicense) || !isHttpsEvidenceUrl(rightsEvidenceUrl)) return false;
  if (!Array.isArray(rightsScope) || !rightsScope.every(scope => typeof scope === "string" && VALID_RIGHTS_SCOPES.has(scope as RightsScope))) return false;
  if (!rightsScope.includes("internal_storage")) return false;
  if (license === "permission" && (typeof permissionGrantedAt !== "string" || !Number.isFinite(Date.parse(permissionGrantedAt)))) return false;
  return true;
}

/** Only explicitly approved, rights-evidenced records may reach public poll endpoints. */
export function isPublishableRecord(
  reviewStatus: ReviewStatus | string,
  license: SourceLicense | string,
  rightsEvidenceUrl?: unknown,
  rightsScope?: unknown,
  permissionGrantedAt?: unknown,
): boolean {
  return reviewStatus === "approved" &&
    hasRightsEvidence(license, rightsEvidenceUrl, rightsScope, permissionGrantedAt) &&
    Array.isArray(rightsScope) && rightsScope.includes("public_display");
}

function safeAlias(alias: string): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error("Invalid SQL alias");
  return alias;
}

/** SQL gate for public display: human approval + licence evidence + explicit display scope. */
export function publishedPollSql(alias = "p"): string {
  const a = safeAlias(alias);
  return `${a}.review_status = 'approved' AND ${a}.source_license IN ('CC-BY-4.0','public-domain','permission') AND ${a}.rights_evidence_url IS NOT NULL AND ${a}.rights_evidence_url ~ '^https://' AND ${a}.rights_scope @> ARRAY['internal_storage','public_display']::text[] AND (${a}.source_license <> 'permission' OR ${a}.permission_granted_at IS NOT NULL)`;
}

/** SQL gate for model input: approval + explicit storage and model-input rights. */
export function modelEligiblePollSql(alias = "p"): string {
  const a = safeAlias(alias);
  return `${a}.review_status = 'approved' AND ${a}.source_license IN ('CC-BY-4.0','public-domain','permission') AND ${a}.rights_evidence_url IS NOT NULL AND ${a}.rights_evidence_url ~ '^https://' AND ${a}.rights_scope @> ARRAY['internal_storage','model_input']::text[] AND (${a}.source_license <> 'permission' OR ${a}.permission_granted_at IS NOT NULL)`;
}
