---
title: Message queues, idempotency and DLQ
slug: message-queues-idempotency-and-dlq
objective: Implement idempotent queue consumers with deduplication keys, bounded exponential backoff and DLQ routing.
minutes: 50
---

## Why naive consumers fail

A message queue (RabbitMQ, Amazon SQS, Apache Kafka or BullMQ on Redis/Valkey) decouples producers from consumers and smooths traffic spikes (*load leveling*). Yet virtually every production broker defaults to **at-least-once** delivery: if a worker charges a card and crashes before sending `ACK`, or exceeds the visibility timeout, the broker **redelivers the exact same message** to another worker.

Without idempotency, that redelivery double-charges customers, deducts stock twice or triggers duplicate notifications.

## Idempotency keys and durable tracking

A consumer is **idempotent** when handling the same message once or five times yields the exact same final state. To guarantee this, every message carries a stable **idempotency key** minted by the producer (such as `charge:order_8491`).

The critical design decision is **where** processed keys live:

- ✗ **An in-memory `Set` inside the Node.js process:** wiped on container restart and invisible to sibling replicas.
- ✓ **Shared durable storage:** a `processed_messages (idempotency_key PRIMARY KEY)` table written inside the **same ACID transaction** as the domain mutation, or an atomic durable state record in Redis/Valkey (`SET key status NX EX ttl`) when no relational transaction exists.

Check the key **before** running any side effect. If it is already recorded as completed, skip execution and `ACK` immediately. Mark a key as processed only after the work succeeds—a failed attempt must never block a later retry or manual replay.

## Bounded retries with exponential backoff

Not every failure should be retried. A resilient consumer classifies errors before scheduling another attempt:

| Failure class | Examples | Right action |
|---|---|---|
| **Transient** | Network timeout, HTTP `503`/`429`, temporary deadlock | Retry with bounded exponential backoff (+ jitter in production) |
| **Permanent (*poison pill*)** | Malformed JSON, Zod schema mismatch, HTTP `400`/`422` | Route directly to the **DLQ** without wasting retries |

Delay grows exponentially up to an upper cap so retries never hammer a struggling dependency:

```js
// Bounded exponential backoff (add jitter in production to prevent retry storms)
function computeBackoffMs(attempt, baseDelayMs, maxDelayMs) {
  return Math.min(maxDelayMs, baseDelayMs * 2 ** (attempt - 1));
}
```

## Dead-Letter Queue (DLQ) and safe replay

When a poison message loops back onto the main queue indefinitely, it wastes worker capacity and can stall healthy traffic (*head-of-line blocking*). A **Dead-Letter Queue (DLQ)** isolates messages that hit a permanent error or exhaust `maxAttempts`, preserving the original payload, failure reason and attempt count for inspection.

Common production antipatterns:

- ✗ **Unbounded retries** or fixed 100 ms delays → ✓ Set a strict `maxAttempts` ceiling (3–5) and capped backoff.
- ✗ **Treating the DLQ as an unmonitored graveyard** → ✓ Alert on DLQ depth and maintain a tested replay procedure.

:::callout[DLQ replay depends on idempotency]{type="warning"}
Once you fix a bug and replay messages from the DLQ back into the primary queue, some entries may overlap with already-completed deliveries. Only an idempotent consumer makes bulk replay safe without risking corrupt state.
:::
