---
title: Circuit Breakers and Rate Limiting
slug: circuit-breakers-and-rate-limiting
objective: Implement a Circuit Breaker and a token bucket rate limiter to prevent cascading failures and abusive bursts.
minutes: 50
---

## The real-world situation

Beatriz is the reliability lead at an online store. Checkout asks an external provider for the shipping cost. One Friday, the provider starts taking 30 seconds to respond. Each checkout request waits those 30 seconds, holding a thread and a connection. Within four minutes every thread in the service is exhausted, and checkout stops responding even for orders that need no shipping. A secondary provider failure has taken down the store's most important function.

To make matters worse, customers retry when they see errors and the mobile app retries automatically three times, so load multiplies right when the system is weakest. That same week, a misconfigured integrator fires 2,000 requests per second at the public API. Beatriz needs to contain failures and abuse before they spread.

## The concept

**Cascading failures.** A slow service is more dangerous than a dead one: requests pile up waiting and consume resources (threads, connections, memory) until they run out. Uncontrolled retries amplify the problem. The basic defenses are:

- **Timeouts** on every call, set to what the business tolerates.
- **A retry budget:** few retries, with backoff and only for transient errors.
- **Bulkheads:** separate pools per dependency so one cannot exhaust everyone's resources.

**Circuit Breaker.** It watches calls to a dependency and stops calling it when it fails repeatedly:

| State | Behavior | Transition |
|---|---|---|
| **Closed** | Calls go through; consecutive failures are counted | On reaching the failure threshold, it opens |
| **Open** | Calls fail instantly, without reaching the dependency | After the wait time, it becomes half-open |
| **Half-open** | Lets probe calls through | With enough successes it closes; on a failure it reopens |

Failing fast frees resources and gives the dependency time to recover. While the circuit is open, the application uses a **fallback**: a default value, a cache or a degraded feature.

**Rate limiting with a token bucket.** A bucket has a maximum capacity and refills at a fixed rate. Each request consumes a token; if none is left, it is rejected. The capacity allows short bursts and the refill rate sets the sustained average. Rejected requests receive `429 Too Many Requests` with a `Retry-After` header.

**Limit before protecting.** In the order of checks, the limiter comes first: a request rejected for excess must not count as a dependency failure or change the circuit state.

## Worked example

Beatriz applies the defenses in layers. First, an 800 ms timeout on the shipping call and a dedicated connection pool of 20, separate from the rest of checkout.

Next, a Circuit Breaker with a threshold of 5 consecutive failures, a 30-second wait while open and 2 successes to close from half-open. While it is open, checkout shows a precomputed standard shipping rate and flags the order to review the cost later. The customer can keep buying.

For the public API, a per-client bucket with a capacity of 20 and a refill of 10 tokens per second: an integrator can burst 20 requests and sustain 10 per second. The misconfigured integrator receives 429 responses with `Retry-After` and stops affecting everyone else. In addition, the mobile app moves from three immediate retries to one with a random wait.

The next Friday, the provider degrades again. Within seconds the circuit opens, checkout keeps working with the standard rate and p99 latency barely changes. After 30 seconds, a probe fails and the circuit reopens; ten minutes later, two probes succeed and it closes on its own. Nobody had to intervene.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Calls without a timeout | Exhausted threads and connections | Timeouts tuned per dependency |
| Immediate retries in every layer | A load storm on the weak service | A retry budget with backoff |
| One pool for every dependency | One slow dependency blocks all | Bulkheads per dependency |
| An open circuit with no fallback | Errors for users even though the rest works | Default value, cache or degraded feature |
| Counting rate-limit rejections as failures | The circuit opens though the dependency is fine | Limit before evaluating the circuit |

## Professional judgment

Decide in advance what your system does when each dependency fails. For most there is an acceptable fallback, and choosing it calmly is far better than discovering during an incident that everything depends on everything.

Tune thresholds with data: real latencies, normal error rate and the dependency's typical recovery time. A circuit that is too sensitive opens on noise; one that is too tolerant arrives late.

Treat rate limits as a contract with your clients: documented, with clear 429 responses and headers saying when to retry. They protect your system and also help integrators fix their behavior.

## Checklist

- [ ] Every external call has a timeout.
- [ ] Retries are bounded and use backoff.
- [ ] Critical dependencies have their own resource pool.
- [ ] Every Circuit Breaker has a defined fallback.
- [ ] The public API applies token buckets with 429 and `Retry-After`.

:::callout[Key idea]{type="key"}
Contain failures before they spread: timeouts, bounded retries and bulkheads per dependency; a Circuit Breaker that fails fast with a useful fallback; and a token bucket that limits abusers before they affect anyone else.
:::
