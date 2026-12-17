---
title: Indexes and EXPLAIN
slug: indexes-and-explain
objective: Diagnose a slow query with EXPLAIN ANALYZE and choose the index that speeds it up without penalizing writes.
minutes: 50
---

## Why a query is slow

Without an index, to find a customer's orders PostgreSQL reads the **whole** table row by row (*Seq Scan*). With a thousand rows you will not notice; with fifty million, you will. An **index** is a separate sorted structure (a **B-tree** by default) that jumps straight to the rows you want, like a book's alphabetical index.

## EXPLAIN: ask the planner

```sql
EXPLAIN ANALYZE
SELECT * FROM orders WHERE customer_id = 42 AND status = 'pending';
```

- `EXPLAIN` shows the **plan** the planner chose and its estimated cost.
- `EXPLAIN ANALYZE` also **runs** the query and shows real timings and row counts. Careful: with an `UPDATE` or `DELETE` the changes are applied, so wrap it in `BEGIN … ROLLBACK`.

| Plan node | What it means |
|---|---|
| `Seq Scan` | Reads the full table |
| `Index Scan` | Uses the index and then visits the table |
| `Index Only Scan` | Everything needed is in the index; it does not even touch the table |
| `Bitmap Heap Scan` | Combines one or more indexes for many scattered rows |

If estimated and actual rows differ a lot, the statistics are stale: `ANALYZE orders` refreshes them.

## Designing the right index

- **Composite index:** `CREATE INDEX ON orders (customer_id, status)` serves filters on `customer_id` and on `customer_id` + `status`. Order matters: the first column should be the one most filtered by equality. PostgreSQL 18 added *skip scan*, which in some cases uses the index without the first column, but it is no substitute for a good order.
- **Expressions:** `WHERE lower(email) = '…'` does not use an index on `email`; it needs `CREATE INDEX ON users (lower(email))`.
- **Partial indexes:** `CREATE INDEX ON orders (created_at) WHERE status = 'pending'` is small and fast if you almost always query pending orders.
- **Searching inside text:** `LIKE '%mate%'` cannot use a B-tree; that needs GIN trigram indexes (`pg_trgm`).

:::callout[Every index has a cost]{type="warning"}
Indexes take disk space and slow down every `INSERT` and `UPDATE`. Create the ones your real queries need, drop the ones nobody uses (`pg_stat_user_indexes`) and, in production, use `CREATE INDEX CONCURRENTLY` so writes are not blocked while it builds.
:::
