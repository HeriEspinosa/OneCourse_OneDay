---
title: NULL, COALESCE and CASE
slug: null-coalesce-and-case
objective: Calculate derived columns that handle NULL correctly with COALESCE and classify rows with CASE.
minutes: 45
---

## NULL is not zero or empty text

In SQL, `NULL` means **unknown or missing value**. It is not `0`, not `''` and not `false`. That is why it behaves differently from any other value:

- Any arithmetic with `NULL` returns `NULL`: `3000 + NULL` is `NULL`.
- Any comparison with `NULL` returns *unknown*, neither true nor false: `bonus = NULL` **never** finds rows.
- Aggregate functions (`SUM`, `AVG`, `COUNT(column)`) **ignore** `NULL`s; `COUNT(*)` counts every row.

To ask about a `NULL` you use `IS NULL` or `IS NOT NULL`:

```sql
SELECT name FROM employees WHERE bonus IS NULL;
```

## COALESCE: a default value

`COALESCE(a, b, c…)` returns the **first argument that is not NULL**. It is the standard way to say "if there is no data, use this instead":

```sql
SELECT name, salary + COALESCE(bonus, 0) AS total_income
FROM employees;
```

Without `COALESCE`, the total income of someone with no bonus would be `NULL` and would vanish from any later sum or filter. It is one of the most common mistakes in real reports.

## CASE: classify rows

`CASE` is SQL's "if… then…". It evaluates the conditions **in order** and returns the result of the first one that holds:

```sql
CASE
  WHEN total >= 4000 THEN 'high'
  WHEN total >= 2800 THEN 'mid'
  ELSE 'base'
END AS tier
```

Because it is evaluated in order, the second condition is only checked if the first one failed: there is no need to write `total >= 2800 AND total < 4000`. Without `ELSE`, rows that match no condition get `NULL`.

:::callout[Repeat the expression, not the alias]{type="warning"}
In PostgreSQL you cannot use a `SELECT` alias inside another column of the same `SELECT`. Repeat the expression (`salary + COALESCE(bonus, 0)`) inside the `CASE`. In `ORDER BY`, however, you can use the alias.
:::

In the practice you will compute each employee's total income and tier. The test data will include missing bonuses, zero bonuses and incomes right on the boundary of each tier.
