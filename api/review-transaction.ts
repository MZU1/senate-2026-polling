import type { PoolClient } from "pg";

export type ReviewTransactionResult<T> = { commit: boolean; value: T };

/**
 * Owns the complete transaction lifecycle for reviewer decisions.
 * Returning commit:false rolls back an expected rejection; thrown errors roll back
 * unexpected failures such as an audit-event insert error. The client is always released.
 */
export async function runReviewTransaction<T>(
  client: PoolClient,
  operation: (client: PoolClient) => Promise<ReviewTransactionResult<T>>,
): Promise<T> {
  let active = false;
  try {
    await client.query("BEGIN");
    active = true;
    const outcome = await operation(client);
    await client.query(outcome.commit ? "COMMIT" : "ROLLBACK");
    active = false;
    return outcome.value;
  } catch (error) {
    if (active) {
      try {
        await client.query("ROLLBACK");
        active = false;
      } catch (rollbackError) {
        throw new AggregateError([error, rollbackError], "review transaction and rollback both failed");
      }
    }
    throw error;
  } finally {
    client.release();
  }
}
