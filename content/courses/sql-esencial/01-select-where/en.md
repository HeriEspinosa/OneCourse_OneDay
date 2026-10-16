---
title: Filter with SELECT and WHERE
slug: select-and-where
objective: Query a table and filter its rows with SELECT, WHERE and ORDER BY.
minutes: 40
---

## A table is a spreadsheet with rules

A database stores information in **tables**: rows (each order, each customer) and columns (id, customer, total). Unlike a spreadsheet, every column has a fixed **type**, and the database guarantees the data respects it. **SQL** is the language for asking those tables questions.

```sql
SELECT id, customer, total
FROM orders;
```

`SELECT` says **which columns** you want and `FROM` says **from which table**. The result of a query is also a table.

## WHERE: only the rows that match a condition

```sql
SELECT id, customer, total
FROM orders
WHERE status = 'paid' AND total > 100;
```

- Text goes in **single quotes**: `'paid'`.
- Combine conditions with `AND` (all must hold) and `OR` (one is enough).
- `>` excludes the boundary; `>=` includes it. That detail changes the result, and the test data will check it.

## ORDER BY: order is not an accident

Without `ORDER BY`, the database returns rows **in whatever order suits it**, which may change from one day to the next.

```sql
ORDER BY total DESC, id
```

`DESC` sorts from highest to lowest. The second column breaks ties: if two orders have the same total, they are sorted by id. Breaking ties is what makes a query **deterministic**.

:::callout[Think in sets, not loops]{type="key"}
In SQL you don't walk through rows one by one: you describe **which** rows you want and the database decides **how** to find them. That is why a good query reads almost like a sentence.
:::

In the practice you will write a query on the `orders` table. It will be tested against several randomly generated tables, with totals right on the boundary and different statuses, so only a correct query always works.
