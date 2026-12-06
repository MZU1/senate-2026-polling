import type { RawPollRecord, IngestionFailure } from "../types/poll";
import { isApproved, isOfficialDomain } from "../config/pollsters";
import { hasRightsEvidence, isHttpsEvidenceUrl } from "../api/publication";

export interface ValidationResult {
  ok: boolean;
  failure?: IngestionFailure;
}

/** Known race registry check. In production this reads the live race list (races.ts / the
 *  same data the map renders from) — kept as an injected function so this module has no
 *  dependency on the Senate-2026-specific race data, per "provider independence." */
export type RaceExistsFn = (raceId: string, geographicId: string | null) => boolean;

export function validatePoll(raw: RawPollRecord, raceExists: RaceExistsFn): ValidationResult {
  const fail = (reason: string, detail?: string): ValidationResult => ({
    ok: false,
    failure: { pollsterId: raw.pollsterId, sourceUrl: raw.sourceUrl, reason, detail, occurredAt: new Date().toISOString() },
  });

  if (!raw.pollsterId) return fail("missing_pollster_id");
  if (!isApproved(raw.pollsterId)) return fail("pollster_not_whitelisted", raw.pollsterId);

  if (!raw.sourceUrl) return fail("missing_source_url");
  if (!isOfficialDomain(raw.pollsterId, raw.sourceUrl)) {
    return fail("source_not_official_domain", raw.sourceUrl);
  }

  // Third-party rows must carry both provider lineage and the underlying pollster's
  // primary-source URL. Unknown/restricted reuse rights are a hard stop, not a warning.
  if (raw.provenance) {
    const p = raw.provenance;
    if (!p.providerId || !p.providerSourceUrl || !p.originalSourceUrl || !p.retrievedAt) {
      return fail("incomplete_provenance", "providerId, providerSourceUrl, originalSourceUrl and retrievedAt are required");
    }
    let providerUrl: URL;
    try { providerUrl = new URL(p.providerSourceUrl); } catch { return fail("invalid_provider_source_url", p.providerSourceUrl); }
    if (providerUrl.protocol !== "https:" && providerUrl.protocol !== "http:") {
      return fail("invalid_provider_source_url", p.providerSourceUrl);
    }
    if (!isOfficialDomain(raw.pollsterId, p.originalSourceUrl)) {
      return fail("original_source_not_official_domain", p.originalSourceUrl);
    }
    if (p.license === "unknown" || p.license === "restricted") {
      return fail("source_license_not_cleared", p.license);
    }
    if (!isHttpsEvidenceUrl(p.rightsEvidenceUrl) || !hasRightsEvidence(p.license, p.rightsEvidenceUrl, p.rightsScope, p.permissionGrantedAt)) {
      return fail("rights_evidence_incomplete", "Allowed licence requires an HTTPS rights-evidence URL and explicit internal_storage scope; permission records also require permissionGrantedAt");
    }
    if (p.rightsEvidencePublicUrl != null && !isHttpsEvidenceUrl(p.rightsEvidencePublicUrl)) {
      return fail("invalid_public_rights_evidence_url", "Public rights evidence URL must use HTTPS");
    }
    if (p.sourceGrade === "unknown") {
      return fail("source_grade_missing");
    }
    if (p.sourceType === "aggregator_record" && (!p.providerRecordId || p.providerId === raw.pollsterId)) {
      return fail("aggregator_provenance_incomplete", "aggregator rows need a distinct providerId and providerRecordId");
    }
    if (p.sourceType === "wikipedia_derived" && p.license !== "CC-BY-SA-4.0") {
      return fail("wikipedia_license_mismatch", "Wikipedia-derived rows must retain CC-BY-SA-4.0 lineage");
    }
    // Share-alike rows are retained as a future separate data layer, never mixed into
    // the current general-purpose polling averages or exports.
    if (p.license === "CC-BY-SA-4.0") {
      return fail("share_alike_quarantined", "CC BY-SA records require a separately licensed storage and publication layer");
    }
    if (p.sourceType === "aggregator_record" && p.sourceGrade === "C") {
      return fail("source_grade_not_approved", "Only Grade A/B aggregator records are eligible for review");
    }
    if (p.sourceType === "aggregator_record" && p.reviewStatus !== "approved") {
      return fail("aggregator_record_not_human_approved", "Aggregator records must be explicitly reviewed before ingestion");
    }
  }

  if (raw.methodologyDisclosure?.sampleMethod === "ai_generated") {
    return fail("synthetic_data_is_not_a_poll", "AI-generated or synthetic responses are not human poll participants and cannot be published as a poll");
  }
  if (raw.methodologyDisclosure?.sampleMethod === "mixed" && raw.methodologyDisclosure.aiUsed !== true) {
    return fail("mixed_sample_ai_disclosure_missing", "A mixed human/AI sample must explicitly disclose AI use");
  }
  if (!raw.race?.raceId) return fail("missing_race_id");
  if (!raceExists(raw.race.raceId, raw.race.geographicId)) {
    return fail("unknown_race", `${raw.race.raceId} / ${raw.race.geographicId ?? "national"}`);
  }

  if (!Array.isArray(raw.candidates) || raw.candidates.length < 2) {
    return fail("insufficient_candidates", `found ${raw.candidates?.length ?? 0}`);
  }
  for (const c of raw.candidates) {
    if (!c.name || typeof c.share !== "number" || Number.isNaN(c.share)) {
      return fail("malformed_candidate", JSON.stringify(c));
    }
    if (c.share < 0 || c.share > 100) return fail("candidate_share_out_of_range", `${c.name}: ${c.share}`);
  }

  // Shares (+ undecided/other, when present) shouldn't wildly exceed 100 — a generous band
  // tolerates rounding across many outlets, but catches genuinely malformed extractions.
  const total = raw.candidates.reduce((s, c) => s + c.share, 0) + (raw.undecidedShare ?? 0) + (raw.otherShare ?? 0);
  if (total < 80 || total > 115) return fail("shares_dont_sum_reasonably", `total=${total}`);

  if (raw.sampleSize != null && (raw.sampleSize < 50 || raw.sampleSize > 100000)) {
    return fail("implausible_sample_size", String(raw.sampleSize));
  }

  return { ok: true };
}
