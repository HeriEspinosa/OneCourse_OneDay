---
title: FILTER, DISTINCT ON and JSONB
slug: filter-distinct-on-and-jsonb
objective: Solve reports in a single query with PostgreSQL FILTER aggregates, DISTINCT ON and JSONB operators.
minutes: 45
---

## Beyond standard SQL

PostgreSQL adds tools that turn reports built from several queries (or from a loop in the application) into **a single query** that is readable and fast.

## Aggregates with FILTER

To count or sum only some rows of each group, without writing a `CASE` inside every function:

```sql
SELECT customer_id,
       COUNT(*)                                  AS orders,
       COUNT(*)    FILTER (WHERE status = 'paid') AS paid_orders,
       SUM(amount) FILTER (WHERE status = 'paid') AS paid_amount
FROM orders
GROUP BY customer_id;
```

Each aggregate applies its own filter within the same `GROUP BY`. Watch out: if a group has no rows matching the filter, `SUM` returns `NULL`, not `0`; wrap it in `COALESCE(…, 0)`. `COUNT` does return `0`.

## DISTINCT ON: the latest row of each group

```sql
SELECT DISTINCT ON (customer_id) customer_id, id, ordered_at, amount
FROM orders
ORDER BY customer_id, ordered_at DESC;
```

It returns **one order per customer**: the first one according to the `ORDER BY`, that is, the most recent. It is the shortest way to solve "the latest X of each Y". Rule: the `DISTINCT ON` expressions must lead the `ORDER BY`.

## JSONB for semi-structured data

When part of the data varies (product attributes, event metadata), a `jsonb` column avoids dozens of nearly empty columns:

```sql
SELECT id, attributes->>'color' AS color
FROM products
WHERE attributes @> '{"size": "M"}';
```

- `->` returns JSON and `->>` returns text.
- `@>` asks "does it contain this fragment?" and is accelerated by a **GIN** index.
- What you always filter by and needs integrity (price, status, foreign keys) stays in regular columns.

## Other useful pieces

- `INSERT … ON CONFLICT (email) DO UPDATE` performs an atomic *upsert*.
- `RETURNING` gives back inserted or modified rows without a second query.
- PostgreSQL 18 includes `uuidv7()`: time-ordered unique identifiers that are friendlier to indexes than random UUIDs.

:::callout[The practice query is read-only]{type="tip"}
It runs on a real PostgreSQL inside the browser and the server (PGlite), with data that changes on every attempt. Writes are rejected.
:::
