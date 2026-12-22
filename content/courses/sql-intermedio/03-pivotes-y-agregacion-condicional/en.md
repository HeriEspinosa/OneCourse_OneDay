---
title: Pivots and conditional aggregation with CASE and NULLIF
slug: pivots-conditional-aggregation
objective: Build pivoted summaries and safe ratios using SQL conditional aggregation with CASE and NULLIF.
minutes: 50
---

## Real-world situation

Finance asks for a monthly billing dashboard showing one row per region with three side-by-side metrics: total paid amount, total pending amount, and the **collection rate** (`paid / (paid + pending)` as a percentage), excluding voided invoices from the denominator. The previous analyst ran three separate queries, stitched them in a spreadsheet, and hit `#DIV/0!` errors every time a new region had only voided test invoices.

In production SQL you can produce all three metrics in **a single table scan** by combining **conditional aggregation (`SUM(CASE WHEN ...)`)** with **`NULLIF(..., 0)`** to guard every ratio against zero denominators.

## The concept

**Conditional aggregation** places a `CASE` expression inside an aggregate function (`SUM`, `COUNT`, `AVG`) so each output column summarizes a different slice of rows inside one `GROUP BY`:

```sql
SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_total
```

This turns categorical row values (`status`: `'paid'`, `'pending'`, `'void'`) into dedicated side-by-side **pivoted columns** using 100% standard ANSI SQL that runs identically across PostgreSQL, MySQL, SQL Server, BigQuery, and Snowflake.

The second pillar of every business ratio (conversion rate, collection rate, retention, gross margin) is **guarding denominators against zero** with **`NULLIF(denominator, 0)`**:

- `NULLIF(a, b)` returns `NULL` when `a = b`, and returns `a` otherwise.
- Writing `numerator / NULLIF(denominator, 0)` turns a zero denominator into a clean `NULL` instead of aborting the entire query with `ERROR: division by zero`.
- Wrapping the expression in `COALESCE(ROUND(..., 1), 0)` lets you explicitly decide whether zero-activity groups report `0` or `NULL`.

Finally, remember that PostgreSQL performs **integer division** (`1 / 3 = 0`) when both operands are integers. Multiplying by a decimal literal such as `100.0 * numerator` or casting with `::numeric` preserves fractional precision before rounding with `ROUND(..., 1)`.

## Worked example

Let's build the regional collections summary in standard SQL using `SUM(CASE WHEN ...)`, `NULLIF`, and `COALESCE`:

```sql
SELECT
  region,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_total,
  SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS pending_total,
  COALESCE(
    ROUND(
      100.0 * SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END)
      / NULLIF(SUM(CASE WHEN status IN ('paid', 'pending') THEN amount ELSE 0 END), 0),
      1
    ),
    0
  ) AS collection_rate_pct
FROM invoices
GROUP BY region
ORDER BY region;
```

Walk through how this handles tough real-world edge cases:

1. If the `'east'` region contains only `'void'` invoices, both `paid_total` and `pending_total` cleanly report `0` because of `ELSE 0` (omitting `ELSE 0` would leave `NULL`).
2. The denominator `SUM(CASE WHEN status IN ('paid', 'pending') ...)` equals `0`, so `NULLIF(..., 0)` turns it into `NULL`, avoiding a `division by zero` crash, and `COALESCE(..., 0)` outputs a crisp `0` for `collection_rate_pct`.
3. PostgreSQL scans `invoices` **only once**, avoiding the extra I/O and join bugs of three separate subqueries stitched with `LEFT JOIN`.

## Common mistakes and antipatterns

| Mistake | How to spot it | How to fix it |
| --- | --- | --- |
| Dividing directly without `NULLIF(..., 0)` | Query passes on sample data yet crashes in production when a region has zero valid invoices | Always guard every computed denominator with `NULLIF(denominator, 0)` |
| Omitting `ELSE 0` inside `SUM(CASE WHEN ...)` | Regions with no paid invoices return `NULL` instead of `0` and break downstream arithmetic | Always include `ELSE 0` in `SUM(CASE ...)` (whereas `COUNT(CASE ...)` intentionally omits `ELSE` or uses `ELSE NULL`) |
| Writing `COUNT(CASE WHEN status = 'paid' THEN 1 ELSE 0 END)` | `COUNT` counts **every** non-null value—including `0`—returning total row count | Count conditionally via `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `COUNT(CASE WHEN ... THEN 1 END)` |
| Multiplying two integer `COUNT` values by integer `100` (`100 * paid / total`) | Percentages truncate decimals (`33` instead of `33.3`) | Multiply by `100.0` or cast explicitly to `numeric` before dividing |
| Putting `WHERE status != 'void'` before `GROUP BY` when every region must appear | A region with only voided invoices vanishes completely from the summary table | Keep all rows in `FROM` and place status conditions inside `SUM(CASE WHEN ...)` |

## Professional judgment

Conditional aggregation is the right pattern whenever output pivot columns are **fixed and known upfront** (order statuses, quarters Q1–Q4, web/mobile/store channels, funnel stages). It replaces multi-way self-joins with a single pass over the table and stays portable across every major SQL engine.

When should you **avoid** pivoting in SQL? Whenever column names are **unbounded or dynamic** (one column per customer or per user-created tag)—SQL requires a fixed column schema before execution begins. In those cases, return tidy long-format rows (`region, month, amount`) and let your BI tool or frontend pivot dynamically. Note too that PostgreSQL offers an engine-specific `FILTER (WHERE ...)` syntax covered in advanced PostgreSQL; mastering standard `CASE WHEN` first ensures your analytical SQL works anywhere.

## Checklist

- [ ] Every pivoted sum uses `SUM(CASE WHEN ... THEN amount ELSE 0 END)` so empty buckets return `0` rather than `NULL`.
- [ ] Conditional counts use `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` or `COUNT(CASE WHEN ... THEN 1 END)`, never `COUNT` with `ELSE 0`.
- [ ] Every ratio denominator is wrapped in `NULLIF(..., 0)` to eliminate division-by-zero crashes.
- [ ] Percentages multiply by `100.0` (or cast to `numeric`) before rounding with `ROUND(..., 1)`.
- [ ] You tested groups containing only excluded statuses (such as voided invoices) to verify both rows and ratios behave cleanly.

:::callout[Key takeaway]{type="key"}
Pairing **`SUM(CASE WHEN ...)`** with **`NULLIF(denominator, 0)`** turns transactional tables into single-pass pivoted reports that are fast, portable, and immune to divide-by-zero failures.
:::
