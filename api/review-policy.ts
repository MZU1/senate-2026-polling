import type { Poll } from "../types/poll";
import { hasRightsEvidence } from "./publication";

export interface ReviewDecision {
  status: "approved" | "rejected";
  reason: string;
}

export function reviewDecisionError(poll: Poll, decision: ReviewDecision): string | null {
  if (poll.provenance?.reviewStatus !== "pending") return "Only pending records can be reviewed";
  if (decision.reason.trim().length < 12 || decision.reason.trim().length > 1000) {
    return "A review reason between 12 and 1000 characters is required";
  }
  if (decision.status === "approved") {
    const provenance = poll.provenance;
    if (!provenance || !hasRightsEvidence(provenance.license, provenance.rightsEvidenceUrl, provenance.rightsScope, provenance.permissionGrantedAt) || !provenance.rightsScope?.includes("public_display")) {
      return "The record lacks documented rights evidence and explicit public-display permission";
    }
    if (poll.provenance?.sourceType === "aggregator_record") {
      if (!["A", "B"].includes(poll.provenance.sourceGrade) ||
          !poll.provenance.providerRecordId ||
          !poll.provenance.originalSourceUrl) {
        return "Aggregator records require Grade A/B and complete original-source lineage";
      }
    }
    if (poll.methodologyDisclosure?.sampleMethod === "ai_generated") {
      return "AI-generated synthetic responses cannot be approved as a human poll";
    }
  }
  return null;
}
