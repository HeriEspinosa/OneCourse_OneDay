---
title: Incremental models and SCD Type 2
slug: incremental-models-and-scd-type-2
objective: Build idempotent incremental loads with watermarks and accurate point-in-time joins over Slowly Changing Dimensions (SCD Type 2).
minutes: 50
---

## When to use incremental models in dbt

Rebuilding a hundred-million-row fact table from scratch on every run drives up warehouse cost and latency. With `materialized='incremental'`, dbt builds the full table on the first run (or with `--full-refresh`) and processes only new or changed rows on later runs inside `{% if is_incremental() %}`.

Do not make every model incremental: if a table rebuilds in a few seconds, `table` avoids the operational overhead of late-arriving data, deletes, and schema evolution. When an incremental model's columns change in production, set `on_schema_change` explicitly (`'fail'` to guard strict contracts, `'append_new_columns'` or `'sync_all_columns'` to evolve columns automatically) and run `dbt run --full-refresh` whenever a business-logic change requires recomputing full history.

## Incremental strategies

Picking the wrong write strategy corrupts metrics on the first automatic retry from your orchestrator:

| Strategy | How it writes | Main risk | When to use it |
|---|---|---|---|
| `append` | Inserts rows without checking existing ones | Duplicates rows on retries | Strictly immutable event logs with no re-runs |
| `merge` | Upserts by `unique_key` (SQL `MERGE`) | Expensive scans without `incremental_predicates` | Default for mutable facts (PG 15+, Snowflake, BigQuery) |
| `delete+insert` | Deletes matching `unique_key` rows, then inserts | Lock contention on huge batches | Simple transactional alternative when `MERGE` is awkward |

## Watermarks and late-arriving data

Filtering strictly with `WHERE updated_at > (SELECT MAX(updated_at) FROM {{ this }})` drops **late-arriving data**: events generated yesterday that land today due to mobile offline sync, pipeline retries, or retroactive billing fixes.

The standard safeguard pairs a **lookback window**—for instance, subtracting three days from the watermark—with a `unique_key` and `merge` or `delete+insert`. Reprocessing the trailing window captures late updates without ever duplicating previously loaded rows.

```sql
{{ config(
    materialized='incremental',
    unique_key='sale_id',
    incremental_strategy='merge'
) }}

SELECT sale_id, customer_id, sale_date, amount, updated_at
FROM {{ ref('stg_erp__sales') }}
{% if is_incremental() %}
WHERE updated_at >= (
  SELECT MAX(updated_at) - INTERVAL '3 days' FROM {{ this }}
)
{% endif %}
```

## Slowly Changing Dimensions (SCD Type 2)

When a customer upgrades from `starter` to `pro`, overwriting their row (**SCD Type 1**) retroactively attributes past purchases to the new tier. An **SCD Type 2** dimension preserves history: it closes the prior version with a `valid_to` date and inserts a new row with a fresh surrogate key (`customer_sk`), `valid_from` equal to the transition date, and `valid_to IS NULL` for the active version. In dbt, **`dbt snapshots`** automates this pattern (`timestamp` strategy preferred over `check`).

## Point-in-time joins without fan-out

- **✗ Anti-pattern:** using `s.sale_date BETWEEN d.valid_from AND d.valid_to`. Because `BETWEEN` is inclusive on both ends, any sale on the exact transition date matches both the old and new versions (duplicating the fact), and active rows where `valid_to IS NULL` are silently dropped.
- **✓ Safe pattern (half-open interval `[valid_from, valid_to)`):**

```sql
SELECT s.sale_id, d.customer_sk, s.sale_date, d.segment, s.amount
FROM fact_sales s
JOIN dim_customers_scd2 d
  ON d.customer_id = s.customer_id
 AND s.sale_date >= d.valid_from
 AND (s.sale_date < d.valid_to OR d.valid_to IS NULL);
```

:::callout[Always design for idempotency]{type="tip"}
Running an incremental model twice in a row must leave the target table in the exact same state. Without a `unique_key` and lookback window, the first retry or late event silently skews your numbers.
:::
