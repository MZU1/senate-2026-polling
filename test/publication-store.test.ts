import type { Pool } from "pg";
import { PostgresPollStore } from "../db/postgres-store";

const calls: Array<{ sql: string; params: unknown[] }> = [];
const fakePool = {
  query: async (sql: string, params: unknown[] = []) => {
    calls.push({ sql, params });
    return { rows: [] };
  },
} as unknown as Pool;

async function main() {
  const store = new PostgresPollStore(fakePool);
  await store.getPublishedPollsForRace("president_2028", null);
  const published = calls[0];
  await store.getPublishedPollsForRace("senate_2028", null, true);
  const allGeographies = calls[1];
  await store.getModelEligiblePollsForRace("senate_2028", null, true);
  const modelEligible = calls[2];
  const checks: Array<[string, boolean]> = [
    ["public query filters to explicitly approved records", published.sql.includes("p.review_status = 'approved'")],
    ["public query filters to reuse-cleared licences", published.sql.includes("p.source_license IN ('CC-BY-4.0','public-domain','permission')")],
    ["public query requires HTTPS rights evidence", published.sql.includes("p.rights_evidence_url IS NOT NULL") && published.sql.includes("p.rights_evidence_url ~ '^https://'")],
    ["public query requires internal-storage and public-display scopes", published.sql.includes("p.rights_scope @> ARRAY['internal_storage','public_display']::text[]")],
    ["public query requires grant timestamp for permission records", published.sql.includes("p.permission_granted_at IS NOT NULL")],
    ["public query excludes share-alike and unknown licences by allowlist", !published.sql.includes("CC-BY-SA-4.0") && !published.sql.includes("'unknown'")],
    ["race and national geography remain parameterized", published.sql.includes("p.race_id = $1") && published.sql.includes("p.geographic_id IS NOT DISTINCT FROM $2") && published.params[0] === "president_2028" && published.params[1] === null],
    ["public query joins the race registry to preserve election chamber", published.sql.includes("LEFT JOIN races r") && published.sql.includes("r.chamber")],
    ["all-geography query keeps the race filter and uses a parameterized opt-in", allGeographies.sql.includes("p.race_id = $1") && allGeographies.sql.includes("$3::boolean OR p.geographic_id IS NOT DISTINCT FROM $2") && allGeographies.params[0] === "senate_2028" && allGeographies.params[2] === true],
    ["model evidence query requires model-input rights without requiring public-display rights", modelEligible.sql.includes("rights_scope @> ARRAY['internal_storage','model_input']::text[]") && !modelEligible.sql.includes("rights_scope @> ARRAY['internal_storage','public_display']::text[]")],
  ];
  let failed = false;
  for (const [label, ok] of checks) {
    console.log(ok ? "PASS" : "FAIL", "-", label);
    if (!ok) failed = true;
  }
  if (failed) process.exit(1);
}
main().catch(error => { console.error(error); process.exit(1); });
