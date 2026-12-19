---
title: OpenTelemetry, telemetry signals and distributed traces
slug: opentelemetry-and-traces
objective: Configure structured logs, metrics and distributed traces with OpenTelemetry Collector and the W3C traceparent header.
minutes: 45
---

## From monitoring to observability

Traditional monitoring answers predefined questions with static thresholds (*known unknowns*): when a disk passes 90% or a process exits, an alert fires. **Observability** is the property that lets you explain novel failure modes in a distributed system solely from its external outputs, without shipping new debug code (*unknown unknowns*).

**OpenTelemetry (OTel)**, an open CNCF standard, unifies APIs, SDKs, semantic conventions and the binary/HTTP **OTLP** protocol so you instrument services once and export telemetry to any backend without vendor lock-in.

## The three signals and when to use each

Each telemetry signal answers a different operational question and carries a distinct storage cost:

| Signal | What it captures | Core primitive | Primary role |
|---|---|---|---|
| **Metrics** | Aggregated numeric time series | Counter, UpDownCounter, Gauge, Histogram | Cheap anomaly detection and SLO evaluation |
| **Traces** | Causal tree of spans across services | Context propagation and span attributes | Pinpointing cross-service bottlenecks and failures |
| **Logs** | Discrete events with rich payload | Structured JSON with `trace_id` and `span_id` | Inspecting the exact context of an exception |

**Counters** are strictly monotonic (total requests); **UpDownCounters** and **Gauges** record instantaneous values (open connections); **Histograms** bucket distributions so you can compute p95 and p99 latency. Never rely on mean latency: averages hide the slow tail affecting 5% of your users. OTel also adds continuous **profiles** as an emerging fourth signal to drill from a slow span straight down to CPU or allocation hotspots.

## Propagation with W3C Trace Context

To stitch together a request crossing gateways, queues and databases, every hop forwards the standard **W3C Trace Context** `traceparent` header:

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
tracestate: rojo=00f067aa0ba902b7,congo=t61rcWkgMzE
```

Its four hyphen-separated hexadecimal fields have fixed widths:

- `version` (`00`): current W3C wire format version.
- `trace-id` (32 hex chars, 16 bytes): end-to-end transaction identifier; an all-zero value is invalid.
- `parent-id` (16 hex chars, 8 bytes): caller span identifier. Each downstream service creates its own `span_id` and propagates it as the next `parent-id`.
- `trace-flags` (2 hex chars): the `01` bit marks the trace as `sampled`.

The companion `tracestate` header carries vendor-specific key-value entries so heterogeneous tracing systems interoperate cleanly across team boundaries.

## OpenTelemetry Collector and sampling strategy

In production, applications push telemetry via OTLP (gRPC `:4317` or HTTP `:4318`) to an **OpenTelemetry Collector** rather than talking straight to external backends. A Collector pipeline chains three stages: **Receivers** (OTLP ingestion), **Processors** (`memory_limiter`, PII redaction, `batch`, sampling) and **Exporters** (Prometheus/Mimir, Tempo/Jaeger, Loki/ClickHouse).

Sampling keeps high-traffic trace volume affordable:

- **Head-based sampling:** decides at request ingress whether to keep the trace (e.g., 5%). It uses minimal memory, yet drops 95% of rare errors before anyone knows the request failed.
- **Tail-based sampling:** decides inside the Collector after spans arrive, retaining 100% of error and slow traces while sampling healthy traffic. It requires trace-aware load balancing so all spans for a `trace-id` land on the same Collector instance.

## Common production antipatterns

- ✗ Emitting plain-text logs without `trace_id` or `span_id` → ✓ Emit structured JSON logs correlated with the active trace and attach *exemplars* to histograms.
- ✗ Exporting directly from every microservice to a SaaS vendor → ✓ Centralize batching, retries and redaction in the OTel Collector.
- ✗ Tracking API latency with a `Gauge` or arithmetic mean → ✓ Record a `Histogram` with explicit or exponential buckets.

:::callout[Semantic conventions and privacy]{type="warning"}
Follow OpenTelemetry Semantic Conventions (`http.route`, `service.version`, `db.system.name`) and run redaction processors in the Collector so tokens, credentials and personal data never leak into spans or logs.
:::
