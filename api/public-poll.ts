import type { Poll } from "../types/poll";

/** Deliberately narrow public view. Internal provider IDs, parser details, raw excerpts,
 * and payload hashes remain private; only attribution and methodology fields are exposed. */
export interface PublicPollRecord {
  pollId: string;
  pollsterId: string;
  sponsor: string | null;
  recordSourceUrl: string;
  originalSourceUrl: string;
  race: Poll["race"];
  fieldStart: string | null;
  fieldEnd: string | null;
  publishedAt: string | null;
  sampleSize: number | null;
  population: Poll["population"];
  marginOfError: number | null;
  candidates: Poll["candidates"];
  methodologyNote: string | null;
  methodologyDisclosure: {
    sampleMethod: NonNullable<Poll["methodologyDisclosure"]>["sampleMethod"] | null;
    sampleFrame: string | null;
    humanResponseCount: number | null;
    aiUsed: boolean | null;
    aiTasks: string[] | null;
    aiOversight: string | null;
    weightingNote: string | null;
    dataQualityNote: string | null;
    limitationsNote: string | null;
  };
  provenance: {
    license: NonNullable<Poll["provenance"]>["license"];
    rightsEvidencePublicUrl: string | null;
    rightsScope: NonNullable<Poll["provenance"]>["rightsScope"];
    sourceGrade: NonNullable<Poll["provenance"]>["sourceGrade"];
    sourceType: NonNullable<Poll["provenance"]>["sourceType"];
    retrievedAt: string;
    reviewStatus: NonNullable<Poll["provenance"]>["reviewStatus"];
    supersedesPollId: string | null;
  };
}

export function toPublicPollRecord(poll: Poll): PublicPollRecord {
  const disclosure = poll.methodologyDisclosure;
  const provenance = poll.provenance;
  return {
    pollId: poll.pollId,
    pollsterId: poll.pollsterId,
    sponsor: poll.sponsor ?? null,
    recordSourceUrl: poll.sourceUrl,
    originalSourceUrl: provenance?.originalSourceUrl ?? poll.sourceUrl,
    race: poll.race,
    fieldStart: poll.fieldStart,
    fieldEnd: poll.fieldEnd,
    publishedAt: poll.publishedAt,
    sampleSize: poll.sampleSize,
    population: poll.population,
    marginOfError: poll.marginOfError,
    candidates: poll.candidates.map(candidate => ({ ...candidate })),
    methodologyNote: poll.methodologyNote ?? null,
    methodologyDisclosure: {
      sampleMethod: disclosure?.sampleMethod ?? null,
      sampleFrame: disclosure?.sampleFrame ?? null,
      humanResponseCount: disclosure?.humanResponseCount ?? null,
      aiUsed: disclosure?.aiUsed ?? null,
      aiTasks: disclosure?.aiTasks ? [...disclosure.aiTasks] : null,
      aiOversight: disclosure?.aiOversight ?? null,
      weightingNote: disclosure?.weightingNote ?? null,
      dataQualityNote: disclosure?.dataQualityNote ?? null,
      limitationsNote: disclosure?.limitationsNote ?? null,
    },
    provenance: {
      license: provenance?.license ?? "unknown",
      rightsEvidencePublicUrl: provenance?.rightsEvidencePublicUrl ?? null,
      rightsScope: provenance?.rightsScope ?? [],
      sourceGrade: provenance?.sourceGrade ?? "unknown",
      sourceType: provenance?.sourceType ?? "direct_pollster_release",
      retrievedAt: provenance?.retrievedAt ?? poll.ingestedAt,
      reviewStatus: provenance?.reviewStatus ?? "legacy_unreviewed",
      supersedesPollId: provenance?.supersedesPollId ?? null,
    },
  };
}
