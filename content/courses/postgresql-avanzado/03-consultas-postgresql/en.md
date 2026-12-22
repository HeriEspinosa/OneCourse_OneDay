---
title: Single-pass reports with PostgreSQL FILTER and DISTINCT ON
slug: postgresql-queries
objective: Build single-pass analytical reports using PostgreSQL FILTER, DISTINCT ON, and specialized aggregates.
minutes: 55
---

## Real-world situation

Operations asks for a customer scorecard built over a 15-million-row `orders` table: total lifetime orders, how many have status `'paid'`, total paid revenue (`0` when none), plus a companion view showing each customer's **most recent order** with its exact amount and timestamp.

In generic SQL you end up repeating verbose `SUM(CASE WHEN ... THEN ... ELSE 0 END)` expressions across four columns or wrapping extra `ROW_NUMBER()` CTEs for every top-1 lookup. PostgreSQL gives you native, expressive analytical syntax—specifically **`FILTER (WHERE ...)`**, **`DISTINCT ON (...)`**, and specialized aggregates such as **`array_agg` / `string_agg`**—that cuts boilerplate in half while scanning the table strictly once.

## The concept

Three PostgreSQL query idioms dramatically simplify real-world reporting:

1. **Filtered aggregates with `FILTER (WHERE condition)` (SQL:2003 standard, first-class in PostgreSQL):**
   ```sql
   COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
   COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0) AS paid_amount
   ```
   Unlike `SUM(CASE WHEN ...)`, `FILTER` works cleanly on **every** aggregate (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, `array_agg`, `percentile_cont`), reads naturally even with six side-by-side metrics, and eliminates the classic `COUNT(CASE ... ELSE 0)` trap because rows failing the predicate never enter the aggregate. Keep one critical nuance in mind: when zero rows match the predicate, `COUNT(*) FILTER (...)` returns **`0`**, whereas **`SUM(...) FILTER (...)` returns `NULL`**, so always wrap `SUM` in **`COALESCE(..., 0)`**.

2. **Fast top-1 per group with `DISTINCT ON (column)`:**
   ```sql
   SELECT DISTINCT ON (customer_id)
     customer_id, id, amount, created_at
   FROM orders
   ORDER BY customer_id ASC, created_at DESC, id DESC;
   ```
   Retains strictly the **first row of each group** according to `ORDER BY`. Mandatory PostgreSQL rule: the expressions inside `DISTINCT ON (...)` must match the **leftmost prefix of `ORDER BY`**. When backed by a composite B-tree `(customer_id, created_at DESC, id DESC)`, PostgreSQL can answer `DISTINCT ON` quickly without sorting the entire table.

3. **Statistical and collection aggregates (`percentile_cont`, `string_agg`, `jsonb_agg`):** compute medians (`PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY amount)`) or ordered delimited lists (`string_agg(code, ', ' ORDER BY code)`) directly inside PostgreSQL instead of pulling millions of rows into app memory.

## Worked example

Let's produce the customer order scorecard in a single pass over `orders`, ensuring `0` in `paid_amount` for customers who only have pending or cancelled orders:

```sql
SELECT
  customer_id,
  COUNT(*) AS orders,
  COUNT(*) FILTER (WHERE status = 'paid') AS paid_orders,
  COALESCE(SUM(amount) FILTER (WHERE status = 'paid'), 0) AS paid_amount
FROM orders
GROUP BY customer_id
ORDER BY paid_amount DESC, customer_id ASC;
```

Watch what happens on customer 3 (who has only one `'pending'` order for `80`):
- `COUNT(*)` returns `1`.
- `COUNT(*) FILTER (WHERE status = 'paid')` natively returns `0`.
- `SUM(amount) FILTER (WHERE status = 'paid')` returns `NULL` because zero rows matched; wrapping it with `COALESCE(..., 0)` produces `0` AND protects the sort order—without `COALESCE`, PostgreSQL's `ORDER BY paid_amount DESC` places **`NULL` first by default**, putting zero-revenue customers at the very top of your leaderboard!

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Omitting `COALESCE(..., 0)` around `SUM(amount) FILTER (WHERE ...)` | Customers with zero paid orders show `NULL` and jump to **#1** in `ORDER BY paid_amount DESC` | Wrap `SUM`/`AVG` with `COALESCE(..., 0)` (or append `NULLS LAST` when `NULL` must stay distinct) |
| Filtering `WHERE status = 'paid'` globally instead of inside `FILTER` | Customers with only cancelled/pending orders disappear and `orders` stops counting lifetime orders | Keep all rows in `FROM` and scope conditions inside each metric's `FILTER (WHERE ...)` |
| Writing `DISTINCT ON (customer_id)` with `ORDER BY created_at DESC` (missing `customer_id` first) | PostgreSQL raises `SELECT DISTINCT ON expressions must match initial ORDER BY expressions` | Always place `DISTINCT ON` expressions at the start of `ORDER BY`, followed by the ranking criteria |
| Trying to sort a `DISTINCT ON` output directly by `amount DESC` | Changing `ORDER BY` breaks the `DISTINCT ON` prefix requirement | Compute `DISTINCT ON` in a CTE or subquery, then apply `ORDER BY amount DESC` in the outer `SELECT` |
| Omitting a unique tiebreaker in `DISTINCT ON` | Tied timestamps return unpredictable rows depending on physical disk layout | Always add a unique tiebreaker (`id DESC` or `id ASC`) at the end of `ORDER BY` |

## Professional judgment

Reach for **`FILTER (WHERE ...)`** whenever your target engine is PostgreSQL (or SQLite 3.30+ / DuckDB) and a query calculates multiple conditional metrics inside one `GROUP BY`: it reads cleanly, works uniformly across every aggregate function (`AVG`, `MAX`, `array_agg`), and removes subtle `CASE` pitfalls.

Reach for **`DISTINCT ON`** when you want **strictly one top row per group** (top-1) and can leverage an existing composite index in PostgreSQL. When stakeholders need **top-3** per group or strict multi-database portability (MySQL, SQL Server), stick to `ROW_NUMBER() OVER (PARTITION BY ...)` inside a CTE.

## Checklist

- [ ] Replaced multiple subqueries or self-joins with single-pass `FILTER (WHERE ...)` aggregates.
- [ ] Wrapped `SUM(...) FILTER (...)` in `COALESCE(..., 0)` to eliminate `NULL` values and protect `DESC` sorting.
- [ ] Preserved zero-match groups by filtering per metric (`FILTER`) rather than globally in `WHERE`.
- [ ] Ensured `DISTINCT ON (a)` matches the leftmost prefix of `ORDER BY` and includes a unique tiebreaker (`id`).
- [ ] Added a deterministic final tiebreaker (`customer_id ASC`) to the outer `ORDER BY`.

:::callout[Key takeaway]{type="key"}
**`FILTER (WHERE ...)`** and **`DISTINCT ON`** turn complex PostgreSQL reports into crisp single-pass queries—just remember to wrap `SUM(...) FILTER (...)` in `COALESCE(..., 0)` so `DESC` rankings never put zero-activity groups first.
:::
