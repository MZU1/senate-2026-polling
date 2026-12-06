export interface GrokClaimReviewItem {
  claimIndex: number;
  claimText: string;
  citedPollIds: string[];
  eligibleCitedPollIds: string[];
  hasInvalidCitation: boolean;
}

export function extractGrokClaimReviewItems(
  answer: string,
  evidencePollIds: string[],
): GrokClaimReviewItem[] {
  const allowed = new Set(evidencePollIds);
  const items: GrokClaimReviewItem[] = [];
  for (const rawLine of answer.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || /^#{1,6}\s/.test(line) || /^sources:?\s*$/i.test(line) || /^[-*]\s*https?:\/\//i.test(line)) continue;
    const sentences = line.split(/(?<=[.!?])\s+(?=[A-Z0-9“"'])/);
    for (const rawSentence of sentences) {
      const claimText = rawSentence.replace(/^[-*]\s+/, "").trim();
      if (claimText.length < 36 || !/[A-Za-z]{3}/.test(claimText)) continue;
      const citedPollIds = [...new Set([...claimText.matchAll(/\[(poll_[A-Fa-f0-9]{8})\]/g)].map(match => match[1]))];
      const eligibleCitedPollIds = citedPollIds.filter(id => allowed.has(id));
      items.push({
        claimIndex: items.length,
        claimText: claimText.slice(0, 2000),
        citedPollIds,
        eligibleCitedPollIds,
        hasInvalidCitation: citedPollIds.some(id => !allowed.has(id)),
      });
    }
  }
  return items;
}

export interface GrokClaimReviewDecision {
  status: "approved" | "rejected";
  reason: string;
}

export function grokClaimReviewDecisionError(
  claim: { status: string; citedPollIds: string[]; eligibleCitedPollIds: string[] },
  decision: GrokClaimReviewDecision,
): string | null {
  if (claim.status !== "pending") return "Only pending claims can be reviewed";
  const reason = decision.reason.trim();
  if (reason.length < 12 || reason.length > 1000) return "A review reason between 12 and 1000 characters is required";
  if (decision.status === "approved") {
    if (claim.citedPollIds.length === 0) return "Claims without a poll citation cannot be approved";
    if (claim.eligibleCitedPollIds.length !== claim.citedPollIds.length) return "Every cited poll must belong to the approved evidence set";
  }
  return null;
}
