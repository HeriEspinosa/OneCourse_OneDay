---
title: Rankings and top-N per group with window functions
slug: window-functions
objective: Calculate rankings and top-N per group using SQL window functions ROW_NUMBER, RANK, and DENSE_RANK.
minutes: 55
---

## Real-world situation

At quarterly close, sales leadership asks for **exactly one top deal per sales rep**: their highest-amount sale along with the invoice `id` so operations can audit it in the CRM. Writing `GROUP BY seller` with `MAX(amount)` returns the peak number, yet the moment you add `id` to `SELECT`, PostgreSQL rejects the query because `GROUP BY` collapses rows and loses which specific deal produced that maximum.

Joining back on `MAX(amount)` creates an even subtler bug: when Luis closes two tied deals at `300`, the query outputs **two** rows for Luis and commission payouts double-count him. The SQL feature built specifically for rankings and top-N per group without collapsing rows is **window functions (`ROW_NUMBER`, `RANK`, `DENSE_RANK`)**.

## The concept

A **window function** evaluates across a set of related rows (**the window**, specified inside `OVER (...)`) **without collapsing the original rows** the way `GROUP BY` does. Every row keeps all of its detail columns (`id`, `seller`, `amount`) while gaining a computed ranking column over its partition.

Two clauses inside `OVER` govern ranking behavior:

- **`PARTITION BY column`:** splits the table into independent groups (for example, an independent leaderboard per `seller`). Omitting it treats the entire table as one single partition.
- **`ORDER BY expression`:** defines row order inside each partition before assigning ranks.

Three standard ranking functions exist, differing purely in **how they treat ties** (consider amounts `300, 300, 150`):

| Function | Ranks for `300, 300, 150` | When to choose it |
| --- | --- | --- |
| **`ROW_NUMBER()`** | `1, 2, 3` | You need **strictly 1 row** (or strictly *N*) per group, breaking ties via a deterministic key (`id ASC`) |
| **`RANK()`** | `1, 1, 3` | Tied entries share a rank and leave gaps like an Olympic podium |
| **`DENSE_RANK()`** | `1, 1, 2` | You want the "top 3 distinct scores" with no skipped rank numbers after a tie |

Because of SQL's logical execution order (`FROM → WHERE → GROUP BY → HAVING → SELECT/windows → ORDER BY`), **you cannot filter `ROW_NUMBER()` directly inside `WHERE`**. The standard pattern computes the rank inside a **CTE (`WITH`)** and filters `WHERE place = 1` (or `<= 3`) in the outer `SELECT`.

## Worked example

Let's retrieve every seller's highest-amount sale, breaking ties deterministically by lowest `id` and sorting the final report by `seller`:

```sql
WITH ranked_sales AS (
  SELECT
    seller,
    id,
    amount,
    ROW_NUMBER() OVER (
      PARTITION BY seller
      ORDER BY amount DESC, id ASC
    ) AS place
  FROM sales
)
SELECT
  seller,
  id,
  amount
FROM ranked_sales
WHERE place = 1
ORDER BY seller ASC;
```

Trace why every single clause matters in production:

1. `PARTITION BY seller` restarts rank numbering `1, 2, 3...` independently for Ana, Luis, and Sofia.
2. `ORDER BY amount DESC, id ASC` guarantees that when Luis has two tied sales of `300` (`id = 2` and `id = 4`), `id = 2` reliably receives `place = 1` regardless of physical disk layout.
3. Filtering `WHERE place = 1` outside the CTE delivers strictly one row per seller, and the final `ORDER BY seller ASC` locks output order deterministically (never assume window ordering survives into final presentation).

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Writing `WHERE ROW_NUMBER() OVER (...) = 1` in the same query | PostgreSQL raises `window functions are not allowed in WHERE` | Compute the window inside a CTE (`WITH`) and filter `WHERE place = 1` in the outer query |
| Omitting a tiebreaker inside `ORDER BY amount DESC` for `ROW_NUMBER()` | Output randomly switches between tied IDs across runs or after `VACUUM` | Always append a unique tiebreaker column (`ORDER BY amount DESC, id ASC`) |
| Using `RANK()` when stakeholders require strictly one row per seller | Two tied maximums both receive rank `1` and duplicate the seller | Use `ROW_NUMBER()` with an explicit tiebreaker whenever you need strictly 1 row per group |
| Forgetting `PARTITION BY seller` | Query returns just 1 row globally instead of 1 row per seller | Include `PARTITION BY` with the exact grouping key(s) |
| Assuming `ORDER BY` inside `OVER (...)` orders the final output | Rows appear out of order whenever the planner chooses parallel or hash steps | Always write an explicit outer `ORDER BY` clause on the final `SELECT` |

## Professional judgment

Whenever you choose among `ROW_NUMBER`, `RANK`, and `DENSE_RANK`, confirm **the business tie-breaking rule** first:
- For **deduplication** ("latest status per order", "single best deal per rep"), always pick **`ROW_NUMBER()`** with a unique tiebreaker.
- For **top-3 leaderboards** where every tied performer deserves recognition, pick **`DENSE_RANK()`** (or `RANK()` when gaps are desired).

As a PostgreSQL performance note, PostgreSQL also supports `DISTINCT ON (seller) ... ORDER BY seller, amount DESC, id` (covered in advanced PostgreSQL) for fast top-1 queries. Even so, **`ROW_NUMBER()` inside a CTE** is 100% ANSI SQL portable and extends effortlessly to top-3 or top-5 per group (`WHERE place <= 3`) without rewriting the query structure.

## Checklist

- [ ] You picked `ROW_NUMBER`, `RANK`, or `DENSE_RANK` based on the explicit business tie rule.
- [ ] `PARTITION BY` matches the exact entity you want ranked per group.
- [ ] `ROW_NUMBER()` includes a unique deterministic tiebreaker (`id ASC`) inside `OVER (ORDER BY ...)`.
- [ ] The window function runs inside a CTE before filtering `WHERE place = 1` (or `<= N`).
- [ ] The outer `SELECT` specifies an explicit final `ORDER BY`.

:::callout[Key takeaway]{type="key"}
Window functions rank rows **per partition without collapsing detail**: pair `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ..., id)` with a CTE to solve any top-N-per-group query cleanly and deterministically.
:::
