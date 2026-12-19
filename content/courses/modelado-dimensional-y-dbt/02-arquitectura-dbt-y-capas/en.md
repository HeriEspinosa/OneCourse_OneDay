---
title: dbt v2/Fusion architecture and ELT layers
slug: dbt-v2-fusion-architecture-and-elt-layers
objective: Structure ELT projects in dbt v2/Fusion by choosing the right layer, dependency macro, and materialization for each model.
minutes: 45
---

## From ETL to governed ELT with dbt

In a modern **ELT** pipeline, ingestion tools load raw data into the warehouse untouched. **dbt** (*data build tool*) owns the **T** (transformation) by running Git-versioned SQL like software engineering: each `.sql` file defines a `SELECT` model that dbt materializes as a view or table in topological order across its dependency graph (**DAG**).

## dbt Core v2.0 and the Rust Fusion engine

By late 2026, **dbt Core v2.0** integrates the **Fusion** engine—rewritten in **Rust** under **Apache 2.0**—with built-in support for DuckDB and major warehouses (PostgreSQL, Snowflake, BigQuery, Databricks, and Redshift).

The key engineering leap over the legacy Python engine is **dialect-aware static SQL analysis**: Fusion parses compiled SQL locally before touching the warehouse, catching missing columns, type mismatches, and broken references in milliseconds without burning cloud compute or waiting for runtime failures.

## The three project layers

Separating concerns keeps business rules out of duplicate queries and keeps the DAG readable as teams scale:

| Layer | Prefix | Primary job | Allowed inputs | Typical materialization |
|---|---|---|---|---|
| **Staging** | `stg_` | 1:1 cleanup per raw table: renaming, casting, and timezones | Only `source()` | `view` |
| **Intermediate** | `int_` | Complex joins, deduplication, and reusable pre-aggregations | Only `ref()` | `ephemeral` or `view` |
| **Marts** | `fct_`, `dim_` | Star schema ready for BI, metrics, and downstream consumers | Only `ref()` | `table` or `incremental` |

Keep cross-system joins and KPI rules out of **staging**: each staging model mirrors one raw table cleanly. Use **intermediate** to hold shared multi-table logic so marts never duplicate subqueries.

## `source()` and `ref()`: the DAG as a contract

Never hardcode physical table names (`FROM raw.orders` or `FROM analytics.stg_orders`):

- **`source('erp', 'orders')`** reads raw tables declared in YAML, decouples physical database and schema names, and enables freshness checks (`freshness`).
- **`ref('stg_erp__orders')`** links internal models, builds the automatic DAG, and resolves schemas dynamically across environments (`dev`, `ci`, `prod`).

```sql
{{ config(materialized='table') }}

WITH orders AS (
  SELECT * FROM {{ ref('stg_erp__orders') }}
),
payments AS (
  SELECT * FROM {{ ref('int_payments_by_order') }}
)
SELECT o.order_id, o.customer_sk, o.order_date,
       COALESCE(p.total_paid, 0) AS total_paid
FROM orders o
LEFT JOIN payments p ON p.order_id = o.order_id
```

## Choosing the right materialization

- **`view`:** zero storage cost and always fresh; ideal in `staging`, slow when deeply stacked over heavy joins.
- **`ephemeral`:** compiled as a CTE inside downstream models with no physical database object; handy for internal helper logic no one queries directly.
- **`table`:** fast reads for BI dashboards; rebuilt from scratch on every run.
- **`incremental`:** inserts or updates only new rows in massive fact tables; requires idempotent design.

**✗ Anti-pattern:** querying `source()` directly inside three marts and repeating status mapping three times. **✓ Safe pattern:** clean once in `stg_erp__orders` and reference it with `ref()`.

:::callout[Static analysis is not data quality testing]{type="info"}
The Fusion engine catches syntax, column, and type errors before executing SQL, but it cannot tell whether the ERP duplicated an order or left an orphan foreign key—that is what data tests and contracts cover next.
:::
