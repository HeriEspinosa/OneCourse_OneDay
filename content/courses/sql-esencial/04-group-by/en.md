---
title: Summarize data with GROUP BY and HAVING
slug: summarize-with-group-by
objective: Aggregate metrics per group with GROUP BY, COUNT, SUM, and HAVING while separating row filtering from group filtering.
minutes: 55
---

## Real-world situation

You are a data analyst at a retailer processing 60,000 orders per quarter. The loyalty team is launching a VIP campaign and asks for a report of **repeat customers**: accounts with **at least 2 paid orders**, showing customer name, paid order count, total paid spend, and average order value rounded to 2 decimals. A junior teammate accidentally includes cancelled orders in the count and tries putting the minimum-order filter inside `WHERE`, causing either a syntax error or—worse—granting VIP perks to customers who cancelled most of their purchases.

## The concept

When a query answers summary questions ("how much", "how many", "what is the average per segment"), it shifts from returning raw rows to returning **one row per group** via **aggregate functions** and **`GROUP BY`**:

| Function | What it computes | `NULL` behavior |
|---|---|---|
| `COUNT(*)` | Total rows in the group | Counts every row, even with `NULL` values |
| `COUNT(column)` | Rows where `column` is non-null | Ignores `NULL`s |
| `COUNT(DISTINCT column)` | Unique non-null values | Ignores `NULL`s |
| `SUM(column)` / `AVG(column)` | Numeric sum / mean | Ignores `NULL`s; returns `NULL` if all are `NULL` |
| `MIN(column)` / `MAX(column)` | Lowest and highest value | Ignores `NULL`s |

The surest way to write bug-free aggregations is memorizing PostgreSQL's **logical evaluation order**:

1. **`FROM`**: reads the source table.
2. **`WHERE`**: filters **individual rows** before grouping (e.g., drops `pending` and `cancelled` orders).
3. **`GROUP BY`**: partitions surviving rows into groups based on the listed columns.
4. **`HAVING`**: filters **entire groups** using aggregate predicates (e.g., `HAVING COUNT(*) >= 2`).
5. **`SELECT`**: computes final columns and expressions (such as `ROUND(AVG(total), 2)`).
6. **`ORDER BY`**: sorts the resulting groups.

PostgreSQL enforces one strict rule: **every column in `SELECT` outside an aggregate function must appear in `GROUP BY`** (unless functionally dependent on a primary key). This prevents ambiguous queries where multiple distinct values exist inside the same group and the database would otherwise have to pick one arbitrarily.

When designing group metrics for stakeholders, confirm the exact business grain before writing SQL: grouping by `customer` collapses multiple orders per person into one summary row, whereas grouping by `customer, status` produces separate rows per customer-status combination. Getting the grain right in `GROUP BY` ensures every downstream sum and count reflects the real business question.

## Worked example

Using the `orders` table:

```sql
CREATE TABLE orders (
  id       int PRIMARY KEY,
  customer text NOT NULL,
  total    numeric(10,2) NOT NULL,
  status   text NOT NULL -- 'paid' | 'pending' | 'cancelled'
);
```

Given these rows:

| id | customer | total | status |
|---|---|---|---|
| 1 | Ana | 100.00 | paid |
| 2 | Ana | 50.00 | paid |
| 3 | Ana | 25.00 | paid |
| 4 | Ana | 400.00 | cancelled |
| 5 | Luis | 200.00 | paid |
| 6 | Luis | 180.00 | cancelled |
| 7 | Marta | 90.00 | paid |
| 8 | Marta | 85.00 | paid |

Step by step:
- **`WHERE status = 'paid'`** removes rows `4` (Ana) and `6` (Luis) **before** grouping starts.
- **`GROUP BY customer`** builds three groups: Ana (3 orders, sum 175.00, average 58.33), Luis (1 order, sum 200.00), and Marta (2 orders, sum 175.00, average 87.50).
- **`HAVING COUNT(*) >= 2`** removes Luis because he only has 1 paid order (his cancelled order was already excluded).
- **`ORDER BY total DESC, customer ASC`** breaks the `175.00` tie alphabetically so Ana precedes Marta.

```sql
SELECT
  customer,
  COUNT(*) AS orders,
  SUM(total) AS total,
  ROUND(AVG(total), 2) AS avg_ticket
FROM orders
WHERE status = 'paid'
GROUP BY customer
HAVING COUNT(*) >= 2
ORDER BY total DESC, customer ASC;
```

Exact output:

| customer | orders | total | avg_ticket |
|---|---|---|---|
| Ana | 3 | 175.00 | 58.33 |
| Marta | 2 | 175.00 | 87.50 |

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Putting `WHERE COUNT(*) >= 2` | PostgreSQL throws `aggregate functions are not allowed in WHERE` | Move every condition on aggregates into the `HAVING` clause |
| Putting row-level filters (like `status = 'paid'`) in `HAVING` | Syntax error if ungrouped, or unnecessary work grouping rows you meant to discard | Filter individual rows in `WHERE` before `GROUP BY` |
| Using `COUNT(*)` when stakeholders ask "how many unique customers bought?" | Report counts order rows instead of distinct people | Use `COUNT(DISTINCT customer)` whenever uniqueness is requested |
| Selecting an ungrouped, non-aggregated column | PostgreSQL errors with `column must appear in the GROUP BY clause` | Add the column to `GROUP BY` or wrap it in the right aggregate |
| Forgetting to round `AVG(total)` | PostgreSQL returns `numeric` with 16+ decimals (`58.3333333333333333`) | Apply `ROUND(AVG(total), 2)` explicitly when the spec expects 2 decimals |

## Professional judgment

Separating `WHERE` from `HAVING` is not merely syntactic—it directly governs **query performance**. Filtering rows early in `WHERE` shrinks the dataset before PostgreSQL builds hash tables or sorts groups in memory. Fewer rows entering `GROUP BY` means faster, cheaper queries.

In analytics work, stay alert to how `AVG` treats missing values (`NULL`) versus explicit zeros (`0`): on ratings `[5, 5, NULL]`, `AVG` yields `5.0`, not `3.33`, because the denominator counts only non-null rows. Likewise, on an empty result without `GROUP BY`, `COUNT(*)` returns `0`, whereas `SUM` returns `NULL`—behavior you will master in depth when handling `NULL` and `COALESCE`.

Also check whether stakeholders want **weighted** versus **unweighted** averages: computing `SUM(total) / COUNT(*)` across paid orders produces the true average order value, whereas averaging already-averaged daily numbers skews the result whenever daily order volumes vary significantly across weekdays and weekends.

Finally, remember a PostgreSQL quirk: while `ORDER BY` accepts aliases defined in `SELECT` (`ORDER BY total DESC`), **`HAVING` does not**—always repeat the aggregate expression inside `HAVING` (`HAVING COUNT(*) >= 2`).

## Checklist

- [ ] Placed all row-level filters (such as `status = 'paid'`) inside `WHERE` before grouping.
- [ ] Confirmed every non-aggregated column in `SELECT` appears in `GROUP BY`.
- [ ] Placed aggregate thresholds inside `HAVING` using the aggregate expression directly (no `SELECT` alias).
- [ ] Chose deliberately between `COUNT(*)`, `COUNT(col)`, and `COUNT(DISTINCT col)`, and rounded `AVG` as specified.
- [ ] Ended `ORDER BY` with a deterministic tie-breaker (such as `customer ASC`).

:::callout[Key takeaway]{type="key"}
`WHERE` filters **rows** before groups are formed; `HAVING` filters **groups** after aggregates are computed. Honoring that order prevents business-logic bugs and keeps queries fast.
:::
