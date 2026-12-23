---
title: 'End-to-end system design: flash-sale ticketing'
slug: end-to-end-system-design-flash-sale
objective: Design a flash-sale ticketing architecture with a virtual queue, TTL seat holds, oversell control and graceful degradation.
minutes: 50
---

## The real-world situation

50,000 tickets go on sale at 10:00:00, and 1,500,000 people reload the page in the first 30 seconds. Last year, a conventional CRUD architecture collapsed within seconds: the PostgreSQL connection pool ran out, locks piled up, timeouts triggered retries, and race conditions oversold seats. This time it is up to you to design the whole system, from the edge to payment confirmation.

## The concept

**Two opposing forces.** A flash sale combines **massive read traffic**, over 200,000 requests per second, with **extreme write contention** over a small, shared inventory. The key is to separate absorbing the traffic from transactional confirmation.

**Four coordinated layers:**

| Layer | Component | Responsibility |
|---|---|---|
| 1. Static edge | CDN and Origin Shield | Serve the event page, map, and prices with `s-maxage` and `stale-while-revalidate` |
| 2. Virtual queue | Edge function and Valkey/Redis | Hold most people in a waiting room and issue signed tokens at a controlled rate |
| 3. Holds and integrity | Checkout API and PostgreSQL | Hold seats with a short TTL through an atomic update, with idempotent payments |
| 4. Graceful degradation | Feature flags and circuit breakers | Switch off 3D views, recommendations, and analytics to protect payment |

**The virtual queue also filters bots.** The admission token is bound to a verified account, entry passes an anti-bot challenge, tickets per account are limited, and the initial position is randomized among those who arrive before opening.

**TTL holds and zero oversell.** The most serious mistake is trusting a seat's exclusivity to a cache key alone (`SET NX EX 480`) and writing to the database after payment: a cache failover causes duplicate sales. **PostgreSQL remains the source of truth**, with an atomic conditional update and a `UNIQUE` constraint on the confirmed seat:

```sql
UPDATE seats
SET status = 'HELD', hold_token = $1, held_until = now() + interval '8 minutes'
WHERE event_id = $2 AND seat_id = $3
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()))
RETURNING seat_id, held_until;
```

The check and the lock happen in a single step, without holding a transaction open while the person types their card. For general admission tickets, `SELECT ... FOR UPDATE SKIP LOCKED` hands out free rows without waiting.

**Idempotent payments.** When the gateway webhook arrives, an `idempotency_key` is validated, the `hold_token` is checked to still be valid, and the ticket is issued with the **Transactional Outbox** pattern. If the charge arrives after the hold expired and the seat already belongs to someone else, it is refunded automatically.

**Graceful degradation.** Any slow secondary dependency threatens checkout threads. **Circuit breakers**, strict timeouts, and early **load shedding** kick in, returning `429` or `503` with `Retry-After` before the database saturates.

## Worked example

**Step 1. Edge.** The event page, 2D map, and prices are served from the CDN; the origin only sees checkout.

**Step 2. Queue.** The waiting room issues 2,000 tokens per minute, the rate PostgreSQL comfortably sustains according to the load test.

**Step 3. Holds.** Each seat is held with the atomic `UPDATE ... RETURNING` for 8 minutes; the connection is released within milliseconds.

**Step 4. Payment.** Duplicate webhooks are ignored thanks to their idempotency key, and late charges trigger automatic refunds.

**Step 5. Rehearsal and launch.** A test at 1.5 times the peak and a chaos drill prepare the runbook. On sale day, when the 3D preview service degrades, a feature flag turns it off, and checkout keeps selling 1,900 tickets per minute.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Letting everyone into checkout | An exhausted connection pool | A virtual queue with tokens |
| Exclusivity in cache only | Duplicate seats after a failover | Atomic update and `UNIQUE` in PostgreSQL |
| Transactions held open during payment | Connections held for minutes | State-based holds with a TTL |
| Webhooks without idempotency | Duplicate tickets | `idempotency_key` and Outbox |
| Retries toward slow dependencies | Cascading blocked threads | Circuit breakers and degradation |
| No bot control | Mass resale | Account-bound tokens and challenges |

## Professional judgment

- **Rejecting in time is part of the design.** An orderly queue is a better experience than a site that is down.
- **Invariants live in the database.** The cache speeds things up; it does not guarantee anything.
- **Design every step to be repeated.** Retries and duplicate webhooks are the norm, not the exception.
- **Rehearse before D-day.** What is not tested at scale fails at scale.

## Checklist

- [ ] Read content is served from the CDN with Origin Shield.
- [ ] A virtual queue paces entry and filters bots.
- [ ] Holds are atomic, with a TTL and a unique constraint in PostgreSQL.
- [ ] Payments are idempotent, and tickets are issued with Outbox.
- [ ] There are circuit breakers, timeouts, and degradation feature flags.
- [ ] A load test and a chaos drill with a runbook were done.

:::callout[Key idea]{type="key"}
A flash sale is won by separating layers: the edge absorbs reads, the virtual queue paces entry, PostgreSQL guarantees uniqueness with atomic holds and idempotency, and graceful degradation protects payment when something secondary fails.
:::
