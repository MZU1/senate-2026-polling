import type { SourceLicense, ReviewStatus } from "../types/poll";

/** Only explicitly approved, reuse-cleared records may reach public poll endpoints. */
export function isPublishableRecord(reviewStatus: ReviewStatus | string, license: SourceLicense | string): boolean {
  return reviewStatus === "approved" &&
    (license === "CC-BY-4.0" || license === "public-domain" || license === "permission");
}

/** SQL equivalent; alias defaults to the polls table alias used by API queries. */
export function publishedPollSql(alias = "p"): string {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(alias)) throw new Error("Invalid SQL alias");
  return `${alias}.review_status = 'approved' AND ${alias}.source_license IN ('CC-BY-4.0','public-domain','permission')`;
}
