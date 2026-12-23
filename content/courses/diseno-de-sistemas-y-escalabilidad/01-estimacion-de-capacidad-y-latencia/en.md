---
title: Capacity estimation and tail latency
slug: capacity-estimation-and-tail-latency
objective: Calculate average and peak QPS, annual storage, egress bandwidth in Mbps and P99 tail-latency amplification in fan-out.
minutes: 50
---

## The real-world situation

A store is preparing its biggest campaign of the year, and the team is debating whether it needs to "move to microservices", "shard the database", or "add Kafka". Nobody has run a single number. On top of that, the product page has an average latency of 120 ms, yet complaints about slowness keep coming. You are asked to decide, with five-minute calculations, how much capacity is really needed and why users suffer slowness the average does not show.

## The concept

**Capacity math before writing code.** Estimating capacity reveals within minutes whether a load fits on a single PostgreSQL node or demands multi-tier caching and partitioning. Always fix explicit decimal units (`1 KB = 1,000 B`, `1 GB = 1,000,000 KB`, `1 byte = 8 bits`, `1 Mbps = 1,000 kbps`) and `86,400` seconds per day:

- **Average QPS:** `(daily users × requests per user per day) ÷ 86,400`.
- **Peak QPS:** `average QPS × peak factor`, between 2× and 5× for daily traffic and over 20× for launches.
- **Bandwidth (Mbps):** `QPS × response size (KB) × 8 ÷ 1,000`.
- **Annual storage (GB):** `(writes per day × KB × 365 × replication) ÷ 1,000,000`.
- **Concurrency (Little's law):** `requests in flight = QPS × latency in seconds`. It is used to size connection and thread pools.

You size for **the peak plus N+1 headroom**, so the system holds even if a node fails at the worst moment.

**Orders of magnitude of latency:**

| Operation | Typical latency | Architectural impact |
|---|---|---|
| RAM read | ~100 ns | Nearly free in-process caching |
| Random NVMe SSD read | 50–100 µs | Tens of thousands of IOPS per node |
| RPC or Valkey/Redis in the same zone | 0.5–1.5 ms | Viable on synchronous paths with pooling |
| Round trip between zones in a region | 1–2 ms | Allows synchronous replication across zones |
| Intercontinental round trip | 75–90 ms | Requires an edge CDN and asynchronous replication |

In sequence, latencies add up; in parallel, the slowest branch rules.

**Why P99 dominates fan-out architectures.** The average hides the worst times. In a **fan-out** pattern, an aggregator queries `N` services in parallel and waits for all of them, so the request finishes when the slowest branch answers. If each service exceeds its P99 with probability `0.01`, the probability that at least one branch falls into the slow tail is:

> P(tail) = 1 − 0.99^N

With `N = 10` it is 9.6%; with `N = 50`, 39.5%; and with `N = 100`, 63.4% of requests suffer some branch's P99. It is mitigated by propagating per-request **deadlines**, sending **hedged requests** after the P95 is exceeded, only on idempotent reads and capped at 2–5% extra traffic, and reducing synchronous fan-out.

**Never average percentiles.** Averaging the P99 of eight pods is mathematically invalid: merge the latency histograms, for example with OpenTelemetry or Prometheus, and compute the percentile over the combined distribution.

## Worked example

**Step 1. QPS.** With 1,728,000 daily users and 10 requests per user: 17,280,000 ÷ 86,400 = **200 QPS** on average. With a 3× peak, **600 QPS**.

**Step 2. Bandwidth.** With 25 KB responses: 600 × 25 × 8 ÷ 1,000 = **120 Mbps** of egress at peak.

**Step 3. Storage.** With 2 million daily writes of 4 KB and 3× replication: 2 × 4 × 365 × 3 = **8,760 GB** raw per year, before indexes and WAL.

**Step 4. Capacity conclusion.** 600 QPS fits comfortably on a well-indexed PostgreSQL with replicas; there is no need to shard yet.

**Step 5. The hidden slowness.** The page queries 40 services in parallel: 1 − 0.99⁴⁰ ≈ 33% of requests hit some P99. Batching calls and propagating deadlines reduces complaints more than any server upgrade.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Sizing for the average | Outages at every peak | Peak plus N+1 headroom |
| Mixing units | Errors of 8× or 1,000× | Explicit decimal units |
| Watching only average latency | Complaints the metrics do not explain | P95 and P99 over histograms |
| Averaging percentiles | A false global P99 | Merge histograms |
| Huge synchronous fan-out | P99 that grows with every service | Batching, deadlines, and hedged requests |
| Unlimited retries | Load storms | Bounded retries with a budget |

## Professional judgment

- **Numbers first, architecture second.** Five minutes of math avoid months of over-engineering.
- **Design for the tail, not the average.** Users live in the P99.
- **Respect physics.** No optimization removes intercontinental latency.
- **Validate with load tests.** The estimate guides; measurement confirms.

## Checklist

- [ ] I computed average and peak QPS with 86,400 s/day.
- [ ] I estimated bandwidth and storage with decimal units.
- [ ] I sized with N+1 headroom and checked concurrency with Little's law.
- [ ] I measure P95 and P99 over aggregated histograms.
- [ ] I bounded synchronous fan-out and propagate deadlines.
- [ ] I checked the estimate against a load test.

:::callout[Key idea]{type="key"}
A few calculations with clear units tell you whether a load fits on one node or needs to scale, and the probability 1 − 0.99^N explains why systems with heavy fan-out are slow even when the average looks fine. Size for the peak and design for the tail.
:::
