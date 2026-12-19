---
title: Circuit Breakers and Rate Limiting
slug: circuit-breakers-and-rate-limiting
objective: Implement a Circuit Breaker and a token bucket rate limiter to prevent cascading failures and abusive bursts.
minutes: 50
---

## Cascading failures: why timeouts are not enough

When a downstream dependency starts failing or hangs for 8 seconds per call, every incoming request holds open a socket, memory and connection pool slot until the timeout expires. Under sustained load, your service saturates and takes down every upstream caller depending on it—a **cascading failure**.

Preventing that chain reaction combines two complementary gates: **Rate Limiting** at the ingress edge (shielding your service from spikes and noisy neighbors) and a **Circuit Breaker** on outbound calls (protecting both your worker pool and the struggling dependency by failing fast).

## Circuit Breaker state machine

A **Circuit Breaker** wraps outbound calls to a remote dependency and transitions across three states:

| State | Behavior | Transition rule |
|---|---|---|
| `closed` | Normal traffic flows; tracks consecutive failures (or rolling failure rate) | When failures reach `failureThreshold` → move to `open` and record `openedAt` |
| `open` | Fails fast without calling downstream (`circuit_open`) | Once `resetTimeoutSec` elapses since `openedAt` → next request moves to `half_open` |
| `half_open` | Allows limited probe calls to test whether downstream recovered | `successThreshold` consecutive successes → `closed`; any failure → back to `open` with a fresh `openedAt` |

Failing fast while `open` frees worker capacity immediately and gives the degraded dependency breathing room instead of hammering it with synchronized retries.

## Rate Limiting algorithms

When a caller exhausts its quota, the API returns `HTTP 429 Too Many Requests` with a `Retry-After` header. Algorithm choice governs burst handling and memory footprint:

| Algorithm | Memory | Burst behavior | Best fit |
|---|---|---|---|
| **Fixed window** | O(1) | Allows up to 2× the limit straddling window boundaries | Coarse quotas where boundary bursts are acceptable |
| **Sliding window counter** | O(1) | Blends previous and current buckets; eliminates 2× edge spikes | Strict per-minute/hour quotas with minimal RAM |
| **Token bucket** | O(1) | Allows bursts up to `capacity`, refilling steadily at `refillPerSec` | Interactive APIs with legitimate short traffic bursts |
| **Leaky bucket** | O(1) | Smooths egress into a constant output rate | Protecting slow downstream writers that cannot absorb bursts |

```js
// Exact elapsed-time refill for a token bucket
tokens = Math.min(capacity, tokens + elapsedSec * refillPerSec);
if (tokens < 1) return { allowed: false, reason: 'rate_limited' };
tokens -= 1;
```

## Distributed execution and antipatterns

Across multiple Node.js replicas, an in-memory counter multiplies the effective quota by the replica count. Store rate-limit state in Redis or Valkey and execute refill plus decrement inside an **atomic Lua script** (or Redis Functions) to prevent read-modify-write race conditions.

Common antipatterns:

- ✗ **Checking the circuit breaker before the rate limiter** → ✓ Enforce rate limits first so abusive floods never waste `half_open` probes.
- ✗ **Running separate `GET` and `SET` calls in Redis/Valkey** → ✓ Bundle refill and token deduction inside one atomic Lua script.

:::callout[Shared rate limits vs per-instance breakers]{type="info"}
Rate limiters are typically shared per API key or tenant in Redis/Valkey, whereas many teams keep circuit breakers local to each service instance (or availability zone) so a localized network blip never trips every replica globally.
:::
