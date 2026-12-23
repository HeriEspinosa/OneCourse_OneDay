---
title: Incremental models and SCD Type 2
slug: incremental-models-and-scd-type-2
objective: Build idempotent incremental loads with watermarks and accurate point-in-time joins over Slowly Changing Dimensions (SCD Type 2).
minutes: 50
---

## The real-world situation

Álvaro is a data engineer at a software subscription platform. The billing events table had 900 million rows and was fully rebuilt every night: three hours of compute and a *warehouse* bill that grew every month. To save money, someone made it incremental, filtering by the latest date already loaded. Two weeks later, finance found that payments corrected late by the gateway were missing, and that an orchestrator retry had duplicated a whole day of events.

At the same time, the product team asked how much revenue came from "pro" plan customers at the time of each purchase. The customer dimension was overwritten, so a customer who had moved from "basic" to "pro" appeared as "pro" on all of their old purchases. History was missing and so was idempotency.

## The concept

### When to use incremental models

With `materialized='incremental'`, dbt builds the full table the first time (or with `--full-refresh`) and on later runs processes only new or changed rows inside the `{% if is_incremental() %}` block. Do not make everything incremental: if a table rebuilds in seconds, `table` avoids handling late data, deletes and schema changes.

When an incremental table changes columns, set `on_schema_change` (`fail` to protect strict contracts, `append_new_columns` or `sync_all_columns` to propagate them) and use `--full-refresh` when a logic change requires recomputing history.

### Incremental strategies

| Strategy | How it writes | Main risk | When to use it |
|---|---|---|---|
| `append` | Inserts without checking existing rows | Duplicates if the run repeats | Immutable records with no retries |
| `merge` | *Upsert* by `unique_key` | Large scans without `incremental_predicates` | Facts that change |
| `delete+insert` | Deletes by `unique_key` and reinserts | Locks if the batch is large | A simple alternative when `MERGE` does not suit |

Only `merge` and `delete+insert` with a `unique_key` are **idempotent**: running twice leaves the table the same.

### Watermarks and late data

Filtering with `actualizado_en > MAX(actualizado_en)` leaves out **late data**: yesterday's events arriving today because of delays or corrections. The standard defense combines a **lookback window** (subtracting, say, three days from the watermark) with a `unique_key` and an idempotent strategy: the recent window is reprocessed without duplicating anything.

### Slowly changing dimensions (SCD Type 2)

Overwriting the customer row (**SCD Type 1**) reassigns past purchases to the new plan. An **SCD Type 2** keeps history: it closes the previous version with `valido_hasta` and inserts a new row with another surrogate key, `valido_desde` set to the change date and `valido_hasta` `NULL` on the current version. In dbt, **snapshots** automate this pattern; the `timestamp` strategy is preferable to `check` when the source has a reliable update column.

### The point-in-time join without fan-out

Using `BETWEEN valido_desde AND valido_hasta` includes both ends: a sale on the exact change day matches both the old and the new version, and current versions with a `NULL` `valido_hasta` are lost. The correct pattern uses the half-open interval `[valido_desde, valido_hasta)`.

## Worked example

Álvaro rewrote the events model with `merge`, `unique_key` and a three-day window:

```sql
{{ config(
    materialized='incremental',
    unique_key='venta_id',
    incremental_strategy='merge'
) }}

SELECT venta_id, cliente_id, fecha_venta, importe, actualizado_en
FROM {{ ref('stg_erp__ventas') }}
{% if is_incremental() %}
WHERE actualizado_en >= (
  SELECT MAX(actualizado_en) - INTERVAL '3 days' FROM {{ this }}
)
{% endif %}
```

Idempotency was checked by running the model twice in a row and comparing row count and total amount: identical. Late-corrected payments arrived on the next run. Nightly cost fell from three hours to twelve minutes.

Next came a customer *snapshot* with the `timestamp` strategy, and the product question was answered with a half-open join:

```sql
SELECT v.venta_id, d.cliente_sk, v.fecha_venta, d.segmento, v.importe
FROM hechos_ventas v
JOIN dim_clientes_scd2 d
  ON d.cliente_id = v.cliente_id
 AND v.fecha_venta >= d.valido_desde
 AND (v.fecha_venta < d.valido_hasta OR d.valido_hasta IS NULL);
```

Each sale was matched to exactly one customer version. "Pro" plan revenue fell 11% compared with the previous report, which had credited the new plan with purchases made on the old one.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| `append` with orchestrator retries | Duplicated days | `merge` or `delete+insert` with `unique_key` |
| A watermark with no lookback window | Lost late data | Reprocess the last few days idempotently |
| Incremental everything by default | Complexity without benefit | `table` if rebuilding is cheap |
| Overwriting dimensions that need history | Facts attributed to current attributes | SCD Type 2 with *snapshots* |
| `BETWEEN` in the point-in-time join | Duplicates on the change day and lost current rows | A half-open interval with `NULL` as open |

## Professional judgment

Design every incremental load so that repeating it is harmless: orchestrators retry and data arrives late. If you cannot run the model twice in a row without changing the result, it is not ready for production.

Decide which attributes need history by asking which reports use them over time. Not every attribute deserves SCD Type 2; those that segment revenue, prices or permissions almost always do.

## Checklist

- [ ] I use incremental only where a full rebuild is expensive.
- [ ] Each incremental model has a `unique_key` and an idempotent strategy.
- [ ] The watermark includes a lookback window.
- [ ] `on_schema_change` is a deliberate choice.
- [ ] Attributes that need history use SCD Type 2.
- [ ] Point-in-time joins use half-open intervals.
- [ ] I check idempotency by running twice.

:::callout[Key idea]{type="key"}
A correct incremental model is idempotent: a `unique_key`, a `merge` or `delete+insert` strategy and a lookback window for late data. To analyze over time, keep history with SCD Type 2 and join it with a half-open interval.
:::
