import type { ElectionOffice } from "../../config/elections";
import type { PublicPoll } from "./public-poll";

const syntheticPoll = (
  pollId: string,
  geographicId: string | null,
  pollsterName: string,
  fieldStart: string,
  fieldEnd: string,
  sampleSize: number,
  candidates: Array<{ name: string; party: string; share: number }>
): PublicPoll => ({
  pollId,
  race: { geographicId },
  methodologyDisclosure: {
    sampleMethod: "fictional synthetic test panel",
    sampleFrame: "fictional test universe — no real respondents",
    humanResponseCount: sampleSize,
    aiUsed: false,
    aiTasks: [],
    aiOversight: "not applicable — synthetic fixture",
    weightingNote: "No statistical inference; values are invented for interface testing",
    dataQualityNote: "Synthetic fixture only; not collected from voters",
    limitationsNote: "Not a real poll, survey, forecast or election result",
  },
  pollsterName,
  sponsor: null,
  recordSourceUrl: `https://records.example/synthetic/${pollId.toLowerCase()}`,
  originalSourceUrl: `https://polls.example/synthetic/${pollId.toLowerCase()}`,
  fieldStart,
  fieldEnd,
  sampleSize,
  population: "synthetic_fixture",
  candidates,
  methodologyNote: "FICTIONAL DEMO DATA — invented names and percentages; no respondents or real poll exist.",
  provenance: {
    license: "SYNTHETIC_TEST_ONLY",
    reviewStatus: "synthetic_fixture",
    rightsEvidencePublicUrl: null,
    rightsScope: [],
  },
});

export const SYNTHETIC_POLL_FIXTURES: Record<ElectionOffice, PublicPoll[]> = {
  president: [
    syntheticPoll("SYN-POLL-UI-PRES-001", null, "Civic Lantern Lab (fictional)", "2028-04-03", "2028-04-05", 1200, [
      { name: "Alex Morgan (fictional)", party: "D", share: 48 },
      { name: "Jordan Ellis (fictional)", party: "R", share: 46 },
    ]),
  ],
  senate: [
    syntheticPoll("SYN-POLL-UI-SEN-AZ-001", "AZ", "Northstar Survey Lab (fictional)", "2028-05-04", "2028-05-06", 850, [
      { name: "Taylor Brooks (fictional)", party: "D", share: 47 },
      { name: "Casey Rivera (fictional)", party: "R", share: 45 },
    ]),
    syntheticPoll("SYN-POLL-UI-SEN-NH-001", "NH", "Civic Lantern Lab (fictional)", "2028-05-08", "2028-05-10", 920, [
      { name: "Avery Bennett (fictional)", party: "D", share: 46 },
      { name: "Morgan Parker (fictional)", party: "R", share: 44 },
    ]),
  ],
  house: [
    syntheticPoll("SYN-POLL-UI-HOUSE-CA07-001", "CA-07", "Northstar Survey Lab (fictional)", "2028-06-02", "2028-06-04", 600, [
      { name: "Jamie Quinn (fictional)", party: "D", share: 49 },
      { name: "Riley Carter (fictional)", party: "R", share: 43 },
    ]),
  ],
};
