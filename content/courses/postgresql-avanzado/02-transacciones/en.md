---
title: Transactions, locks, and concurrency in PostgreSQL
slug: transactions
objective: Resolve race conditions, deadlocks, and connection exhaustion with atomic PostgreSQL transactions.
minutes: 55
---

## Real-world situation

You lead backend engineering for a live ticketing platform. Tonight 5,000 festival tickets go on sale, and your load test simulating 80,000 concurrent buyers surfaces three severe failures within ten minutes: first, **5,041 tickets sold** (overselling) because app code ran `SELECT stock`, checked `stock > 0` in memory, and then ran `UPDATE`; second, all 200 database connections filled up while waiting 8 seconds on the payment gateway inside `BEGIN ... COMMIT`; third, multi-zone orders failed with `ERROR: deadlock detected`.

Under real concurrency, application memory **cannot** arbitrate race conditions—PostgreSQL must enforce invariants through **atomic statements**, **short transactions**, **deterministic lock ordering**, and **idempotency keys**.

## The concept

PostgreSQL uses **MVCC (Multi-Version Concurrency Control)**: readers never block writers and writers never block readers. Whenever **two writers touch the same row concurrently**, however, isolation levels and row locks determine whether data stays intact:

1. **Default isolation (`READ COMMITTED`):** every statement sees data committed at the moment that statement starts. Reading `stock = 1` in one query and writing in a second query without locking lets two concurrent sessions both see `1` and decrement—a classic **lost update**.
2. **Conditional atomic update + `CHECK` constraint:** replace "read → check in app → write" with a single atomic statement:
   ```sql
   UPDATE events
   SET stock = stock - 1
   WHERE id = $1 AND stock > 0
   RETURNING stock;
   ```
   PostgreSQL locks that single row exclusively, re-evaluates `stock > 0` against the latest committed row once any prior writer finishes, and returns zero rows when sold out. A schema-level `CHECK (stock >= 0)` acts as an unbreakable safety net.
3. **Strictly short transactions (never call external networks inside `BEGIN ... COMMIT`):** a session sitting `idle in transaction` for 8 seconds while waiting on Stripe holds row locks open, occupies a connection pool slot, and stalls `autovacuum` cleanup. Split the flow: short transaction creating an expiring reservation (`expires_at`) → charge payment outside the DB → short idempotent confirmation transaction protected by `UNIQUE (payment_intent_id)`.
4. **Contention-free queues (`FOR UPDATE SKIP LOCKED`) and deadlock avoidance:** when multiple background workers expire stale reservations, `FOR UPDATE SKIP LOCKED` lets each worker claim its own batch without blocking siblings. Whenever a transaction locks multiple rows (zones A and B), **locking rows in a consistent canonical order (`ORDER BY id ASC`)** eliminates the circular wait that triggers deadlocks (`SQLSTATE 40P01`).

## Worked example

Here is the complete production pattern for multi-zone ticket reservations with zero overselling, zero deadlocks, and zero network I/O inside transactions:

```sql
-- 1. Unbreakable schema safety net
ALTER TABLE zones ADD CONSTRAINT zones_stock_non_negative CHECK (stock >= 0);

-- 2. SHORT reservation transaction (deterministic id order prevents deadlocks)
BEGIN;

-- Always lock multi-row targets in ascending id order
SELECT id, stock
FROM zones
WHERE id = ANY($1::int[])
ORDER BY id ASC
FOR UPDATE;

-- Atomic stock decrement (rejects if any zone is sold out)
UPDATE zones
SET stock = stock - 1
WHERE id = ANY($1::int[]) AND stock > 0;

-- Record an expiring reservation valid for 10 minutes
INSERT INTO reservations (id, user_id, status, expires_at)
VALUES ($2, $3, 'reserved', now() + interval '10 minutes');

COMMIT;

-- 3. HERE (completely outside any DB transaction) charge the payment gateway.

-- 4. Multi-worker cleanup job for expired holds
BEGIN;
WITH expired AS (
  SELECT id FROM reservations
  WHERE status = 'reserved' AND expires_at < now()
  ORDER BY expires_at
  FOR UPDATE SKIP LOCKED
  LIMIT 200
)
UPDATE reservations r
SET status = 'expired'
FROM expired e
WHERE r.id = e.id
RETURNING r.id;
COMMIT;
```

In addition, configure defensive session guardrails on the app role (`lock_timeout = '3s'`, `idle_in_transaction_session_timeout = '15s'`) and implement bounded retries with exponential backoff and jitter for PostgreSQL's two retryable concurrency SQLSTATEs: **`40P01`** (*deadlock_detected*) and **`40001`** (*serialization_failure*).

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Running `SELECT stock` → `if (stock > 0)` in app code → `UPDATE` | Overselling happens under concurrent load even when sequential tests pass | Use `UPDATE ... SET stock = stock - 1 WHERE id = $1 AND stock > 0 RETURNING stock` plus `CHECK (stock >= 0)` |
| Calling external APIs (Stripe, email, webhooks) inside `BEGIN ... COMMIT` | Sessions pile up in `idle in transaction`, exhausting `max_connections` and causing cascading timeouts | Split into short TTL reservation → external payment call → idempotent confirmation |
| Taking `LOCK TABLE` to stop race conditions | Overselling stops, yet every event queues behind one lock and p99 latency skyrockets | Use row-level locking (conditional `UPDATE` or `SELECT ... FOR UPDATE`) |
| Raising `max_connections` to 5,000 to mask pool exhaustion | Heavy OS context switching, memory exhaustion, and worse overall throughput | Shorten transactions and place **PgBouncer** in `transaction` pooling mode in front of PostgreSQL |
| Locking multiple rows in whatever order the client sent them | Spikes of `ERROR: deadlock detected (40P01)` under concurrent traffic | Always sort IDs (`ORDER BY id ASC`) before locking/updating and retry `40P01`/`40001` |

## Professional judgment

Pick the lightest concurrency primitive that guarantees your business invariant:
- For single-row invariants (`stock > 0`, `balance >= amount`), a **conditional atomic `UPDATE`** is fastest and simplest.
- When coordinating multiple rows before deciding, lock them via `SELECT ... FOR UPDATE` in **strict ascending ID order**.
- When complex multi-table invariants risk *write skew*, raise transaction isolation to `SERIALIZABLE` and **always wire automatic retries** for SQLSTATE `40001`.

Finally, remember that networks deliver duplicate webhooks: protect every payment confirmation with a database **`UNIQUE (payment_intent_id)`** constraint so processing the same gateway event three times remains strictly idempotent.

## Checklist

- [ ] Eliminated read-then-write races by using conditional `UPDATE ... RETURNING` backed by `CHECK` constraints.
- [ ] Zero `BEGIN ... COMMIT` blocks perform HTTP calls or wait on external I/O.
- [ ] Multi-row transactions always lock target rows in deterministic ascending ID order.
- [ ] Background workers claim batches via `FOR UPDATE SKIP LOCKED`, and clients retry `40P01`/`40001` with jitter.
- [ ] App roles enforce `lock_timeout`, `idle_in_transaction_session_timeout`, and `UNIQUE` idempotency keys.

:::callout[Key takeaway]{type="key"}
High-concurrency PostgreSQL reliability rests on four habits: **atomic conditional updates with `CHECK`**, **short transactions free of network I/O**, **deterministic lock ordering**, and **idempotent retries**.
:::
