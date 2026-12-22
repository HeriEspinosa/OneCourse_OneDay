---
title: Window functions
slug: window-functions
objective: Calculate per-group rankings with ROW_NUMBER() OVER (PARTITION BY … ORDER BY …) without losing the detail of each row.
minutes: 50
---

## GROUP BY summarizes; windows do not

`GROUP BY` turns many rows into one per group: you know how much each seller sold, but you lose each sale. A **window function** computes over a set of related rows **and keeps every row**. You recognize it by the word `OVER`:

```sql
SELECT id, seller, amount,
       SUM(amount) OVER (PARTITION BY seller) AS seller_total
FROM sales;
```

Every sale stays in the result, and next to it appears its seller's total.

## The parts of OVER

- `PARTITION BY seller`: splits the rows into groups (windows). Without it, the window is the whole table.
- `ORDER BY amount DESC`: sorts the rows **inside** each window. It is essential for rankings and running totals.

```sql
SUM(amount) OVER (PARTITION BY seller ORDER BY sold_on) AS running_total
```

With `ORDER BY`, `SUM` becomes a **running total**: each row adds up the previous ones in its window.

## Three ways to number

| Function | Ties at 300, 300, 250 |
|---|---|
| `ROW_NUMBER()` | 1, 2, 3 — always distinct numbers |
| `RANK()` | 1, 1, 3 — tie and skip a place |
| `DENSE_RANK()` | 1, 1, 2 — tie without skipping |

To keep **a single row per group** (each seller's highest sale) use `ROW_NUMBER()` with an explicit tie-breaker in the `ORDER BY`, and filter `= 1`.

## Filtering on the window

Window functions are computed **after** `WHERE`, so you cannot write `WHERE ROW_NUMBER() … = 1`. Compute the number in a CTE and filter outside:

```sql
WITH ranking AS (
  SELECT seller, id, amount,
         ROW_NUMBER() OVER (PARTITION BY seller ORDER BY amount DESC, id) AS place
  FROM sales
)
SELECT seller, id, amount FROM ranking WHERE place = 1;
```

:::callout[The tie-breaker is part of the requirement]{type="key"}
If two sales by the same seller have the same amount, `ROW_NUMBER()` will pick one arbitrarily unless you tell it how to break the tie. That is why the window's `ORDER BY` ends with `id`.
:::

In the practice you will get each seller's highest sale. The test data includes sellers with tied amounts.
