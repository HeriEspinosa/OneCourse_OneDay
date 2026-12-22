---
title: Combine tables with INNER and LEFT JOIN
slug: combine-tables-with-join
objective: Join related tables with INNER JOIN and LEFT JOIN while grouping by primary key to preserve unmatched rows.
minutes: 55
---

## Real-world situation

You work on the Customer Success analytics team at a B2B retail platform. Leadership asks for a monthly report of **every** registered account (`customers`) alongside their count of **paid** orders and total paid revenue, specifically to reach out to inactive accounts (0 paid orders) before they churn. The first draft runs `LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'paid'`. When opened, 380 customers with no orders and 45 accounts with only cancelled orders are missing: placing a right-table filter in `WHERE` silently turned the `LEFT JOIN` into an `INNER JOIN` and hid the exact at-risk accounts you needed to find.

## The concept

Normalized relational databases avoid duplicating data inside a single giant table: each entity lives in its own table (`customers`, `orders`) connected through **primary keys** (`customers.id`) and **foreign keys** (`orders.customer_id`). The **`JOIN`** clause reconnects those tables at query time:

- **`INNER JOIN`** (or simply `JOIN`): returns only row pairs matching in both tables. Any customer without matching orders vanishes.
- **`LEFT JOIN`** (or `LEFT OUTER JOIN`): retains **every** row from the left table (`customers`). When no match exists in the right table (`orders`), PostgreSQL keeps the customer row and fills all `orders` columns with `NULL`.

When combining `LEFT JOIN` with filtering and aggregation, three rules separate reliable analytics from silent bugs:

1. **Put right-table filters in `ON`, not `WHERE`:** writing `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'` keeps every customer even if they have zero orders or only cancelled ones. Writing `WHERE o.status = 'paid'` eliminates every unmatched row where `o.status IS NULL`, turning `LEFT JOIN` back into `INNER JOIN`.
2. **Count with `COUNT(o.id)`, never `COUNT(*)`:** after a `LEFT JOIN`, a customer with no orders still emits **one** row where `o.id` is `NULL`. `COUNT(*)` wrongly reports `1`; `COUNT(o.id)` ignores `NULL` and accurately reports `0`.
3. **Always group by primary key (`GROUP BY c.id, c.name`):** two distinct customers can share the exact same name ("Ana" in Lima and "Ana" in Quito). Grouping by `c.name` alone silently merges both customers' totals into one row.

## Worked example

Consider these two related tables:

```sql
CREATE TABLE customers (
  id   int PRIMARY KEY,
  name text NOT NULL,
  city text NOT NULL
);

CREATE TABLE orders (
  id          int PRIMARY KEY,
  customer_id int NOT NULL,
  total       numeric(10,2) NOT NULL,
  status      text NOT NULL -- 'paid' | 'cancelled'
);
```

Sample rows:

| customers (`id`, `name`, `city`) | orders (`id`, `customer_id`, `total`, `status`) |
|---|---|
| `(1, 'Ana', 'Lima')` | `(10, 1, 120.00, 'paid')` |
| `(2, 'Ana', 'Quito')` | `(11, 1, 80.00, 'paid')` |
| `(3, 'Luis', 'Bogota')` | `(12, 2, 50.00, 'cancelled')` |
| `(4, 'Marta', 'CDMX')` | `(13, 99, 500.00, 'paid')` *(orphan)* |

Notice all four real-world edge cases: Ana `1` has 2 paid orders; Ana `2` (same name) has 1 cancelled order; Luis and Marta have no orders; and order `13` points to nonexistent customer `99`.

```sql
SELECT
  c.id,
  c.name,
  COUNT(o.id) AS paid_orders,
  COALESCE(SUM(o.total), 0) AS paid_total
FROM customers c
LEFT JOIN orders o
  ON o.customer_id = c.id
 AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY paid_total DESC, c.id ASC;
```

Exact output:

| id | name | paid_orders | paid_total |
|---|---|---|---|
| 1 | Ana | 2 | 200.00 |
| 2 | Ana | 0 | 0 |
| 3 | Luis | 0 | 0 |
| 4 | Marta | 0 | 0 |

`COALESCE(SUM(o.total), 0)` turns `NULL` into `0` for accounts without paid purchases, `COUNT(o.id)` yields an exact `0` for unmatched rows, both Anas stay separate, and orphan order `99` never pollutes the customer roster.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Filtering the right table in `WHERE` after a `LEFT JOIN` (`WHERE o.status = 'paid'`) | Output row count drops below `SELECT COUNT(*) FROM customers` | Move the right-table predicate into `ON`: `ON o.customer_id = c.id AND o.status = 'paid'` |
| Using `COUNT(*)` on a `LEFT JOIN` to count child rows | Customers without orders show `1` order and `0` total | Use `COUNT(o.id)` (a `NOT NULL` right-table column) so unmatched rows count as `0` |
| Grouping only by `c.name` | Different customers with the same name collapse into one combined row | Always include the primary key: `GROUP BY c.id, c.name` |
| Joining two one-to-many child tables in parallel (`customers` + `orders` + `returns`) | `SUM(o.total)` multiplies by each customer's return count (fan-out) | Aggregate each child table independently (via subqueries or CTEs) before joining |
| Omitting table aliases when both tables have an `id` column | PostgreSQL throws `column reference "id" is ambiguous` | Assign concise aliases (`c`, `o`) and qualify every column (`c.id`, `o.id`) |

## Professional judgment

Before shipping any `JOIN`, run a **three-question cardinality check**:

1. **Does my row count match expectations?** If the output should have one row per customer, its row count must exactly equal `SELECT COUNT(*) FROM customers`.
2. **Are zeros preserved accurately?** Check one customer with no orders and one with only excluded (`cancelled`) orders: both must appear with `0` orders and `0` revenue.
3. **Did any sum inflate?** Compare the grand total of `paid_total` against `SELECT SUM(total) FROM orders WHERE status = 'paid'` (accounting for orphans): if your join total is higher, you have a fan-out multiplication bug.

Favor `LEFT JOIN` over `RIGHT JOIN`: keeping the primary driving table in `FROM` and reading strictly left-to-right keeps multi-table queries far easier for teammates to audit and maintain.

## Checklist

- [ ] Selected `LEFT JOIN` whenever unmatched rows must be retained, and `INNER JOIN` only when both sides must match.
- [ ] Placed right-table filtering conditions inside `ON` so `LEFT JOIN` is not converted into `INNER JOIN`.
- [ ] Counted child matches with `COUNT(o.id)` and defaulted empty sums to zero with `COALESCE(SUM(o.total), 0)`.
- [ ] Grouped by primary key (`c.id, c.name`) to keep customers with identical names separate.
- [ ] Qualified every column with table aliases and verified there is no row multiplication.

:::callout[Key takeaway]{type="key"}
In a `LEFT JOIN`, right-table filters belong in `ON`, child counts use `COUNT(child.id)`, and grouping always includes the primary key—preserving true zeros without losing or merging accounts.
:::
