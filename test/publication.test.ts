import { isPublishableRecord, modelEligiblePollSql, publishedPollSql } from "../api/publication";

const evidence = "https://pollster.example/terms";
const publicScope = ["internal_storage", "public_display", "model_input"];
const modelScope = ["internal_storage", "model_input"];
const checks: Array<[string, boolean]> = [
  ["approved CC BY record with evidence and display scope is publishable", isPublishableRecord("approved", "CC-BY-4.0", evidence, publicScope)],
  ["approved public-domain record with evidence and display scope is publishable", isPublishableRecord("approved", "public-domain", evidence, publicScope)],
  ["permission record requires evidence, grant date and display scope", isPublishableRecord("approved", "permission", evidence, publicScope, "2026-12-01T10:00:00Z")],
  ["approved record without rights evidence stays private", !isPublishableRecord("approved", "CC-BY-4.0", null, publicScope)],
  ["approved record without internal-storage scope stays private", !isPublishableRecord("approved", "CC-BY-4.0", evidence, ["public_display"])],
  ["approved record without public-display scope stays private", !isPublishableRecord("approved", "CC-BY-4.0", evidence, modelScope)],
  ["permission record without grant date stays private", !isPublishableRecord("approved", "permission", evidence, publicScope)],
  ["non-HTTPS rights evidence stays private", !isPublishableRecord("approved", "CC-BY-4.0", "http://pollster.example/terms", publicScope)],
  ["pending records stay private", !isPublishableRecord("pending", "CC-BY-4.0", evidence, publicScope)],
  ["rejected records stay private", !isPublishableRecord("rejected", "CC-BY-4.0", evidence, publicScope)],
  ["legacy unreviewed records stay private", !isPublishableRecord("legacy_unreviewed", "CC-BY-4.0", evidence, publicScope)],
  ["unknown licence stays private", !isPublishableRecord("approved", "unknown", evidence, publicScope)],
  ["restricted licence stays private", !isPublishableRecord("approved", "restricted", evidence, publicScope)],
  ["share-alike licence stays out of the public averaging layer", !isPublishableRecord("approved", "CC-BY-SA-4.0", evidence, publicScope)],
  ["public SQL gate checks HTTPS rights evidence and both storage/display scopes", publishedPollSql().includes("rights_evidence_url IS NOT NULL") && publishedPollSql().includes("rights_scope @> ARRAY['internal_storage','public_display']::text[]")],
  ["model SQL gate checks HTTPS rights evidence and model-input scope", modelEligiblePollSql().includes("rights_scope @> ARRAY['internal_storage','model_input']::text[]")],
  ["permission SQL gate requires grant timestamp", publishedPollSql().includes("permission_granted_at IS NOT NULL")],
];
let failed = false;
for (const [label, ok] of checks) {
  console.log(ok ? "PASS" : "FAIL", "-", label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
