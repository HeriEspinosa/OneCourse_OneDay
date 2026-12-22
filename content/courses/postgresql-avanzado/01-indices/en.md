---
title: EXPLAIN ANALYZE plans and PostgreSQL index design
slug: indexes
objective: Diagnose EXPLAIN ANALYZE plans and design B-tree, partial, expression, and GIN indexes in PostgreSQL.
minutes: 55
---

## Real-world situation

It is Monday at 9:15 a.m. on a SaaS order platform holding 30 million rows in `orders`. The customer dashboard suddenly takes 9 seconds to load and PostgreSQL CPU tops 90%. A teammate suggests "adding indexes to every column on `orders` to make it fly." Following that advice would double disk usage, cripple `INSERT` and `UPDATE` throughput during checkout, and still leave queries using `lower(email)` or `LIKE '%mate%'` stuck on full sequential scans.

Reading **`EXPLAIN (ANALYZE, BUFFERS)`** accurately and choosing the exact index architecture for each access pattern is one of the highest-leverage skills a backend or data engineer can own.

## The concept

Before creating a single index, inspect the real execution plan with **`EXPLAIN (ANALYZE, BUFFERS)`**:

- **Plain `EXPLAIN`** prints only the planner's **estimates** derived from `ANALYZE` statistics without running the statement.
- **`EXPLAIN ANALYZE`** executes the query for real (always wrap `UPDATE`/`DELETE` tests inside `BEGIN; ... ROLLBACK;`) and compares estimated versus `actual rows`. Huge mismatches (estimating 10 rows while reading 500,000) point directly to stale statistics (`ANALYZE table`).
- **`BUFFERS`** reveals how many 8 KiB pages were served from shared memory (`shared hit`) versus disk (`shared read`)—an objective, repeatable cost metric far steadier than wall-clock milliseconds.

PostgreSQL ships specialized index strategies far beyond basic single-column B-trees:

1. **Composite B-tree `(a, b)`:** the workhorse for `=`, `<`, `>`, `BETWEEN`, and `ORDER BY`. **Column order is critical**: place **equality** predicates first (`customer_id = $1`) and **range or sort** columns last (`created_at DESC`). An index on `(customer_id, status)` accelerates lookups by `customer_id` alone as well as `(customer_id, status)`, yet rarely helps a query filtering only on `status`.
2. **Partial index (`WHERE ...`):** indexes only a small, hot subset of rows (for example `CREATE INDEX ... ON orders (customer_id) WHERE status = 'pending'`). It occupies a tiny fraction of disk space, stays hot in RAM, and adds zero write overhead for completed rows.
3. **Expression (functional) index:** wrapping a column in a function (`WHERE lower(email) = $1`) bypasses a standard index on `email`; you need `CREATE INDEX ON users (lower(email))`.
4. **Covering index (`INCLUDE`):** `CREATE INDEX ON orders (customer_id) INCLUDE (total, status)` enables an **`Index Only Scan`** without fetching table heap pages when the visibility map is up to date.
5. **GIN (with `pg_trgm` / `jsonb_path_ops`):** essential for leading-wildcard search `LIKE '%mate%'` (via `pg_trgm` + `gin_trgm_ops`), arrays, and `JSONB` containment (`@>`).

On live production tables, always build indexes with **`CREATE INDEX CONCURRENTLY`**: it takes slightly longer and cannot run inside an explicit `BEGIN ... COMMIT` block, yet keeps `INSERT`, `UPDATE`, and `DELETE` flowing without blocking application writes.

## Worked example

Walk through diagnosing and fixing a slow customer-orders dashboard query:

```sql
-- 1. Measure the real plan and buffer reads
EXPLAIN (ANALYZE, BUFFERS)
SELECT id, total, created_at
FROM orders
WHERE customer_id = 42 AND status = 'pending'
ORDER BY created_at DESC
LIMIT 20;

-- Initial plan (no suitable index):
-- Seq Scan on orders  (actual time=0.41..8420.12 rows=18 loops=1)
--   Filter: ((customer_id = 42) AND (status = 'pending'))
--   Rows Removed by Filter: 29999982
--   Buffers: shared hit=1240 read=412890

-- 2. Partial + covering index built safely online (no write lock):
CREATE INDEX CONCURRENTLY idx_orders_pending_customer_date
ON orders (customer_id, created_at DESC)
INCLUDE (id, total)
WHERE status = 'pending';
```

