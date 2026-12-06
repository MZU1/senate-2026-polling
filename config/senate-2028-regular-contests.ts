/**
 * Provisional expected regular U.S. Senate contests for the 2028 cycle.
 *
 * The official Senate Class III roster identifies 34 seats with terms expiring
 * January 3, 2029. State authorities must still confirm each 2028 contest and
 * its calendar. This list contains no candidate or party forecasts.
 */
import { getStateElectionAuthority } from "./state-election-authorities";

export interface Senate2028ExpectedRegularContest {
  state: string;
  stateAbbreviation: string;
  senateClass: 3;
  contestType: "expected_regular";
  termExpiration: "2029-01-03";
  expectedGeneralElectionDate: "2028-11-07";
  senateClassSourceUrl: string;
  stateAuthorityUrl: string;
  status: "expected_state_confirmation_pending";
  publishable: false;
  notes: string;
}

const EXPECTED_CLASS_III_SEATS = [
  {
    "state": "Colorado",
    "abbreviation": "CO",
    "stateAuthorityUrl": "https://www.sos.state.co.us/pubs/elections/main.html"
  },
  {
    "state": "Connecticut",
    "abbreviation": "CT",
    "stateAuthorityUrl": "https://portal.ct.gov/en/SOTS/Common-Elements/V5-Template---Redesign/Elections--Voting--Home-Page"
  },
  {
    "state": "Nevada",
    "abbreviation": "NV",
    "stateAuthorityUrl": "https://www.nvsos.gov/sos/elections"
  },
  {
    "state": "Illinois",
    "abbreviation": "IL",
    "stateAuthorityUrl": "https://www.elections.il.gov/"
  },
  {
    "state": "Pennsylvania",
    "abbreviation": "PA",
    "stateAuthorityUrl": "https://www.dos.pa.gov/VotingElections/Pages/default.aspx"
  },
  {
    "state": "New Hampshire",
    "abbreviation": "NH",
    "stateAuthorityUrl": "https://sos.nh.gov/"
  },
  {
    "state": "Arizona",
    "abbreviation": "AZ",
    "stateAuthorityUrl": "https://azsos.gov/elections"
  },
  {
    "state": "Washington",
    "abbreviation": "WA",
    "stateAuthorityUrl": "https://www.sos.wa.gov/elections/"
  },
  {
    "state": "California",
    "abbreviation": "CA",
    "stateAuthorityUrl": "https://www.sos.ca.gov/elections"
  },
  {
    "state": "Hawaii",
    "abbreviation": "HI",
    "stateAuthorityUrl": "https://elections.hawaii.gov/"
  },
  {
    "state": "New York",
    "abbreviation": "NY",
    "stateAuthorityUrl": "https://www.elections.ny.gov/"
  },
  {
    "state": "Maryland",
    "abbreviation": "MD",
    "stateAuthorityUrl": "https://www.elections.maryland.gov/"
  },
  {
    "state": "Georgia",
    "abbreviation": "GA",
    "stateAuthorityUrl": "https://sos.ga.gov/index.php/elections"
  },
  {
    "state": "Vermont",
    "abbreviation": "VT",
    "stateAuthorityUrl": "https://sos.vermont.gov/elections/"
  },
  {
    "state": "Oregon",
    "abbreviation": "OR",
    "stateAuthorityUrl": "https://sos.oregon.gov/voting-elections/Pages/default.aspx"
  },
  {
    "state": "Arkansas",
    "abbreviation": "AR",
    "stateAuthorityUrl": "https://www.sos.arkansas.gov/elections"
  },
  {
    "state": "Alabama",
    "abbreviation": "AL",
    "stateAuthorityUrl": "https://www.sos.alabama.gov/alabama-votes"
  },
  {
    "state": "North Carolina",
    "abbreviation": "NC",
    "stateAuthorityUrl": "https://www.ncsbe.gov/"
  },
  {
    "state": "Idaho",
    "abbreviation": "ID",
    "stateAuthorityUrl": "https://sos.idaho.gov/elections-division/"
  },
  {
    "state": "Iowa",
    "abbreviation": "IA",
    "stateAuthorityUrl": "https://sos.iowa.gov/"
  },
  {
    "state": "North Dakota",
    "abbreviation": "ND",
    "stateAuthorityUrl": "https://sos.nd.gov/elections"
  },
  {
    "state": "Ohio",
    "abbreviation": "OH",
    "stateAuthorityUrl": "https://www.sos.state.oh.us/elections/"
  },
  {
    "state": "Wisconsin",
    "abbreviation": "WI",
    "stateAuthorityUrl": "https://elections.wi.gov/"
  },
  {
    "state": "Louisiana",
    "abbreviation": "LA",
    "stateAuthorityUrl": "https://www.sos.la.gov/ElectionsAndVoting/Pages/default.aspx"
  },
  {
    "state": "Oklahoma",
    "abbreviation": "OK",
    "stateAuthorityUrl": "https://oklahoma.gov/elections.html"
  },
  {
    "state": "Utah",
    "abbreviation": "UT",
    "stateAuthorityUrl": "https://vote.utah.gov/"
  },
  {
    "state": "Florida",
    "abbreviation": "FL",
    "stateAuthorityUrl": "https://dos.myflorida.com/elections/"
  },
  {
    "state": "Kansas",
    "abbreviation": "KS",
    "stateAuthorityUrl": "https://www.sos.ks.gov/"
  },
  {
    "state": "Alaska",
    "abbreviation": "AK",
    "stateAuthorityUrl": "https://www.elections.alaska.gov/"
  },
  {
    "state": "Kentucky",
    "abbreviation": "KY",
    "stateAuthorityUrl": "https://www.sos.ky.gov/Pages/default.aspx"
  },
  {
    "state": "Missouri",
    "abbreviation": "MO",
    "stateAuthorityUrl": "https://www.sos.mo.gov/elections/"
  },
  {
    "state": "South Carolina",
    "abbreviation": "SC",
    "stateAuthorityUrl": "https://www.scvotes.gov/"
  },
  {
    "state": "South Dakota",
    "abbreviation": "SD",
    "stateAuthorityUrl": "https://sdsos.gov/elections-voting/default.aspx"
  },
  {
    "state": "Indiana",
    "abbreviation": "IN",
    "stateAuthorityUrl": "https://www.in.gov/sos/elections/"
  }
];

export const SENATE_2028_EXPECTED_REGULAR_CONTESTS: Senate2028ExpectedRegularContest[] =
  EXPECTED_CLASS_III_SEATS.map(seat => ({
    state: seat.state,
    stateAbbreviation: seat.abbreviation,
    senateClass: 3,
    contestType: "expected_regular",
    termExpiration: "2029-01-03",
    expectedGeneralElectionDate: "2028-11-07",
    senateClassSourceUrl: "https://www.senate.gov/senators/Class_III.htm",
    stateAuthorityUrl: getStateElectionAuthority(seat.abbreviation)?.url ?? seat.stateAuthorityUrl,
    status: "expected_state_confirmation_pending",
    publishable: false,
    notes: "Expected regular Class III seat based on the official Senate roster. State confirmation, primary date, filing deadline, candidate roster and ballot certification remain pending. Special elections are tracked separately.",
  }));

export function getExpectedSenateContest(stateAbbreviation: string): Senate2028ExpectedRegularContest | undefined {
  return SENATE_2028_EXPECTED_REGULAR_CONTESTS.find(
    contest => contest.stateAbbreviation.toUpperCase() === stateAbbreviation.toUpperCase(),
  );
}
