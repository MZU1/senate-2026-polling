import type { Pool } from "pg";
import type { PollStore } from "../ingestion/pipeline";
import type { Poll, RaceId, IngestionRunResult } from "../types/poll";
import { modelEligiblePollSql, publishedPollSql } from "../api/publication";

// ============================================================================
// The persistent replacement for ingestion/pipeline.ts's InMemoryPollStore. Implements the
// exact same PollStore interface — nothing in pipeline.ts, validation, or the adapters
// changes to use this. Written against db/schema.sql exactly as it already existed;
// this file did not require changing the schema.
// ============================================================================

export class PostgresPollStore implements PollStore {
  constructor(private pool: Pool) {}

  async getPollsForRace(raceId: RaceId, geographicId: string | null): Promise<Poll[]> {
    const { rows } = await this.pool.query(
      `SELECT p.*, 
              COALESCE(json_agg(json_build_object('name', c.candidate_name, 'party', c.party, 'share', c.share))
                       FILTER (WHERE c.candidate_name IS NOT NULL), '[]') AS candidates
       FROM polls p
       LEFT JOIN races r ON r.race_id = p.race_id AND r.geographic_id IS NOT DISTINCT FROM p.geographic_id
       LEFT JOIN poll_candidates c ON c.poll_id = p.poll_id
       WHERE p.race_id = $1 AND p.geographic_id IS NOT DISTINCT FROM $2
       GROUP BY p.poll_id, r.chamber`,
      [raceId, geographicId]
    );
    return rows.map(rowToPoll);
  }

  /** Public-facing query: pending, rejected, legacy, unknown-rights and share-alike rows are excluded. */
  async getPublishedPollsForRace(raceId: RaceId, geographicId: string | null, allGeographies = false): Promise<Poll[]> {
    const { rows } = await this.pool.query(
      `SELECT p.*,
              COALESCE(json_agg(json_build_object('name', c.candidate_name, 'party', c.party, 'share', c.share))
                       FILTER (WHERE c.candidate_name IS NOT NULL), '[]') AS candidates
       FROM polls p
       LEFT JOIN races r ON r.race_id = p.race_id AND r.geographic_id IS NOT DISTINCT FROM p.geographic_id
       LEFT JOIN poll_candidates c ON c.poll_id = p.poll_id
       WHERE p.race_id = $1
         AND ($3::boolean OR p.geographic_id IS NOT DISTINCT FROM $2)
         AND ${publishedPollSql("p")}
       GROUP BY p.poll_id, r.chamber
       ORDER BY p.field_end DESC NULLS LAST, p.published_at DESC NULLS LAST, p.poll_id`,
      [raceId, geographicId, allGeographies]
    );
    return rows.map(rowToPoll);
  }

  /** Model-facing query: approved records need explicit model_input rights, not public_display rights. */
  async getModelEligiblePollsForRace(raceId: RaceId, geographicId: string | null, allGeographies = false): Promise<Poll[]> {
    const { rows } = await this.pool.query(
      `SELECT p.*,
              COALESCE(json_agg(json_build_object('name', c.candidate_name, 'party', c.party, 'share', c.share))
                       FILTER (WHERE c.candidate_name IS NOT NULL), '[]') AS candidates
       FROM polls p
       LEFT JOIN races r ON r.race_id = p.race_id AND r.geographic_id IS NOT DISTINCT FROM p.geographic_id
       LEFT JOIN poll_candidates c ON c.poll_id = p.poll_id
       WHERE p.race_id = $1
         AND ($3::boolean OR p.geographic_id IS NOT DISTINCT FROM $2)
         AND ${modelEligiblePollSql("p")}
       GROUP BY p.poll_id, r.chamber
       ORDER BY p.field_end DESC NULLS LAST, p.published_at DESC NULLS LAST, p.poll_id`,
      [raceId, geographicId, allGeographies]
    );
    return rows.map(rowToPoll);
  }

