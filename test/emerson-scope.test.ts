import assert from "node:assert/strict";
import { emersonAdapter } from "../adapters/emerson";

async function main() {
  // The only implemented Emerson URLs are historical 2026 Senate releases.
  // These calls must short-circuit before any network request for 2028 races.
  for (const raceId of ["president_2028", "senate_2028", "house_2028"]) {
    const records = await emersonAdapter.fetchLatestPolls({ raceId, geographicId: "IA" });
    assert.deepEqual(records, [], `Emerson must not supply 2026 records to ${raceId}`);
  }
  assert.deepEqual(
    await emersonAdapter.fetchLatestPolls({ raceId: "senate_2026", geographicId: null }),
    [],
    "national geography is not supported by this state-level adapter"
  );
  console.log("PASS - legacy Emerson adapter refuses unsupported 2028 and national races");
}

main().catch(error => { console.error(error); process.exit(1); });
