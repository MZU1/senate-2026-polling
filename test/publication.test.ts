import { isPublishableRecord, publishedPollSql } from "../api/publication";

const checks: Array<[string, boolean]> = [
  ["approved CC BY records are publishable", isPublishableRecord("approved", "CC-BY-4.0")],
  ["approved public-domain records are publishable", isPublishableRecord("approved", "public-domain")],
  ["approved permission-cleared records are publishable", isPublishableRecord("approved", "permission")],
  ["pending records stay private", !isPublishableRecord("pending", "CC-BY-4.0")],
  ["rejected records stay private", !isPublishableRecord("rejected", "CC-BY-4.0")],
  ["legacy unreviewed records stay private", !isPublishableRecord("legacy_unreviewed", "CC-BY-4.0")],
  ["unknown licence stays private", !isPublishableRecord("approved", "unknown")],
  ["restricted licence stays private", !isPublishableRecord("approved", "restricted")],
  ["share-alike licence stays out of the public averaging layer", !isPublishableRecord("approved", "CC-BY-SA-4.0")],
  ["SQL policy requires explicit approval and an allowed licence", publishedPollSql() === "p.review_status = 'approved' AND p.source_license IN ('CC-BY-4.0','public-domain','permission')"],
];
let failed = false;
for (const [label, ok] of checks) {
  console.log(ok ? "PASS" : "FAIL", "-", label);
  if (!ok) failed = true;
}
if (failed) process.exit(1);
