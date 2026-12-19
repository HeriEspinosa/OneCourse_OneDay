---
title: Capacity estimation and tail latency
slug: capacity-estimation-and-tail-latency
objective: Calculate average and peak QPS, annual storage, egress bandwidth in Mbps and P99 tail-latency amplification in fan-out.
minutes: 50
---

## Back-of-the-envelope capacity math before writing code

Capacity estimation tells you in five minutes whether a workload fits comfortably on one PostgreSQL node or demands multi-tier caching and sharding. Always state units explicitly (decimal units for storage and networking: `1 KB = 1,000 B`, `1 GB = 1,000,000 KB`, `1 byte = 8 bits`, `1 Mbps = 1,000 kbps`) and `86,400` seconds per day:

- **Average QPS:** `(DAU × requests per user/day) ÷ 86,400`.
- **Peak QPS:** `Average QPS × peak multiplier`. Typical diurnal peaks sit around `2×–5×`; scheduled launches and flash events exceed `20×`.
- **Egress bandwidth (Mbps):** `QPS × response payload (KB) × 8 ÷ 1,000`.
- **Annual storage (GB):** `(writes/day × record size in KB × 365 × replication factor) ÷ 1,000,000`.

For example, an API with `1,728,000` daily active users (`DAU`), `10` requests per user per day, a `3×` peak multiplier and `25 KB` payloads produces `200` average QPS, `600` peak QPS and `600 × 25 × 8 ÷ 1,000 = 120 Mbps` of egress. Recording `2 million` `4 KB` writes per day with `3×` replication consumes `2 × 4 × 365 × 3 = 8,760 GB` (~8.8 TB) of raw storage per year before indexes and WAL overhead.

## Latency orders of magnitude

Setting realistic latency budgets requires distinguishing six orders of magnitude on modern hardware:

| Operation | Typical latency | Architectural impact |
|---|---|---|
| RAM access | ~100 ns | In-process L1 cache is effectively free |
| Random NVMe SSD read | 50–100 µs | Tens of thousands of IOPS before disk saturation |
| Same-AZ RPC or Valkey/Redis | 0.5–1.5 ms | Practical on synchronous paths with pooling |
| Cross-AZ round trip (same region) | 1–2 ms | Supports synchronous Multi-AZ replication |
| Cross-continent RTT (US-East ↔ EU-West) | 75–90 ms | Demands edge CDN and asynchronous replication |

## Why P99 tail latency dominates fan-out architectures

Mean latency hides customer pain. In **fan-out** architectures—where an API gateway or aggregator queries `N` downstream shards or microservices in parallel and waits for all replies—overall latency equals the **slowest branch**.

If each independent service exceeds its P99 latency with probability `1%` (`0.01`), the probability that **at least one** of `N` parallel calls hits the slow tail is:

> P(tail) = 1 − (1 − 0.01)^N = 1 − 0.99^N

| Parallel calls (`N`) | Requests hitting P99 tail |
|---|---|
| `N = 1` | 1.0% |
| `N = 10` | 9.6% |
| `N = 50` | 39.5% |
| `N = 100` | 63.4% |

At `100` parallel calls, nearly two-thirds of users experience P99 latency. Control tail amplification with **propagated deadline budgets** traced via W3C `traceparent`, **hedged requests**—sending a backup read after crossing P95 solely on idempotent operations with a strict extra-load cap (2–5%)—and by trimming synchronous fan-out via batching.

:::callout[Never average percentiles]{type="warning"}
Averaging the P99 across eight pods produces a mathematically meaningless number. Always merge raw histograms (OpenTelemetry or Prometheus native histograms) or end-to-end traces to compute the true fleet percentile.
:::

- `✗` Sizing fleets from average QPS while tracking only mean latency.
- `✓` Sizing for peak QPS plus N+1 failover headroom, tracking P95/P99 from histograms and bounding synchronous fan-out.
