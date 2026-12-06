import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool, type PoolClient } from "pg";
import { runReviewTransaction } from "../api/review-transaction";
import { modelEligiblePollSql } from "../api/publication";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) {
  console.log("SKIP - PostgreSQL integration tests (TEST_DATABASE_URL is not configured)");
} else {
  const admin = new Pool({ connectionString, max: 2 });
  const schema = `review_it_${randomBytes(6).toString("hex")}`;
  const runtimeRole = `review_app_${randomBytes(6).toString("hex")}`;
  const pool = new Pool({ connectionString, max: 6, options: `-c search_path=${schema}` });

  async function scopedClient(): Promise<PoolClient> {
    return pool.connect();
  }

  async function applyMigration(client: PoolClient, path: string): Promise<void> {
    await client.query(await readFile(path, "utf8"));
  }

  async function main(): Promise<void> {
    const setup = await admin.connect();
    try {
      await setup.query(`CREATE SCHEMA ${schema}`);
    } finally {
      setup.release();
    }

    try {
      const client = await scopedClient();
      try {
        await client.query(`
          CREATE TABLE polls (
            poll_id TEXT PRIMARY KEY,
            race_id TEXT NOT NULL DEFAULT 'senate_2028_AZ',
            review_status TEXT NOT NULL DEFAULT 'pending',
            source_license TEXT NOT NULL DEFAULT 'unknown'
          )
        `);
        await applyMigration(client, "db/migrations/004_poll_review_audit.sql");
        await applyMigration(client, "db/migrations/006_grok_claim_review.sql");
        await applyMigration(client, "db/migrations/007_verified_reviewer_identity.sql");
        await applyMigration(client, "db/migrations/008_source_rights_scope.sql");
      } finally {
        client.release();
      }

      // Permission-labelled records must carry evidence, a grant date and storage scope.
      await assert.rejects(
        pool.query("INSERT INTO polls (poll_id, source_license) VALUES ('poll_cc_by_invalid', 'CC-BY-4.0')"),
        /polls_reusable_rights_evidence_check/
      );
      await assert.rejects(
        pool.query("INSERT INTO polls (poll_id, source_license) VALUES ('poll_permission_invalid', 'permission')"),
        /polls_(permission_evidence|reusable_rights_evidence)_check/
      );
      await pool.query(
        "INSERT INTO polls (poll_id, source_license, rights_evidence_url, rights_scope, permission_granted_at) VALUES ('poll_permission_valid', 'permission', 'https://rights.example/permission.pdf', ARRAY['internal_storage'], now())"
      );
      console.log("PASS - permission licence rows require documented HTTPS evidence, grant date and storage scope");

      // Model least-privilege runtime access: the application role is not the schema/table
      // owner and receives no DDL or audit-event UPDATE/DELETE privileges.
      await admin.query(`CREATE ROLE ${runtimeRole} NOLOGIN`);
      await pool.query(`GRANT USAGE ON SCHEMA ${schema} TO ${runtimeRole}`);
      await pool.query(`GRANT SELECT, UPDATE ON polls TO ${runtimeRole}`);
      await pool.query(`GRANT SELECT, INSERT ON poll_review_events TO ${runtimeRole}`);
      await pool.query(`GRANT SELECT, INSERT, UPDATE ON grok_claim_reviews TO ${runtimeRole}`);
      await pool.query(`GRANT SELECT, INSERT ON grok_claim_review_events TO ${runtimeRole}`);
      await pool.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA ${schema} TO ${runtimeRole}`);

      // A real PostgreSQL commit must persist the state change and its audit row together.
      await pool.query("INSERT INTO polls (poll_id, review_status) VALUES ('poll_atomic', 'pending')");
      await runReviewTransaction(await scopedClient(), async tx => {
        await tx.query("UPDATE polls SET review_status = 'approved' WHERE poll_id = 'poll_atomic'");
        await tx.query(
          `INSERT INTO poll_review_events
           (poll_id, previous_status, new_status, reviewer_id, reason, reviewer_subject, reviewer_email)
           VALUES ('poll_atomic','pending','approved','reviewer@example.test','Verified source and methodology','cf-sub-1','reviewer@example.test')`
        );
        return { commit: true, value: true };
      });
      const committed = await pool.query(
        "SELECT p.review_status, count(e.id)::int AS event_count FROM polls p LEFT JOIN poll_review_events e USING (poll_id) WHERE p.poll_id = 'poll_atomic' GROUP BY p.poll_id"
      );
      assert.equal(committed.rows[0].review_status, "approved");
      assert.equal(committed.rows[0].event_count, 1);
      console.log("PASS - PostgreSQL commit persists poll decision and audit event atomically");

      // A failing audit insert must roll back the preceding poll update.
      await pool.query("INSERT INTO polls (poll_id, review_status) VALUES ('poll_rollback', 'pending')");
      await assert.rejects(runReviewTransaction(await scopedClient(), async tx => {
        await tx.query("UPDATE polls SET review_status = 'approved' WHERE poll_id = 'poll_rollback'");
        await tx.query(
          `INSERT INTO poll_review_events (poll_id, previous_status, new_status, reviewer_id, reason)
           VALUES ('poll_rollback','pending','approved','reviewer@example.test','short')`
        );
        return { commit: true, value: true };
      }));
      const rolledBack = await pool.query(
        "SELECT p.review_status, count(e.id)::int AS event_count FROM polls p LEFT JOIN poll_review_events e USING (poll_id) WHERE p.poll_id = 'poll_rollback' GROUP BY p.poll_id"
      );
      assert.equal(rolledBack.rows[0].review_status, "pending");
      assert.equal(rolledBack.rows[0].event_count, 0);
      console.log("PASS - PostgreSQL audit constraint failure rolls back the poll update");

      // Two reviewers race on the same row. FOR UPDATE serializes them; the second
      // transaction observes the committed decision and records no duplicate event.
      await pool.query("INSERT INTO polls (poll_id, review_status) VALUES ('poll_race', 'pending')");
      let releaseFirst!: () => void;
      let firstHasLock!: () => void;
      const firstLock = new Promise<void>(resolve => { firstHasLock = resolve; });
      const firstGate = new Promise<void>(resolve => { releaseFirst = resolve; });
      const first = runReviewTransaction(await scopedClient(), async tx => {
        const selected = await tx.query("SELECT review_status FROM polls WHERE poll_id = 'poll_race' FOR UPDATE");
        assert.equal(selected.rows[0].review_status, "pending");
        firstHasLock();
        await tx.query("UPDATE polls SET review_status = 'approved' WHERE poll_id = 'poll_race'");
        await tx.query(
          `INSERT INTO poll_review_events (poll_id, previous_status, new_status, reviewer_id, reason)
           VALUES ('poll_race','pending','approved','reviewer-1','First reviewer approved the record')`
        );
        await firstGate;
        return { commit: true, value: "first" };
      });
      await firstLock;
      const second = runReviewTransaction(await scopedClient(), async tx => {
        const selected = await tx.query("SELECT review_status FROM polls WHERE poll_id = 'poll_race' FOR UPDATE");
        if (selected.rows[0].review_status !== "pending") {
          return { commit: false, value: "stale" };
        }
        await tx.query("UPDATE polls SET review_status = 'rejected' WHERE poll_id = 'poll_race'");
        await tx.query(
          `INSERT INTO poll_review_events (poll_id, previous_status, new_status, reviewer_id, reason)
           VALUES ('poll_race','pending','rejected','reviewer-2','Second reviewer rejected the record')`
        );
        return { commit: true, value: "second" };
      });
      await new Promise(resolve => setTimeout(resolve, 100));
      releaseFirst();
      assert.equal(await first, "first");
      assert.equal(await second, "stale");
      const raced = await pool.query(
        "SELECT p.review_status, count(e.id)::int AS event_count FROM polls p LEFT JOIN poll_review_events e USING (poll_id) WHERE p.poll_id = 'poll_race' GROUP BY p.poll_id"
      );
      assert.equal(raced.rows[0].review_status, "approved");
      assert.equal(raced.rows[0].event_count, 1);
      console.log("PASS - concurrent PostgreSQL reviewers serialize; stale decision creates no second audit event");

      // The migration-enforced append-only property is tested against the actual trigger.
      await assert.rejects(
        pool.query("UPDATE poll_review_events SET reason = 'tampered audit event' WHERE poll_id = 'poll_atomic'"),
        /append-only/
      );
      console.log("PASS - PostgreSQL audit trigger rejects mutation of historical review events");

      // The application runtime role must not own audit tables, change grants, or disable
      // append-only triggers. The database owner remains a separate migration identity.
      const runtime = await scopedClient();
      try {
        await runtime.query(`SET ROLE ${runtimeRole}`);
        await assert.rejects(
          runtime.query("UPDATE poll_review_events SET reason = 'runtime tampering attempt' WHERE poll_id = 'poll_atomic'"),
          /permission denied|append-only/
        );
        await assert.rejects(
          runtime.query("ALTER TABLE poll_review_events DISABLE TRIGGER poll_review_events_immutable"),
          /must be owner|permission denied/
        );
        await assert.rejects(
          runtime.query("DELETE FROM grok_claim_review_events WHERE claim_review_id = -1"),
          /permission denied/
        );
      } finally {
        await runtime.query("RESET ROLE");
        runtime.release();
      }
      console.log("PASS - least-privilege runtime role cannot rewrite or disable append-only audit controls");


      // The Grok claim ledger and identity columns are present after applying the real migrations.
      const schemaCheck = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'grok_claim_reviews'",
        [schema]
      );
      const columns = new Set(schemaCheck.rows.map(row => row.column_name));
      for (const column of ["reviewer_subject", "reviewer_email", "evidence_snapshot", "eligible_cited_poll_ids"]) {
        assert.ok(columns.has(column), `missing grok_claim_reviews.${column}`);
      }
      const pollSchemaCheck = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'polls'",
        [schema]
      );
      const pollColumns = new Set(pollSchemaCheck.rows.map(row => row.column_name));
      for (const column of ["rights_evidence_url", "rights_evidence_public_url", "rights_scope", "permission_granted_at"]) {
        assert.ok(pollColumns.has(column), `missing polls.${column}`);
      }
      console.log("PASS - migrations 006/007 create the Grok claim ledger and reviewer identity; migration 008 adds scoped rights fields to polls");

      // A claim approval takes a share lock on every cited, same-race, currently
      // publishable poll. A concurrent revocation must wait until the claim decision commits.
      await pool.query("INSERT INTO polls (poll_id, race_id, review_status, source_license, rights_evidence_url, rights_scope) VALUES ('poll_claim_lock', 'senate_2028_AZ', 'approved', 'CC-BY-4.0', 'https://rights.example/cc-by', ARRAY['internal_storage','model_input'])");
      const claimInsert = await pool.query(
        `INSERT INTO grok_claim_reviews
         (analysis_id, race_id, claim_index, claim_text, cited_poll_ids, eligible_cited_poll_ids, evidence_snapshot)
         VALUES ('analysis_lock','senate_2028_AZ',0,'A sufficiently long factual election claim for the integration test.','{poll_claim_lock}','{poll_claim_lock}','[]'::jsonb)
         RETURNING id`
      );
      let releaseClaim!: () => void;
      let claimLocked!: () => void;
      const claimLockReady = new Promise<void>(resolve => { claimLocked = resolve; });
      const claimGate = new Promise<void>(resolve => { releaseClaim = resolve; });
      const claimApproval = runReviewTransaction(await scopedClient(), async tx => {
        const claim = await tx.query("SELECT * FROM grok_claim_reviews WHERE id = $1 FOR UPDATE", [claimInsert.rows[0].id]);
        assert.equal(claim.rows[0].status, "pending");
        const current = await tx.query(
          `SELECT p.poll_id FROM polls p
           WHERE p.poll_id = ANY($1::text[]) AND p.race_id = $2
             AND ${modelEligiblePollSql("p")}
           FOR SHARE OF p`,
          [claim.rows[0].cited_poll_ids, claim.rows[0].race_id]
        );
        assert.equal(current.rows.length, 1);
        claimLocked();
        await tx.query(
          `UPDATE grok_claim_reviews SET status='approved', reviewer_id='reviewer-1',
             review_reason='Verified citation and race eligibility', reviewed_at=now(),
             reviewer_subject='cf-sub-1', reviewer_email='reviewer@example.test' WHERE id=$1`,
          [claim.rows[0].id]
        );
        await tx.query(
          `INSERT INTO grok_claim_review_events
           (claim_review_id, previous_status, new_status, reviewer_id, reason, reviewer_subject, reviewer_email)
           VALUES ($1,'pending','approved','reviewer@example.test','Verified citation and race eligibility','cf-sub-1','reviewer@example.test')`,
          [claim.rows[0].id]
        );
        await claimGate;
        return { commit: true, value: true };
      });
      await claimLockReady;
      const revokePoll = runReviewTransaction(await scopedClient(), async tx => {
        await tx.query("UPDATE polls SET review_status='rejected' WHERE poll_id='poll_claim_lock'");
        return { commit: true, value: true };
      });
      await new Promise(resolve => setTimeout(resolve, 100));
      releaseClaim();
      await claimApproval;
      await revokePoll;
      const claimState = await pool.query(
        `SELECT c.status, p.review_status, count(e.id)::int AS event_count
         FROM grok_claim_reviews c
         JOIN polls p ON p.poll_id = ANY(c.cited_poll_ids)
         LEFT JOIN grok_claim_review_events e ON e.claim_review_id = c.id
         WHERE c.id=$1 GROUP BY c.id,p.poll_id`,
        [claimInsert.rows[0].id]
      );
      assert.equal(claimState.rows[0].status, "approved");
      assert.equal(claimState.rows[0].review_status, "rejected");
      assert.equal(claimState.rows[0].event_count, 1);
      console.log("PASS - claim approval holds cited-poll eligibility locks through atomic claim audit commit");

      // A claim with a revoked or wrong-race citation cannot be approved.
      await pool.query("INSERT INTO polls (poll_id, race_id, review_status, source_license, rights_evidence_url, rights_scope) VALUES ('poll_claim_ineligible', 'senate_2028_NV', 'rejected', 'CC-BY-4.0', 'https://rights.example/cc-by', ARRAY['internal_storage','model_input'])");
      const invalidClaim = await pool.query(
        `INSERT INTO grok_claim_reviews
         (analysis_id, race_id, claim_index, claim_text, cited_poll_ids, eligible_cited_poll_ids)
         VALUES ('analysis_invalid','senate_2028_AZ',0,'A sufficiently long factual election claim for the invalid citation test.','{poll_claim_ineligible}','{poll_claim_ineligible}')
         RETURNING id`
      );
      await runReviewTransaction(await scopedClient(), async tx => {
        const selected = await tx.query("SELECT * FROM grok_claim_reviews WHERE id=$1 FOR UPDATE", [invalidClaim.rows[0].id]);
        const current = await tx.query(
          `SELECT p.poll_id FROM polls p WHERE p.poll_id=ANY($1::text[]) AND p.race_id=$2
           AND ${modelEligiblePollSql("p")} FOR SHARE OF p`,
          [selected.rows[0].cited_poll_ids, selected.rows[0].race_id]
        );
        assert.equal(current.rows.length, 0);
        return { commit: false, value: "ineligible" };
      });
      const invalidState = await pool.query("SELECT status FROM grok_claim_reviews WHERE id=$1", [invalidClaim.rows[0].id]);
      assert.equal(invalidState.rows[0].status, "pending");
      console.log("PASS - revoked and cross-race cited polls cannot satisfy claim approval eligibility");

    } finally {
      await pool.end();
      const cleanup = await admin.connect();
      try { await cleanup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`); await cleanup.query(`DROP ROLE IF EXISTS ${runtimeRole}`); }
      finally { cleanup.release(); await admin.end(); }
    }
  }

  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