Look at why this single targeted index outperforms three separate single-column indexes:
- It indexes strictly `'pending'` rows (say 3% of 30 million → 900,000 rows instead of 30 million, shrinking index footprint by ~97%).
- Equality first (`customer_id`) followed by sort order (`created_at DESC`) satisfies `ORDER BY ... LIMIT 20` directly in index order with zero `Sort` node.
- `INCLUDE (id, total)` unlocks an `Index Only Scan`, slashing page reads from ~414,000 buffers down to under 10 buffers (< 1 ms).

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Running plain `CREATE INDEX` without `CONCURRENTLY` on a busy table | Every `INSERT`/`UPDATE`/`DELETE` stalls behind a `SHARE` lock | Always run `CREATE INDEX CONCURRENTLY` (outside `BEGIN/COMMIT`) and verify it did not finish `INVALID` |
| Wrapping an indexed column in a function (`WHERE lower(email) = $1` or `date_trunc('day', created_at) = ...`) | `EXPLAIN ANALYZE` falls back to `Seq Scan` even though `email` or `created_at` has an index | Build an expression index `(lower(email))` or rewrite date filters as sargable range bounds (`>=` and `<`) |
| Putting a range column before an equality column in a composite index (`(created_at, customer_id)`) | Planner scans huge swaths of index entries before filtering `customer_id` | Follow **equality first, range/sort last**: `(customer_id, created_at)` |
| Indexing a low-cardinality column alone (`status` with 3 values) expecting to speed up 60% of rows | Planner ignores the index and prefers `Seq Scan` because sequential I/O is cheaper | Use a partial index for minority states (`WHERE status = 'pending'`) or a selective composite index |
| Adding 15 indexes to one table "just in case" | Write latency spikes, WAL volume balloons, and PostgreSQL HOT updates stop working | Audit `pg_stat_user_indexes` and drop unused (`idx_scan = 0`) or redundant indexes (e.g., `(a)` when `(a, b)` exists) |

## Professional judgment

Every index is a **read-versus-write trade-off**: it accelerates selective `SELECT`s while consuming disk, shared buffers, WAL bandwidth, and CPU on every `INSERT`, `UPDATE`, and `DELETE` (and disabling PostgreSQL Heap-Only Tuple [HOT] updates whenever an indexed column changes).

Senior engineers never guess indexes: they pull top total-time offenders from `pg_stat_statements`, inspect `EXPLAIN (ANALYZE, BUFFERS)` against production-like volume, ensure fresh planner stats (`ANALYZE`), and confirm **afterward** that `shared hit + shared read` dropped dramatically. If a `CREATE INDEX CONCURRENTLY` aborts mid-build (for instance, due to duplicates on a `UNIQUE` index), inspect `\d table` or `pg_index.indisvalid` immediately—PostgreSQL leaves behind an `INVALID` index that still slows writes until removed with `DROP INDEX CONCURRENTLY`.

## Checklist

- [ ] You inspected `EXPLAIN (ANALYZE, BUFFERS)` both before and after creating an index.
- [ ] Composite indexes order equality columns before range or `ORDER BY` columns.
- [ ] You chose partial (`WHERE`), expression (`lower(email)`), covering (`INCLUDE`), or GIN (`pg_trgm`/`JSONB`) indexes where appropriate.
- [ ] Online production indexes are built via `CREATE INDEX CONCURRENTLY` outside explicit transactions.
- [ ] Unused and redundant indexes are audited periodically to protect write speed and HOT updates.

:::callout[Key takeaway]{type="key"}
Never guess indexes: diagnose first with **`EXPLAIN (ANALYZE, BUFFERS)`**, craft the exact index type (composite, partial, expression, or GIN), and deploy it **`CONCURRENTLY`** to speed up reads without locking writes.
:::
