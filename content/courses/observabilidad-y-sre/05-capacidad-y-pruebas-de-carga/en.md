---
title: Capacity planning and load testing
slug: capacity-and-load-testing
objective: Calculate required capacity with Little's law, zone headroom and load tests to prepare for predictable traffic peaks.
minutes: 50
---

## The real-world situation

Paula is a reliability engineer at an online store. Last Black Friday, traffic tripled in ten minutes. Autoscaling took six minutes to add instances, the database refused new connections and checkout latency went from 150 ms to 4 seconds right in the busiest sales hour. The team had load tested the application, but in an environment with half the data, without the payment provider and with uniform traffic that looked nothing like reality.

This year, leadership asks how many instances are needed and whether the system will hold. Paula does not want to answer "let's double it just in case": the answer needs to be a calculation that can be defended and a test that confirms it before the key day.

## The concept

**Little's law.** In a stable system, the average number of requests in progress equals the arrival rate times the time each one spends inside:

`L = λ × W`

With 1,000 requests per second and 200 ms of latency, 200 requests are in flight at once. If each instance handles 40 at a time comfortably, you need at least 5 instances. This relationship turns expected traffic into concurrency, which is what actually consumes threads, connections and memory.

**Utilization and queues.** Latency does not grow linearly with load. In a simple queueing model, response time is service time divided by `1 − utilization`:

| Utilization | Response time with 100 ms of service |
|---|---|
| 50% | 200 ms |
| 70% | 333 ms |
| 90% | 1,000 ms |
| 95% | 2,000 ms |

That is why you plan for a target utilization of 60–70%: the remaining headroom absorbs spikes and variation without latency blowing up.

**Headroom for failures.** Capacity must survive losing an availability zone. If you spread across three zones, the remaining two must handle all the traffic; with a single zone, you keep at least one extra instance (N+1).

**Downstream bottlenecks.** More instances do not help if the database, the cache or an external provider has limits. Multiply the connection pool by the number of instances and compare it with the database maximum; check third-party quotas and cloud limits.

**Load testing.** It confirms the model against reality. There are several types:

- **Load:** the expected peak traffic, to verify latency and errors.
- **Stress:** beyond the peak, to find the breaking point and how it fails.
- **Spike:** sudden jumps, to test autoscaling and queues.
- **Soak:** sustained load for hours, to find memory or connection leaks.

Tools such as k6, Gatling or Locust generate the traffic; what matters is that the request mix, the data and the dependencies resemble production.

## Worked example

Paula starts from last year's peak: 1,200 requests per second. Marketing expects 50% more, so the plan targets 1,800. Average checkout latency is 120 ms, so by Little's law there will be 1,800 × 0.12 = 216 requests in flight.

Each instance handles 40 concurrent requests, but Paula wants to run at 70%: 28 per instance. That needs 216 / 28 = 7.7, that is, **8 instances**. Since the service is spread across three zones and must survive losing one, the remaining two must add up to 8: 4 per zone, **12 instances** in total. With all 12 running, real utilization is 45%; if a zone fails, the remaining 8 run at 67.5%, within target.

Next come the dependencies: 12 instances with a pool of 20 connections add up to 240, below the database maximum of 300. Since autoscaling takes six minutes, Paula schedules pre-scaling to 12 instances one hour before the campaign.

Finally, Paula runs a k6 load test in an environment with full-size data and the payment provider in test mode, using the real mix of browsing, search and purchase. At 1,800 requests per second, p99 stays at 310 ms. In the stress test, the system starts degrading at 2,900 requests per second because of the cache, and the team documents that limit and the planned action if it is reached.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Planning for 100% utilization | Latency spikes as soon as there is variation | Target utilization of 60–70% |
| Relying only on autoscaling for known peaks | Minutes of degradation while it scales | Pre-scale before the event |
| Ignoring the loss of a zone | Cascading overload in the remaining zones | N+1 or per-zone capacity |
| Tests with small data and uniform traffic | Optimistic results that do not hold | Realistic data, mix and dependencies |
| Scaling instances without checking the database | Connections exhausted when scaling | Review downstream limits |

## Professional judgment

Turn forecasts into explicit numbers and write down the assumptions: traffic, growth, latency, target utilization and failure headroom. If someone disagrees, you will discuss concrete assumptions instead of intuitions.

Distrust any capacity that has not been tested. A model says how much the system should withstand; only a realistic test says how much it does withstand and, above all, how it fails when exceeded. Knowing the breaking point and the component that gives way first is worth as much as the nominal result.

Capacity is a trade-off between cost and risk. For predictable peaks, pre-scale and scale down afterwards; for daily traffic, let autoscaling work with reasonable headroom and watch saturation as an early signal.

## Checklist

- [ ] Capacity is computed from traffic, latency and per-instance concurrency.
- [ ] Target utilization leaves headroom for spikes.
- [ ] The system withstands the loss of a zone.
- [ ] Database and provider limits have been reviewed.
- [ ] Load tests use realistic data, traffic mix and dependencies.

:::callout[Key idea]{type="key"}
Compute capacity with Little's law and a target utilization with headroom, size it to survive losing a zone, check downstream limits and confirm the model with realistic load tests before the peak.
:::
