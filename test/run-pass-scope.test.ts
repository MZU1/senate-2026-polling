import { mapIngestionRaceRows } from "../ingestion/run-pass";

function main() {
  const races = mapIngestionRaceRows([
    { race_id: "senate_2026", geographic_id: "IA" },
    { race_id: "president_2028", geographic_id: "US" },
    { race_id: "senate_2028", geographic_id: "NC" },
    { race_id: "house_2028", geographic_id: "NC-01" },
    { race_id: "president_2028", geographic_id: null },
  ]);

  const expected = [
    { raceId: "senate_2026", geographicId: "IA" },
    { raceId: "president_2028", geographicId: "US" },
    { raceId: "senate_2028", geographicId: "NC" },
    { raceId: "house_2028", geographicId: "NC-01" },
    { raceId: "president_2028", geographicId: null },
  ];
  if (JSON.stringify(races) !== JSON.stringify(expected)) {
    throw new Error(`Race rows were lost or changed: ${JSON.stringify(races)}`);
  }
  console.log("PASS - ingestion race mapping preserves every cycle, geography, and national null key");
}

main();
