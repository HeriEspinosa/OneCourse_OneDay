---
title: 'Star schema: facts, dimensions, and grain'
slug: star-schema-facts-dimensions-grain
objective: Design queries over a star schema respecting the fact table grain to prevent fan-out duplication.
minutes: 45
---

## Why the star schema remains the standard

Transactional databases (OLTP) are normalized to third normal form to prevent write anomalies. In analytics (OLAP), that layout forces queries to chain dozens of expensive, brittle joins. **Kimball dimensional modeling** solves this with a **star schema**: a central **fact table** holding measurable business events, surrounded by denormalized **dimension tables** that provide descriptive context.

Unlike a snowflake schema—which normalizes dimensions into sub-tables—a star schema keeps a single `JOIN` hop between facts and each dimension. That keeps SQL readable, makes BI semantic layers predictable, and reduces the chance of multiplying rows by mistake.

| Trait | Fact table (`fct_`) | Dimension table (`dim_`) |
|---|---|---|
| **Purpose** | Record business events or measurements | Describe who, what, where, and when |
| **Key columns** | Surrogate foreign keys + numeric measures | Surrogate key (`_sk`), natural key, and attributes |
| **Typical volume** | Millions to billions of narrow rows | Hundreds to millions of wide rows |
| **Change pattern** | Appends continuously as events happen | Updates periodically when attributes change |

## Declaring the grain and classifying measures

The **grain** states in one exact sentence what a single row of a fact table represents—for instance, *one product line item inside an order*, never a vague label like *sales*. Every measure in that table must match the declared grain. Storing order-level shipping fees inside a line-item table causes `SUM(shipping_fee)` to multiply the fee by the number of items in the order.

Measures also fall into three aggregation categories:

- **Additive:** safely summed across every dimension (`units`, `net_amount`).
- **Semi-additive:** summed across stores or accounts, but not across dates (`account_balance`, `on_hand_stock`).
- **Non-additive:** ratios and percentages (`margin_pct`, `unit_price`); never average precomputed ratios—sum numerator and denominator first, then divide.

## Conformed dimensions and surrogate keys

A **conformed dimension** (`dim_products`, `dim_stores`, `dim_date`) is shared across multiple business processes—such as sales, returns, and inventory—so metrics reconcile cleanly across departments. Its **surrogate keys** (`product_sk`, `store_sk`), generated as sequential integers or deterministic hashes in ELT, isolate the warehouse from ERP key reuse and unlock historical tracking.

## The fan-out trap and safe drill-across queries

The **fan-out trap** happens when a join multiplies rows in a fact table because the joined side is not unique on the join key. The most common cause is joining two fact tables directly when they share a many-to-many relationship on the same dimensions (for example, joining `fact_sales` to `fact_returns` on product and store).

- **✗ Anti-pattern:** joining `fact_sales` directly to `fact_returns` before grouping silently inflates both gross revenue and return totals.
- **✓ Safe pattern (drill-across):** pre-aggregate each fact table in its own CTE at the shared grain of the conformed dimensions, then join the aggregated results.

```sql
WITH sales AS (
  SELECT s.region, p.category, SUM(f.net_amount) AS gross_revenue
  FROM fact_sales f
  JOIN dim_stores s   ON s.store_sk   = f.store_sk
  JOIN dim_products p ON p.product_sk = f.product_sk
  GROUP BY s.region, p.category
),
returns AS (
  SELECT s.region, p.category, SUM(r.amount) AS returned_amount
  FROM fact_returns r
  JOIN dim_stores s   ON s.store_sk   = r.store_sk
  JOIN dim_products p ON p.product_sk = r.product_sk
  GROUP BY s.region, p.category
)
SELECT s.region, s.category, s.gross_revenue,
       COALESCE(r.returned_amount, 0) AS returned_amount
FROM sales s
LEFT JOIN returns r
  ON r.region = s.region AND r.category = s.category;
```

:::callout[Golden rule of grain]{type="key"}
After joining a fact table to its dimensions, the total row count of the fact table must remain unchanged. If the count increases, you have introduced a fan-out trap on one of your join keys.
:::
