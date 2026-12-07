/**
 * A new `Idempotency-Key` for one user action (RFQ, ROADMAP decision 68): the server runs the
 * action once per key, and answers a second call with the same key as it answered the first, so
 * that a double click or a retry after a lost answer sends once.
 */
export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}
