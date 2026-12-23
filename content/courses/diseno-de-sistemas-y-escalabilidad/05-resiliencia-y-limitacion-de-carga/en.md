---
title: 'Resilience: timeouts, retries and load shedding'
slug: resilience-and-load-shedding
objective: Implement a token bucket rate limiter and combine timeouts, retries with jitter, circuit breakers and load shedding.
minutes: 50
---

## The real-world situation

One Tuesday at 11:00, the recommendations service starts responding in 8 seconds. The orders API, which calls it with no timeout, piles up blocked threads; clients retry every failed request three times, and the load quadruples. Within 6 minutes the whole ordering system goes down because of a secondary feature. At the same time, a partner fires bursts of thousands of requests per second that degrade everyone else. You are asked to make sure a partial failure never again turns into a total outage.

## The concept

**Cascading failures.** In a distributed system, a slow dependency is more dangerous than one that is down: it holds threads and connections, and retries multiply the load just when the system is at its weakest. Resilience combines several defenses:

**1. Timeouts on every call.** Every network call has a maximum time, derived from the request's latency budget. **Deadlines** propagate: if the request has 300 ms left, the internal call cannot wait 5 seconds.

**2. Thoughtful retries.** Retry only **idempotent** operations or those protected with an idempotency key, only on transient errors, with **exponential backoff and randomness** (jitter), and within a **budget**, for example at most 10% extra requests. Retrying at every layer of a chain of five services multiplies the load by up to 3⁵.

**3. Circuit breakers.** If a dependency fails repeatedly, the "breaker" opens, and calls fail instantly, with a fallback response, for a while. Afterwards it lets a few test requests through and closes if the dependency has recovered.

**4. Bulkheads.** Each dependency has its own thread or connection pool, like a ship's watertight compartments: if one floods, the rest keep working.

**5. Rate limiting.** The **token bucket** is the most common algorithm. The bucket has a maximum capacity and refills at a constant rate; each request consumes a token and, if none are left, is rejected with `429` and `Retry-After`. It allows **bursts** up to the bucket's capacity without exceeding the **average rate**. It is applied per client or per API key.

**6. Load shedding.** When the system approaches its limit, rejecting early and cheaply, with `503` and `Retry-After`, beats accepting everything and answering everyone late. Critical requests, such as payment, are prioritized over secondary ones.

**7. Graceful degradation.** Secondary features have a fallback mode: generic recommendations from cache, a static map instead of the 3D one. **Feature flags** let you switch them off within seconds.

## Worked example

**Step 1. Timeouts.** The recommendations call has a 150 ms timeout within a 400 ms budget for the page.

**Step 2. Circuit breaker.** If 50% of calls fail within 10 seconds, the circuit opens for 30 seconds, and the page shows generic recommendations from cache.

**Step 3. Retries.** Only the outermost client retries, once, with jitter and a 10% budget; inner layers do not retry.

**Step 4. Per-client limits.** Each partner gets a bucket of 300 tokens refilled at 100 per second: it allows bursts of 300 requests and an average of 100 per second. An exact simulation, like the one in your practice, validates the configuration before deployment.

**Step 5. Result.** In the next recommendations incident, ordering keeps working: the page loses personalized recommendations for 4 minutes, and nobody notices it in sales.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Calls without timeouts | Threads blocked for minutes | Timeouts and propagated deadlines |
| Retries at every layer | Load multiplied during incidents | Retry at one point only, with a budget |
| Retries without jitter | Synchronized waves | Randomized exponential backoff |
| One shared pool for everything | One slow dependency blocks the rest | Bulkheads per dependency |
| Accepting everything under overload | Huge latencies for everyone | Early load shedding |
| No per-client limits | One partner degrades the rest | A token bucket per client |

## Professional judgment

- **Design for partial failure.** Something is always slow or down; the system must keep serving what is essential.
- **Every retry is extra load.** Use them sparingly and never without jitter and a budget.
- **Prioritize what creates value.** Payment survives; recommendations can wait.
- **Test the mechanisms.** A circuit breaker that has never opened in a drill may not work when needed.

## Checklist

- [ ] Every network call has a timeout, and deadlines propagate.
- [ ] Retries are only for idempotent operations, with jitter and a budget.
- [ ] Critical dependencies have a circuit breaker and a fallback.
- [ ] Each dependency has its own pool.
- [ ] There are per-client rate limits with 429 and Retry-After.
- [ ] Feature flags exist to degrade secondary features.

:::callout[Key idea]{type="key"}
Resilience keeps a partial failure from becoming a total outage: timeouts and deadlines to avoid waiting too long, measured retries with jitter, circuit breakers and bulkheads to isolate, token buckets to limit, and load shedding and degradation to protect what is essential.
:::
