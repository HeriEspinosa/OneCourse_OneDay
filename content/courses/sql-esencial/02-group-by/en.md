---
title: Summarize data with GROUP BY
slug: summarize-with-group-by
objective: Calculate totals per group with GROUP BY, aggregate functions and HAVING.
minutes: 45
---

## From a thousand rows to one answer

Business questions rarely ask for individual rows: they ask for **summaries**. How much did each customer spend? How many orders were there per status? That is what **aggregate functions** are for:

| Function | Returns |
|---|---|
| `COUNT(*)` | How many rows there are |
| `SUM(total)` | The sum of a column |
| `AVG(total)` | The average |
| `MIN` / `MAX` | The smallest and largest value |

## GROUP BY: one summary per group

```sql
SELECT customer, COUNT(*) AS orders, SUM(total) AS total
FROM orders
GROUP BY customer;
```

`GROUP BY customer` puts together all rows of the same customer and calculates the aggregates **for each group**. The golden rule: every column in the `SELECT` that is not inside an aggregate must appear in the `GROUP BY`.

## WHERE filters rows; HAVING filters groups

The order in which the database processes the query explains the difference:

1. `FROM`: takes the table.
2. `WHERE`: discards **rows** (for example, unpaid orders).
3. `GROUP BY`: builds the groups.
4. `HAVING`: discards **groups** (for example, customers with fewer than 2 orders).
5. `SELECT` and `ORDER BY`: compute and sort the result.

```sql
SELECT customer, COUNT(*) AS orders, SUM(total) AS total
FROM orders
WHERE status = 'paid'
GROUP BY customer
HAVING COUNT(*) >= 2
ORDER BY total DESC, customer;
```

:::callout[Classic mistake]{type="warning"}
Putting `COUNT(*) >= 2` in the `WHERE` does not work: when the `WHERE` runs, the groups do not exist yet. Conditions on aggregates always go in `HAVING`.
:::

In the practice you will summarize paid orders per customer. The test data changes on every submission and includes customers with a single order and orders with other statuses.
