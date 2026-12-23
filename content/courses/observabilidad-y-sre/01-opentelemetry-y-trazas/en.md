---
title: OpenTelemetry, telemetry signals and distributed traces
slug: opentelemetry-and-traces
objective: Configure structured logs, metrics and distributed traces with OpenTelemetry Collector and the W3C traceparent header.
minutes: 50
---

## The real-world situation

Carla is a platform engineer at a marketplace with six microservices: gateway, catalog, cart, payments, inventory and notifications. One Tuesday, support reports that checkout "sometimes takes forever". The dashboards show an average latency of 180 ms, perfectly normal. Each team checks its own plain-text logs, with no shared identifier, and nobody can connect the pieces. Three hours later, someone discovers by chance that one in every fifty requests to payments waits 6 seconds for a fraud-check provider.

The problem was not a lack of data, but that the data could not answer new questions. The average hid the slow tail, the logs could not be correlated, and each service sent telemetry straight to a different vendor with its own keys. Carla needs the team to go from alert to cause in minutes next time.

## The concept

**Monitoring versus observing.** Classic monitoring answers questions you already knew to ask, with fixed thresholds: disk at 90%, process down. **Observability** is the ability to explain novel failures in a distributed system from its outputs, without shipping new debug code. **OpenTelemetry (OTel)**, a CNCF project, unifies APIs, SDKs, semantic conventions and the **OTLP** protocol: you instrument once and export to any backend.

**The signals and their role.** Each signal answers a different question and carries a different cost:

| Signal | What it captures | What it is for |
|---|---|---|
| **Metrics** | Aggregated time series: Counter, UpDownCounter, Gauge, Histogram | Cheap anomaly detection and SLO evaluation |
| **Traces** | Causal tree of *spans* across services | Finding the hop where time is lost or the error starts |
| **Logs** | Discrete events with rich context | Seeing the exact detail of an exception |
| **Profiles** | CPU and memory usage per function | Going from a slow *span* to the guilty line of code |

Profiles are OTel's fourth signal and entered public alpha in 2026: worth evaluating, but not yet something to rely on for critical workloads. Always measure latency with a **Histogram**, never with an average or a Gauge: the p95 and p99 percentiles reveal the slow tail that the average hides.

**Context propagation.** To join the hops of one request, every service propagates the **W3C Trace Context** `traceparent` header:

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

It has four hexadecimal fields: `version` (`00`), `trace-id` (32 characters, the global request identifier, never all zeros), `parent-id` (16 characters, the calling *span*) and `trace-flags` (`01` means the trace is sampled). Each service creates its own `span_id` and sends it as the new `parent-id` to the next hop. The `tracestate` header carries vendor-specific data without breaking interoperability. In queues and events, the context travels in the message attributes.

**The Collector.** In production, services send OTLP (gRPC on `:4317`, HTTP on `:4318`) to an **OpenTelemetry Collector** instead of talking to each backend. Its pipeline chains *receivers* (OTLP input), *processors* (`memory_limiter`, personal data redaction, sampling, `batch`) and *exporters* (Prometheus, Tempo, Loki, ClickHouse or a SaaS). A two-tier layout is common: an agent per node and a central *gateway* that applies shared policies.

**Sampling.** *Head sampling* decides at the start of the request whether to keep it: it is cheap, but it discards rare errors before they happen. *Tail sampling* decides in the Collector once the trace has finished: it keeps every error and slow request and samples healthy traffic, at the cost of memory and of routing all *spans* of one `trace-id` to the same replica.

## Worked example

Carla instruments the six services with the OTel SDKs and automatic HTTP and PostgreSQL instrumentation, and adopts the semantic conventions (`http.route`, `service.version`, `db.system.name`) so every team uses the same names. Logs switch to JSON and include the `trace_id` and `span_id` of the active trace.

Checkout receives 2,000 requests per second with about 12 *spans* each: 24,000 *spans* per second, too much to keep. Carla compares two options:

- **Head sampling at 5%:** keeps 1,200 *spans* per second, but loses 95% of the slow payment requests.
- **Tail sampling with three policies:** every error (0.5%, 10 requests per second), every request over 2 seconds (1%, 20 per second) and 5% of the rest (98.5 per second). In total, 128.5 requests per second, about 1,542 *spans*: 6.4% of the volume, with 100% of the errors and of the slow tail.

Carla picks the second. An agent per node forwards to the *gateway* through a *load balancing exporter* keyed by `trace-id`, and the *gateway* applies `memory_limiter`, card and token redaction, `tail_sampling` and `batch`. Carla also adds *exemplars* to the latency histogram: from a point on the p99 line you jump straight to a real trace. The next time payments slows down, the on-call engineer sees the spike, opens the *exemplar*, spots the fraud-check *span* and filters the logs by its `trace_id`. It takes twelve minutes instead of three hours.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Plain-text logs without `trace_id` | Impossible to correlate an error across services | JSON logs with the active trace context |
| Measuring latency with averages | The slow tail stays hidden | Histogram and p95 and p99 percentiles |
| Each service exports straight to the vendor | Scattered keys, no shared redaction or retries | Central Collector with shared policies |
| Only head sampling under high traffic | Rare errors are lost | Tail sampling that keeps errors and slowness |
| Attribute names invented by each team | Queries that cannot be reused | OTel semantic conventions |

## Professional judgment

Instrument for the questions you do not yet know you will ask. That means propagating context across every hop, queues included, and correlating the signals with each other: a metric that does not lead to a trace, or a trace that does not lead to its logs, is a dead end.

Centralize every policy in the Collector: sensitive data redaction, sampling, retries and destination. That way, switching vendors or tightening privacy is a configuration change, not a deployment of every service.

Treat telemetry cost as a design decision. Keep everything that explains failures and sample what is repetitive. And watch the maturity of what you adopt: profiles are in alpha and the generative AI semantic conventions are still in development, so pin versions and review the changes before upgrading.

## Checklist

- [ ] Every service propagates `traceparent`, through queues too.
- [ ] Logs are JSON and include `trace_id` and `span_id`.
- [ ] Latency is measured with histograms and queried by percentile.
- [ ] Telemetry flows through a Collector with redaction, sampling and batching.
- [ ] Attributes follow the OpenTelemetry semantic conventions.

:::callout[Key idea]{type="key"}
Observability is not about storing more data but about answering new questions: propagate context across every hop, correlate metrics, traces and logs, measure latency by percentile, and centralize redaction and sampling in the Collector.
:::
