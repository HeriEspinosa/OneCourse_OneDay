---
title: Subqueries and Common Table Expressions (CTEs)
slug: subqueries-and-ctes
objective: Structure complex analytical queries into readable steps with SQL CTEs and subqueries.
minutes: 55
---

## Real-world situation

You work on the pricing analytics team of an electronics marketplace carrying 80,000 SKUs across 15 categories. The merchandising lead asks for a list of "above-market" products inside each category: every item whose price is **strictly greater than the average price of its own category**.

Trying to write `WHERE price > AVG(price)` directly in the main query fails immediately because SQL forbids aggregate functions inside `WHERE`. A colleague solves it with three nested subqueries stuffed inside `FROM` and `WHERE` that nobody can read or debug cleanly. The professional approach breaks the logic top to bottom using a **Common Table Expression (`WITH` / CTE)**.

## The concept

Both **subqueries** and **CTEs (Common Table Expressions)** create an intermediate result set that an outer query can reference, yet they serve distinct roles in clarity and query structure:

1. **CTE (`WITH name AS (SELECT ...)`):** defines a named temporary result set scoped strictly to that single statement. You can chain multiple CTEs separated by commas so readers follow each stage in natural order (Step 1: average price per category; Step 2: join back to products and filter), just like clean named variables in application code.
2. **Inline subqueries in `WHERE` (`IN`, `EXISTS`):** shine for concise membership checks (`WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`), because `EXISTS` short-circuits on the first matching row and stays immune to `NULL` traps.
3. **Correlated subqueries:** reference a column from the outer query (such as computing `AVG(price)` per outer row). While PostgreSQL often rewrites simple correlated subqueries into hash joins internally, expressing the aggregation as an explicit CTE plus `JOIN` is far easier to read, test, and extend.

One crucial PostgreSQL 12+ engine detail (true through PostgreSQL 16/17/18): non-recursive CTEs referenced once are **automatically inlined** by the query planner rather than acting as optimization fences. If you ever run an expensive calculation reused multiple times and intentionally want it computed once, PostgreSQL lets you declare `WITH calc AS MATERIALIZED (...)`.

## Worked example

Here is how you find every product priced strictly above its own category's average using a clear CTE and explicit `JOIN`:

```sql
WITH category_averages AS (
  SELECT
    category,
    AVG(price) AS avg_price
  FROM products
  GROUP BY category
)
SELECT
  p.id,
  p.name,
  p.category,
  p.price
FROM products p
JOIN category_averages ca
  ON ca.category = p.category
WHERE p.price > ca.avg_price
ORDER BY p.category ASC, p.price DESC, p.id ASC;
```

Trace the query in five seconds:

1. `category_averages` guarantees **exactly one row per category** with full numeric precision (no premature rounding).
2. The `JOIN` attaches each category's average to its products without multiplying rows because `category` is unique in the CTE.
3. `WHERE p.price > ca.avg_price` keeps strictly above-average items—any product whose price equals the category average (including a category with only one product) is excluded.
4. When troubleshooting why a specific SKU appeared or disappeared, you can run `SELECT * FROM category_averages` independently in seconds to inspect intermediate numbers.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Placing `AVG(price)` directly in `WHERE` | PostgreSQL throws `aggregate functions are not allowed in WHERE` | Compute the aggregate inside a CTE (or subquery) and filter in the outer `SELECT` |
| Comparing against the global average `WHERE price > (SELECT AVG(price) FROM products)` | High-priced items in cheap categories vanish while every laptop qualifies | Group the average `GROUP BY category` inside the CTE and join on `category` |
| Using `>=` instead of `>` when requirements ask for "greater than average" | Single-item categories and flat-priced categories leak into the report | Match the exact strictness required (`>` vs. `>=`) and test equal-price edge cases |
| Fanning out rows because the CTE is not grouped by the join key | The same product appears duplicated across output rows | Verify that the CTE produces strictly 1 row per join key (`GROUP BY category`) before joining |
| Using `NOT IN (SELECT ...)` when the subquery can yield `NULL` | The outer query silently returns zero rows | Rewrite as `NOT EXISTS (SELECT 1 FROM ... WHERE ...)` |

## Professional judgment

Reach for **CTEs (`WITH`)** whenever a query needs multi-level aggregation, group-benchmark joins, or three or more sequential transformations. Give every CTE a clear domain name (`category_averages`, `active_q4_customers`)—never opaque labels like `cte1` or `tmp`.

Keep concise subqueries in `WHERE` primarily for **`EXISTS` / `NOT EXISTS`** semi-joins and anti-joins, where they communicate intent cleanly and allow PostgreSQL to stop scanning on the first match. Note too that comparing each row against its group average can also be written with a window function (`AVG(price) OVER (PARTITION BY category)`); choose CTE + `GROUP BY` whenever you want to reuse or filter the category-level summary across several downstream steps.

## Checklist

- [ ] Every CTE has a meaningful domain name and a known grain (1 row per grouping key).
- [ ] Deeply nested `FROM` subqueries are refactored into top-to-bottom chained CTEs.
- [ ] Joining a CTE back to a detail table uses a unique key on the CTE side so rows never duplicate.
- [ ] Edge cases are checked: single-item categories, equal prices matching the average, and ties in `ORDER BY`.
- [ ] Anti-joins use `NOT EXISTS` rather than `NOT IN` whenever columns may contain `NULL`.

:::callout[Key takeaway]{type="key"}
A **CTE (`WITH`)** turns tangled nested SQL into named, readable top-to-bottom steps that you can debug in isolation while preserving full PostgreSQL optimizer performance.
:::
