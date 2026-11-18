---
title: Subqueries and CTEs
slug: subqueries-and-ctes
objective: Solve a query in two steps with a CTE (WITH) that computes a summary and compares it with each row.
minutes: 50
---

## When a query needs another query

Many real questions have two steps: "which products cost more than **the average of their category**?". First you must compute each category's average; then compare each product with its own. SQL solves this with **subqueries**: a query inside another one.

```sql
SELECT name, price
FROM products
WHERE price > (SELECT AVG(price) FROM products);
```

That subquery returns a single value (the global average). But to compare with the average **of each category** we need a table of averages and join it with the products.

## WITH: named queries

A **CTE** (*Common Table Expression*) gives a name to an intermediate result with `WITH`. It reads top to bottom, like a recipe:

```sql
WITH averages AS (
  SELECT category, AVG(price) AS average
  FROM products
  GROUP BY category
)
SELECT p.id, p.name, p.category, p.price
FROM products p
JOIN averages a ON a.category = p.category
WHERE p.price > a.average;
```

1. `averages` is a temporary table with one row per category.
2. The main query joins each product with the average of **its** category and filters.

You can chain several CTEs separated by commas (`WITH a AS (…), b AS (…)`) and each one can use the previous ones. That way a 40-line query becomes named steps that anyone on the team can understand and review.

## Subquery, CTE or JOIN

- A **scalar subquery** (returns one value) works well in `WHERE` or in the `SELECT`.
- `WHERE x IN (SELECT …)` and `WHERE EXISTS (SELECT …)` ask whether there are matches in another table.
- A **CTE** shines when the intermediate result has several columns or is used more than once.

:::callout[Performance]{type="tip"}
Since PostgreSQL 12, a CTE used only once and without side effects is folded into the main query (*inlining*), so it costs no more than writing everything together. Use them freely to gain readability.
:::

Watch the comparison: "more than the average" is `>`, not `>=`. The test data includes products that cost **exactly** their category's average.
