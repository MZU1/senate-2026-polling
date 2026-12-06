import assert from "node:assert/strict";
import { runReviewTransaction } from "../api/review-transaction";

function fixture(failOn?: string, failRollback = false) {
  const calls: string[] = [];
  let released = 0;
  const client = {
    async query(sql: string) {
      calls.push(sql);
      if (sql === failOn || (sql === "ROLLBACK" && failRollback)) throw new Error("db failure: " + sql);
      return { rows: [] };
    },
    release() { released++; },
  } as any;
  return { client, calls, released: () => released };
}

async function main() {
  const success = fixture();
  const value = await runReviewTransaction(success.client, async client => {
    await client.query("UPDATE polls SET review_status = 'approved'");
    await client.query("INSERT INTO poll_review_events");
    return { commit: true, value: "approved" };
  });
  assert.equal(value, "approved");
  assert.deepEqual(success.calls, ["BEGIN", "UPDATE polls SET review_status = 'approved'", "INSERT INTO poll_review_events", "COMMIT"]);
  assert.equal(success.released(), 1);

  const rejected = fixture();
  const rejectedValue = await runReviewTransaction(rejected.client, async () => ({ commit: false, value: "stale" }));
  assert.equal(rejectedValue, "stale");
  assert.deepEqual(rejected.calls, ["BEGIN", "ROLLBACK"]);
  assert.equal(rejected.released(), 1);

  const auditFailure = fixture("INSERT INTO poll_review_events");
  await assert.rejects(() => runReviewTransaction(auditFailure.client, async client => {
    await client.query("UPDATE polls SET review_status = 'approved'");
    await client.query("INSERT INTO poll_review_events");
    return { commit: true, value: "must-not-commit" };
  }), /db failure/);
  assert.deepEqual(auditFailure.calls, ["BEGIN", "UPDATE polls SET review_status = 'approved'", "INSERT INTO poll_review_events", "ROLLBACK"]);
  assert.equal(auditFailure.released(), 1, "audit failure rolls back and releases client");

  const rollbackFailure = fixture("INSERT INTO poll_review_events", true);
  await assert.rejects(() => runReviewTransaction(rollbackFailure.client, async client => {
    await client.query("INSERT INTO poll_review_events");
    return { commit: true, value: null };
  }), AggregateError);
  assert.equal(rollbackFailure.released(), 1, "client is released even when rollback itself fails");

  console.log("Review transaction lifecycle tests passed");
}
main().catch(error => { console.error(error); process.exitCode = 1; });
