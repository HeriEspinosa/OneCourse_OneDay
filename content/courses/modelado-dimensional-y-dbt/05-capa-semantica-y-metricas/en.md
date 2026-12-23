---
title: Semantic layer and governed metrics
slug: semantic-layer-and-governed-metrics
objective: Define metrics once in a semantic layer with entities, dimensions and measures so BI tools and AI agents compute the same figures.
minutes: 50
---

## The real-world situation

Irene is head of *analytics* at a handmade-goods *marketplace*. At the quarterly meeting, four teams presented four "revenue" figures: marketing included cancelled orders, finance subtracted payment fees, operations counted only shipped orders and the leadership dashboard included VAT. None of the figures was false; each answered a different definition written in a different tool.

To make it worse, the company had just connected an AI assistant to the database to answer natural-language questions. The assistant generated its own SQL and gave a fifth figure. Irene had to make "revenue" mean the same everywhere, for the AI too.

## The concept

### What a semantic layer is

A **semantic layer** defines business metrics **once**, as versioned code next to the models, and exposes them to every tool that consumes them: BI dashboards, spreadsheets, APIs and AI agents. Whoever asks for "net revenue by channel in March" does not write SQL; the layer generates the correct query from the definition.

In the dbt ecosystem, that layer is the **dbt Semantic Layer**, powered by **MetricFlow**. dbt Labs released MetricFlow under the **Apache 2.0** license in October 2025 and proposed it as the reference implementation of **Open Semantic Interchange (OSI)**, an initiative for different platforms to share metric definitions.

### The building blocks

A **semantic model** describes a dbt model (usually a *mart*) with three kinds of elements:

| Element | What it is | Example |
|---|---|---|
| **Entities** | Keys that let semantic models join | `pedido` (primary), `cliente` (foreign) |
| **Dimensions** | Attributes to group or filter by | `fecha_pedido` (time), `canal` (categorical) |
| **Measures** | Aggregations over columns | `SUM(importe_neto)`, `COUNT(pedido_id)` |

On top of measures you define **metrics** of several types: **simple** (one measure), **ratio** (one metric over another), **cumulative** (a sum over a time window), **derived** (expressions over other metrics) and **conversion** (the share of entities that go from one event to another).

```yaml
semantic_models:
  - name: pedidos
    model: ref('fct_pedidos')
    defaults:
      agg_time_dimension: fecha_pedido
    entities:
      - { name: pedido, type: primary, expr: pedido_id }
      - { name: cliente, type: foreign, expr: cliente_id }
    dimensions:
      - name: fecha_pedido
        type: time
        type_params: { time_granularity: day }
      - { name: canal, type: categorical }
    measures:
      - { name: importe_neto, agg: sum, expr: importe_neto }
      - { name: pedidos, agg: count, expr: pedido_id }

metrics:
  - name: ingresos_netos
    type: simple
    type_params: { measure: importe_neto }
  - name: numero_pedidos
    type: simple
    type_params: { measure: pedidos }
  - name: ticket_medio
    type: ratio
    type_params: { numerator: ingresos_netos, denominator: numero_pedidos }
```

The YAML syntax has evolved across dbt versions; what matters is the mental model: entities to join, dimensions to slice and measures to aggregate.

### Why ratios are defined as ratios

A ratio metric is computed by summing numerator and denominator at the requested grain and dividing at the end. If each tool averages precomputed average tickets, each gets a different result depending on how it groups. Defined in the semantic layer, the ratio is correct by construction for any slice.

## Worked example

Irene brought the four teams together and wrote the definitions in a table before touching YAML. They agreed on three distinct metrics with distinct names: `ventas_brutas` (gross sales: confirmed orders, VAT included), `ingresos_netos` (net revenue: no VAT, no cancellations or returns) and `ingresos_tras_comisiones` (net revenue minus payment fees). The conflict was not technical: they were three legitimate questions sharing one name.

Irene modeled `fct_pedidos` as a semantic model and defined the three metrics, plus `ticket_medio` (average ticket) as a ratio and `clientes_recurrentes` (repeat customers) as a conversion metric between first and second purchase. Every metric had a description and an owner.

The leadership dashboard and the finance spreadsheet switched to reading from the semantic layer. The AI assistant stopped generating free-form SQL and started querying metrics by name: asked about "March revenue", it answered with `ingresos_netos` and quoted the definition. At the next quarterly meeting there was one figure per metric, and the differences between them explained themselves.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Defining the same metric in each BI tool | Different figures under the same name | One definition in the semantic layer |
| Forcing a single metric when there are several questions | Arguments that never get resolved | Several metrics with clear names and descriptions |
| Averaging precomputed ratios | Results that change with the slice | Ratio metrics computed in the layer |
| Letting AI generate free-form SQL on the tables | Plausible but inconsistent answers | Have it query governed metrics by name |
| Metrics with no owner or description | Nobody knows what they include | Description, owner and *pull request* review |

## Professional judgment

Metrics are business agreements before they are code. Settle the definition with the teams involved first; then write it once and make every tool use it. If two teams need different figures, give them two metrics with different names instead of forcing one to give in.

Treat metrics like an API: reviewed changes, clear descriptions and notice before changing a definition others depend on. With AI agents querying data, a governed semantic layer is the difference between reliable answers and answers that only sound right.

## Checklist

- [ ] Every key metric has a single versioned definition.
- [ ] Semantic models declare entities, dimensions and measures.
- [ ] Ratios are defined as ratio metrics.
- [ ] Every metric has a description and an owner.
- [ ] BI, spreadsheets and AI agents query the semantic layer.
- [ ] Definition changes are reviewed and communicated.

:::callout[Key idea]{type="key"}
A semantic layer writes each metric once and serves it identically to dashboards, spreadsheets and AI agents. Entities to join, dimensions to slice and measures to aggregate: that way "revenue" means the same to everyone.
:::