  async savePoll(poll: Poll): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const provenance = poll.provenance ?? {
        providerId: poll.pollsterId,
        providerSourceUrl: poll.sourceUrl,
        originalSourceUrl: poll.sourceUrl,
        license: "unknown" as const,
        sourceGrade: "unknown" as const,
        sourceType: "direct_pollster_release" as const,
        retrievedAt: poll.ingestedAt,
        reviewStatus: "pending" as const,
      };
      await client.query(
        `INSERT INTO polls (poll_id, pollster_id, sponsor, source_url, race_id, geographic_id,
                             field_start, field_end, published_at, sample_size, population,
                             margin_of_error, methodology_note, undecided_share, other_share,
                             raw_excerpt, ingestion_method, ingested_at, provider_id, provider_record_id,
                             provider_source_url, original_source_url, source_license, source_grade,
                             source_type, retrieved_at, raw_payload_sha256, parser_version,
                             review_status, supersedes_poll_id, sample_method, sample_frame,
                             human_response_count, ai_used, ai_tasks, ai_oversight, weighting_note,
                             data_quality_note, limitations_note, rights_evidence_url, rights_scope, permission_granted_at, rights_evidence_public_url)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28,$29,$30,$31,$32,$33,$34,$35,$36,$37,$38,$39,$40,$41,$42,$43)
         ON CONFLICT (poll_id) DO NOTHING`,
        [
          poll.pollId, poll.pollsterId, poll.sponsor ?? null, poll.sourceUrl,
          poll.race.raceId, poll.race.geographicId, poll.fieldStart, poll.fieldEnd,
          poll.publishedAt, poll.sampleSize, poll.population, poll.marginOfError,
          poll.methodologyNote ?? null, poll.undecidedShare ?? null, poll.otherShare ?? null,
          poll.rawExcerpt ?? null, poll.ingestionMethod, poll.ingestedAt,
          provenance.providerId, provenance.providerRecordId ?? null, provenance.providerSourceUrl,
          provenance.originalSourceUrl, provenance.license, provenance.sourceGrade, provenance.sourceType,
          provenance.retrievedAt, provenance.rawPayloadSha256 ?? null, provenance.parserVersion ?? null,
          provenance.reviewStatus, provenance.supersedesPollId ?? null,
          poll.methodologyDisclosure?.sampleMethod ?? null,
          poll.methodologyDisclosure?.sampleFrame ?? null,
          poll.methodologyDisclosure?.humanResponseCount ?? null,
          poll.methodologyDisclosure?.aiUsed ?? null,
          poll.methodologyDisclosure?.aiTasks ?? null,
          poll.methodologyDisclosure?.aiOversight ?? null,
          poll.methodologyDisclosure?.weightingNote ?? null,
          poll.methodologyDisclosure?.dataQualityNote ?? null,
          poll.methodologyDisclosure?.limitationsNote ?? null,
          provenance.rightsEvidenceUrl ?? null,
          provenance.rightsScope ?? [],
          provenance.permissionGrantedAt ?? null,
          provenance.rightsEvidencePublicUrl ?? null,
        ]
      );
      for (const c of poll.candidates) {
        await client.query(
          `INSERT INTO poll_candidates (poll_id, candidate_name, party, share)
           VALUES ($1,$2,$3,$4) ON CONFLICT (poll_id, candidate_name) DO UPDATE SET share = EXCLUDED.share`,
          [poll.pollId, c.name, c.party, c.share]
        );
      }
      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async logFailure(f: IngestionRunResult["failures"][number]): Promise<void> {
    await this.pool.query(
      `INSERT INTO ingestion_failures (pollster_id, source_url, reason, detail, occurred_at) VALUES ($1,$2,$3,$4,$5)`,
      [f.pollsterId, f.sourceUrl ?? null, f.reason, f.detail ?? null, f.occurredAt]
    );
  }

  /** Not part of PollStore — used by the scheduler to record the ingestion_runs audit row
   *  (schema.sql's own stated purpose: "let the frontend show 'last checked' honestly"). */
  async logRun(run: {
    pollsterId: string; raceId: string; geographicId: string | null; runAt: string;
    fetched: number; accepted: number; duplicates: number; rejected: number;
  }): Promise<void> {
    await this.pool.query(
      `INSERT INTO ingestion_runs (pollster_id, race_id, geographic_id, run_at, fetched, accepted, duplicates, rejected)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [run.pollsterId, run.raceId, run.geographicId, run.runAt, run.fetched, run.accepted, run.duplicates, run.rejected]
    );
  }
}

export function rowToPoll(row: any): Poll {
  return {
    pollId: row.poll_id,
    pollsterId: row.pollster_id,
    sponsor: row.sponsor ?? undefined,
    sourceUrl: row.source_url,
    race: { raceId: row.race_id, geographicId: row.geographic_id, chamber: row.chamber ?? "senate" },
    fieldStart: row.field_start ? isoDate(row.field_start) : null,
    fieldEnd: row.field_end ? isoDate(row.field_end) : null,
    publishedAt: row.published_at ? new Date(row.published_at).toISOString() : null,
    sampleSize: row.sample_size,
    population: row.population,
    marginOfError: row.margin_of_error != null ? Number(row.margin_of_error) : null,
    methodologyNote: row.methodology_note ?? undefined,
    candidates: row.candidates ?? [],
    undecidedShare: row.undecided_share != null ? Number(row.undecided_share) : null,
    otherShare: row.other_share != null ? Number(row.other_share) : null,
    rawExcerpt: row.raw_excerpt ?? undefined,
    ingestedAt: new Date(row.ingested_at).toISOString(),
    ingestionMethod: row.ingestion_method,
    methodologyDisclosure: {
      sampleMethod: row.sample_method ?? "unknown",
      sampleFrame: row.sample_frame ?? null,
      humanResponseCount: row.human_response_count ?? null,
      aiUsed: row.ai_used ?? null,
      aiTasks: row.ai_tasks ?? null,
      aiOversight: row.ai_oversight ?? null,
      weightingNote: row.weighting_note ?? null,
      dataQualityNote: row.data_quality_note ?? null,
      limitationsNote: row.limitations_note ?? null,
    },
    provenance: {
      providerId: row.provider_id ?? "legacy_unknown",
      providerRecordId: row.provider_record_id ?? null,
      providerSourceUrl: row.provider_source_url ?? row.source_url,
      originalSourceUrl: row.original_source_url ?? row.source_url,
      license: row.source_license ?? "unknown",
      sourceGrade: row.source_grade ?? "unknown",
      sourceType: row.source_type ?? "direct_pollster_release",
      retrievedAt: row.retrieved_at ? new Date(row.retrieved_at).toISOString() : new Date(row.ingested_at).toISOString(),
      rawPayloadSha256: row.raw_payload_sha256 ?? null,
      parserVersion: row.parser_version ?? null,
      reviewStatus: row.review_status ?? "legacy_unreviewed",
      rightsEvidenceUrl: row.rights_evidence_url ?? null,
      rightsEvidencePublicUrl: row.rights_evidence_public_url ?? null,
      rightsScope: row.rights_scope ?? [],
      permissionGrantedAt: row.permission_granted_at ? new Date(row.permission_granted_at).toISOString() : null,
      supersedesPollId: row.supersedes_poll_id ?? null,
    },
  };
}

function isoDate(d: Date | string): string {
  if (typeof d === "string") return d.slice(0, 10);
  return d.toISOString().slice(0, 10);
}
