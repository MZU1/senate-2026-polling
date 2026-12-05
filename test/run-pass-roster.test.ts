import assert from "node:assert/strict";
import { mapIngestionRaceRows } from "../ingestion/run-pass";

const rows = [
  { race_id: "senate_2026", geographic_id: "IA" },
  { race_id: "president_2028", geographic_id: "US" },
  { race_id: "senate_2028", geographic_id: "NC" },
  { race_id: "house_2028", geographic_id: "CA-07" },
  { race_id: "president_2028", geographic_id: null },
];

assert.deepEqual(mapIngestionRaceRows(rows), [
  { raceId: "senate_2026", geographicId: "IA" },
  { raceId: "president_2028", geographicId: "US" },
  { raceId: "senate_2028", geographicId: "NC" },
  { raceId: "house_2028", geographicId: "CA-07" },
  { raceId: "president_2028", geographicId: null },
]);

console.log("PASS - ingestion runner preserves every configured election and geography");
