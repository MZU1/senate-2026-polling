/**
 * Election catalogue: one entry per office/year, not one entry per state or district.
 * Geographic race rows are loaded separately from an authoritative election roster.
 *
 * Keep this catalogue free of candidate names, polling figures and race ratings: those
 * must come from sourced election/poll data, never from setup defaults.
 */
export type ElectionOffice = "president" | "senate" | "house";
export type ElectionGeography = "state" | "congressional_district";

export interface ElectionDefinition {
  id: string;
  year: number;
  office: ElectionOffice;
  label: string;
  electionDay: string;
  geography: ElectionGeography;
  /** National-level records use the explicit "US" key, never a nullable geography. */
  nationalGeographyId: "US";
  status: "setup" | "active" | "archived";
}

export const ELECTIONS_2028: ElectionDefinition[] = [
  {
    id: "president_2028",
    year: 2028,
    office: "president",
    label: "President",
    electionDay: "2028-11-07",
    geography: "state",
    nationalGeographyId: "US",
    status: "setup",
  },
  {
    id: "senate_2028",
    year: 2028,
    office: "senate",
    label: "U.S. Senate",
    electionDay: "2028-11-07",
    geography: "state",
    nationalGeographyId: "US",
    status: "setup",
  },
  {
    id: "house_2028",
    year: 2028,
    office: "house",
    label: "U.S. House",
    electionDay: "2028-11-07",
    geography: "congressional_district",
    nationalGeographyId: "US",
    status: "setup",
  },
];

export const HISTORICAL_ELECTION_IDS = ["senate_2026"] as const;

export function getElection(id: string): ElectionDefinition | undefined {
  return ELECTIONS_2028.find(election => election.id === id);
}
