---
title: Combine tables with JOIN
slug: combine-tables-with-join
objective: Combine two related tables with JOIN without losing the rows that have no matches.
minutes: 45
---

## Data lives in several tables

A well-designed database does not repeat information: customers live in one table and orders in another. Each order stores its customer's **id** (`customer_id`), a reference to the `customers` table. To answer "how much did each customer buy?" you need to **join** both tables.

```sql
SELECT c.name, o.total
FROM customers c
JOIN orders o ON o.customer_id = c.id;
```

`c` and `o` are **aliases**: short names so you don't repeat each table name. The `ON` condition says how the rows relate.

## INNER JOIN and LEFT JOIN

- `JOIN` (or `INNER JOIN`) returns only the combinations that match. **A customer without orders disappears from the result.**
- `LEFT JOIN` keeps **all** rows from the table on the left. If a customer has no orders, their `orders` columns arrive as `NULL`.

```sql
SELECT c.name, COALESCE(SUM(o.total), 0) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name;
```

`COALESCE(x, 0)` returns `0` when `x` is `NULL`: that way a customer with no purchases shows a total of 0 instead of nothing.

:::callout[Group by the key, not the name]{type="warning"}
Two different customers can share a name. If you group only by `name`, you would add up both customers' orders as if they were one person. Group by `c.id` (the key) and display the name.
:::

## How to check your JOIN

Before calling a query done, ask yourself three questions: does each customer appear exactly once? Do customers without orders appear? What happens to orders from a customer that does not exist? The practice test data includes all three cases.
