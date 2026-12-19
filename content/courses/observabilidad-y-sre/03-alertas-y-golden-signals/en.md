---
title: Burn-rate alerting and the Four Golden Signals
slug: alerting-and-golden-signals
objective: Implement a multi-window burn-rate alert evaluator over the Four Golden Signals with route cardinality normalization.
minutes: 45
---

## The Four Golden Signals

If you could monitor only four metrics for a user-facing service, SRE practice prioritizes the **Four Golden Signals**:

| Signal | What it measures | Production nuance |
|---|---|---|
| **Latency** | Time taken to serve a request | Separate successful from failing responses (fast 500s skew averages); track p95 and p99 |
| **Traffic** | Real demand hitting the system | HTTP req/s, queue messages/s or queries/s; with zero traffic, error ratios trigger false pages |
| **Errors** | Explicit and implicit failure rate | Count HTTP 5xx plus silent failures (e.g., HTTP 200 with empty payload or internal timeout) |
| **Saturation** | How full the bottleneck resource is | DB connection pool, worker queue depth, RAM or CPU; predicts degradation before errors spike |

## Alert on symptoms, not causes

Waking an on-call engineer at 3:00 AM because one pod hit 85% CPU while users see zero impact drives **alert fatigue**: teams quickly mute noisy channels. SRE separates alerts into two clear severities:

- **Page (urgent wake-up):** reserved for **user-visible symptoms** burning the error budget fast enough to threaten the SLO and require immediate human action.
- **Ticket (business-hours follow-up):** for **preventive causes** or slow drift (sustained saturation ≥ 85%, growing disk pressure or slow SLO burn).

## Multi-window burn-rate alerts

Paging on a static error threshold over 5 minutes fires on harmless blips; alerting on a single long window (6 h) detects slowly and stays firing hours after recovery.

The **multi-window, multi-burn-rate** pattern requires **both** a long window and a short window (typically at a 12:1 ratio) to breach the same burn-rate threshold simultaneously:

| Severity | Long window | Short window | Burn-rate threshold | Budget spent |
|---|---|---|---|---|
| **Page** (fast burn) | 1 hour | 5 minutes | ≥ 14.4× | 2% in 1 h |
| **Page** (sustained burn) | 6 hours | 30 minutes | ≥ 6× | 5% in 6 h |
| **Ticket** (slow burn) | 3 days | 6 hours | ≥ 1× | 10% in 3 d |

Gating on the short window guarantees a **fast reset**: as soon as a rollback stabilizes the last 5 minutes, the alert clears without waiting for the 1-hour or 6-hour window to flush.

## Controlling label cardinality

In time-series databases (Prometheus, Mimir, VictoriaMetrics), every unique label combination creates a new series in memory. Placing unbounded identifiers—numeric IDs, UUIDs, emails or query strings—into `http.route` causes a **cardinality explosion** that exhausts RAM and spikes storage bills.

```text
✗ http.route="/v2/orders/48291/items/550e8400-e29b-41d4-a716-446655440000?debug=1"
✓ http.route="/v2/orders/:id/items/:id"
```

Normalize routes into bounded templates inside your HTTP middleware or Collector, stripping query parameters while preserving static segments such as `/v2/orders`.

## Common antipatterns

- ✗ Paging at 3:00 AM on high CPU with healthy SLIs → ✓ Page only on SLO burn rate and route saturation warnings to tickets.
- ✗ Attaching `user_id` or `order_id` as metric labels → ✓ Keep high-cardinality IDs in traces and logs, never in metric labels.

:::callout[Every page needs a runbook]{type="tip"}
If an urgent alert lacks an immediate human action documented in a runbook, downgrade it to a ticket or delete it: quiet, high-signal paging protects focus during real outages.
:::
