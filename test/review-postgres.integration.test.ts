import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import { Pool, type PoolClient } from "pg";
import { runReviewTransaction } from "../api/review-transaction";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString) {
  console.log("SKIP - PostgreSQL integration tests (TEST_DATABASE_URL is not configured)");
} else {
  const admin = new Pool({ connectionString, max: 2 });
  const schema = `review_it_${randomBytes(6).toString("hex")}`;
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
            review_status TEXT NOT NULL DEFAULT 'pending'
          )
        `);
        await applyMigration(client, "db/migrations/004_poll_review_audit.sql");
        await applyMigration(client, "db/migrations/006_grok_claim_review.sql");
        await applyMigration(client, "db/migrations/007_verified_reviewer_identity.sql");
      } finally {
        client.release();
      }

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

      // The Grok claim ledger and identity columns are present after applying the real migrations.
      const schemaCheck = await pool.query(
        "SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'grok_claim_reviews'",
        [schema]
      );
      const columns = new Set(schemaCheck.rows.map(row => row.column_name));
      for (const column of ["reviewer_subject", "reviewer_email", "evidence_snapshot", "eligible_cited_poll_ids"]) {
        assert.ok(columns.has(column), `missing grok_claim_reviews.${column}`);
      }
      console.log("PASS - migrations 006/007 create the Grok claim ledger and verified reviewer identity fields");
    } finally {
      await pool.end();
      const cleanup = await admin.connect();
      try { await cleanup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`); }
      finally { cleanup.release(); await admin.end(); }
    }
  }

  main().catch(error => {
    console.error(error);
    process.exitCode = 1;
  });
}
