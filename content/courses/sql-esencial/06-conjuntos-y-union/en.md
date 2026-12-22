---
title: Combine result sets with UNION and EXCEPT
slug: sets-and-union
objective: Combine and compare compatible result sets with UNION ALL, UNION, and EXCEPT while keeping or removing duplicates intentionally.
minutes: 50
---

## Real-world situation

You work as a data analyst at a retail chain running two legacy point-of-sale systems: online checkout writes to `web_sales`, while brick-and-mortar stores write to `store_sales`. At end of day, treasury asks for a single consolidated list of completed sales across both channels showing channel (`'web'` or `'store'`), `sku`, and `amount`. A developer stitches both queries together using `UNION`. That week stores sell 140 identical headphones at the exact same price (`SKU-104`, $79.90), yet the consolidated report prints only **one**: `UNION` silently deleted 139 valid sales with identical column values, leaving an $11,000 reconciliation gap.

## The concept

While **`JOIN`** combines tables **horizontally** (attaching columns from another table onto the same row), **set operators** combine the outputs of two or more `SELECT` queries **vertically** (stacking or comparing rows):

| Operator | What it returns | Removes duplicates? |
|---|---|---|
| **`UNION ALL`** | Every row from query A followed by every row from query B | **No** (keeps all rows as-is; faster) |
| **`UNION`** | Rows from A and B with exact duplicate rows collapsed | **Yes** (forces a sort or hash deduplication) |
| **`INTERSECT`** | Only rows appearing in both A and B | **Yes** (unless `INTERSECT ALL`) |
| **`EXCEPT`** | Rows in A that do **not** appear in B (great for gap audits) | **Yes** (unless `EXCEPT ALL`) |

To combine queries with a set operator in PostgreSQL, every branch must follow three structural rules:

1. **Equal column count** across every `SELECT`.
2. **Compatible data types by position** (column 1 with column 1, column 2 with column 2, and so on).
3. **Output names and final sorting:** the **first `SELECT`** sets the output column names, and a single **`ORDER BY`** at the very end sorts the combined output (never place a bare `ORDER BY` in the middle of a branch).

Adding a constant source label (`'web' AS channel`, `'store' AS channel`) is also standard practice so every row keeps its origin after consolidation.

## Worked example

Consider `web_sales` and `store_sales`:

```sql
CREATE TABLE web_sales (
  id     int PRIMARY KEY,
  sku    text NOT NULL,
  amount numeric(10,2) NOT NULL,
  status text NOT NULL -- 'completed' | 'cancelled'
);

CREATE TABLE store_sales (
  id     int PRIMARY KEY,
  sku    text NOT NULL,
  amount numeric(10,2) NOT NULL,
  status text NOT NULL -- 'completed' | 'returned'
);
```

Sample rows:

| web_sales (`id`, `sku`, `amount`, `status`) | store_sales (`id`, `sku`, `amount`, `status`) |
|---|---|
| `(1, 'SKU-104', 80.00, 'completed')` | `(1, 'SKU-104', 80.00, 'completed')` |
| `(2, 'SKU-200', 150.00, 'cancelled')` | `(2, 'SKU-104', 80.00, 'completed')` |
| `(3, 'SKU-305', 45.00, 'completed')` | `(3, 'SKU-500', 120.00, 'returned')` |

Notice that `store_sales` contains **two separate completed transactions** (`id = 1` and `id = 2`) with the same `sku` (`SKU-104`) and `amount` (`80.00`). To consolidate the daily ledger without losing any transaction, use **`UNION ALL`**:

```sql
SELECT 'web' AS channel, sku, amount
FROM web_sales
WHERE status = 'completed'
UNION ALL
SELECT 'store' AS channel, sku, amount
FROM store_sales
WHERE status = 'completed'
ORDER BY amount DESC, channel ASC, sku ASC;
```

Exact output:

| channel | sku | amount |
|---|---|---|
| store | SKU-104 | 80.00 |
| store | SKU-104 | 80.00 |
| web | SKU-104 | 80.00 |
| web | SKU-305 | 45.00 |

Using `UNION` instead of `UNION ALL` would have collapsed the two `store | SKU-104 | 80.00` rows into one, erasing $80.00 from daily revenue.

By contrast, if merchandising asks "which SKUs sold online but **never** in stores?", use **`EXCEPT`**:

```sql
SELECT sku FROM web_sales WHERE status = 'completed'
EXCEPT
SELECT sku FROM store_sales WHERE status = 'completed';
-- Returns: SKU-305
```

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Defaulting to `UNION` on transactional ledgers | Revenue drops whenever two customers buy the same SKU at the same price | Default to `UNION ALL`; use `UNION` only when deduplication is explicitly required |
| Placing `ORDER BY` before `UNION ALL` | PostgreSQL throws `syntax error at or near "UNION"` | Put one `ORDER BY` at the very end using the first `SELECT`'s column names |
| Putting `WHERE` only on the second branch assuming it filters everything | `cancelled` rows from the first table leak into the consolidated output | Remember each `SELECT` branch is independent and needs its own `WHERE` predicate |
| Misaligning columns (`sku, amount` on top vs `amount, sku` below) | Type mismatch error, or silent data corruption when both columns are `text` | Match exact column order, compatible types, and meaning in every branch |
| Using `UNION` when branches are already disjoint | Slow query plans showing unnecessary `HashAggregate` or `Unique` nodes | Use `UNION ALL` to skip expensive full-result deduplication |

## Professional judgment

The data-engineering rule of thumb is simple: **default to `UNION ALL`, and explicitly justify every `UNION`**. `UNION ALL` is both safer for financial and event data (never discarding repeated transactions) and substantially faster because PostgreSQL streams rows straight through without building a sort or hash deduplication step in memory.

When should you intentionally pick `UNION` or `EXCEPT`?
- **`UNION`**: when compiling a deduplicated master list of entities from multiple sources (such as merging newsletter subscribers and checkout buyers into one unique email audience).
- **`EXCEPT`**: when auditing discrepancies between systems or migrations (such as finding catalog SKUs that never sold during a quarter)—keeping in mind that `EXCEPT` is **asymmetric**: `A EXCEPT B` differs from `B EXCEPT A`.

## Checklist

- [ ] Chose `UNION ALL` to keep identical transactions and reserved `UNION` strictly for intentional deduplication.
- [ ] Verified every branch has the exact same column count, position order, and compatible types.
- [ ] Applied the required `WHERE` filter independently to **every** `SELECT` branch.
- [ ] Tagged row origins cleanly with constant labels (`'web' AS channel`, `'store' AS channel`) named in the first `SELECT`.
- [ ] Placed a single deterministic `ORDER BY` at the end of the combined query.

:::callout[Key takeaway]{type="key"}
`JOIN` widens rows by matching columns; `UNION ALL`, `UNION`, and `EXCEPT` stack or compare result sets vertically. Default to `UNION ALL` so you never drop valid rows or pay for unnecessary deduplication.
:::
