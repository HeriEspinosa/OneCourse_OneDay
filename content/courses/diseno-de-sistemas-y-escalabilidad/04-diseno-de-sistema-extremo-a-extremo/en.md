---
title: 'End-to-end system design: flash-sale ticketing'
slug: end-to-end-system-design-flash-sale
objective: Design a flash-sale ticketing architecture with a virtual queue, TTL seat holds, oversell control and graceful degradation.
minutes: 50
---

## Anatomy of an extreme traffic spike (flash sale)

When `50,000` concert seats drop at 10:00:00 sharp and `1,500,000` fans hit refresh in the first 30 seconds, the system faces two opposing forces: **massive read traffic** (>200,000 QPS) and **intense write contention** on a tiny shared inventory. A naive CRUD stack collapses within seconds: PostgreSQL connection pools saturate, row locks pile up, timeouts trigger retry storms and race conditions oversell seats.

## Four coordinated layers to absorb the surge

An end-to-end design separates traffic absorption from transactional commitment:

| Layer | Component | Core responsibility |
|---|---|---|
| **1. Static edge** | CDN + Origin Shield | Serve event pages, 2D venue SVG and prices via `s-maxage` and `stale-while-revalidate` |
| **2. Virtual queue** | Edge Worker + Valkey/Redis | Hold 99% of visitors in a waiting room and drip signed admission tokens (e.g., 2,000 users/min) |
| **3. Holds & integrity** | Checkout API + PostgreSQL | Place short TTL seat holds (7–10 min) via atomic updates and idempotent payment confirmation |
| **4. Graceful degradation** | Feature flags + Circuit breakers | Shed 3D previews, recommendations and live analytics to protect the checkout SLO |

## TTL holds and zero overselling in PostgreSQL

The costliest mistake is trusting seat exclusivity solely to a cache lock (`SET NX EX 480`) and writing to the database asynchronously after payment: a cache failover or eviction triggers double bookings. **PostgreSQL must remain the source of truth** through an atomic conditional update (or `SELECT ... FOR UPDATE SKIP LOCKED` for general admission) paired with a `UNIQUE` constraint on confirmed `(event_id, seat_id)`:

```sql
UPDATE seats
SET status = 'HELD',
    hold_token = $1,
    held_until = now() + interval '8 minutes'
WHERE event_id = $2
  AND seat_id = $3
  AND (status = 'AVAILABLE' OR (status = 'HELD' AND held_until < now()))
RETURNING seat_id, held_until;
```

This statement validates availability and claims the seat in one atomic step without holding an open database transaction while the buyer types card details. When the payment webhook arrives, enforce an `idempotency_key`, verify the `hold_token` has not expired and emit ticket generation through a **Transactional Outbox**. If a late payment clears after TTL expiry and seat reassignment, trigger an automated refund rather than overwriting the new holder.

## Graceful degradation under real load

During launch, any sluggish secondary dependency (recommendations, 3D stadium previews, reviews) can exhaust checkout threads. Enforce **circuit breakers**, strict timeouts and early **load shedding** returning HTTP `429` or `503` with `Retry-After` in `application/problem+json` (RFC 9457) before database queues back up.

:::callout[Never hold SQL transactions open during user think-time]{type="warning"}
Holding `BEGIN ... FOR UPDATE` across 8 minutes while a fan looks for their credit card exhausts PostgreSQL connections in seconds. Model short holds as row state (`HELD` + `held_until`) so every SQL statement releases its connection in milliseconds.
:::

- `✗` Letting 1.5 million buyers hit checkout simultaneously and relying on in-memory or cache-only locks without PostgreSQL invariants.
- `✓` Pacing entry via a virtual queue, enforcing atomic TTL holds in PostgreSQL, handling webhooks idempotently and shedding non-essential features.
