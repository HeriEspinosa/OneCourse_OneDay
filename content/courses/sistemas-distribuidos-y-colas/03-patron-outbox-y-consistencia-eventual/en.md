---
title: Transactional Outbox and eventual consistency
slug: transactional-outbox-and-eventual-consistency
objective: Design reliable event publishing with Transactional Outbox, at-least-once delivery and sagas to eliminate dual-write bugs.
minutes: 45
---

## The dual-write bug

When a service updates its relational database and publishes an event to a message broker inside the same HTTP handler, it writes to two independent systems without a shared transaction. Sooner or later, one succeeds and the other fails:

- ✗ **Database first, broker second:** the order commits (`COMMIT`), then the process crashes or the broker rejects the connection before publishing → **silently lost event** (the order exists, yet billing and shipping never hear about it).
- ✗ **Broker first, database second:** the event lands in the queue and the transaction then hits `ROLLBACK` on a constraint violation → **phantom event** (billing charges for an order that never persisted).

Two-phase commit (*2PC / XA*) attempts to couple both systems, but blocks locks when the coordinator fails, adds latency overhead and is unsupported by most modern brokers.

## The Transactional Outbox pattern

The industry-standard fix collapses both writes into **one local ACID transaction**. Inside the same transaction that mutates your domain table, insert a pending event row into an `outbox_events` table:

```sql
BEGIN;
  INSERT INTO orders (id, customer_id, total_cents)
  VALUES ($1, $2, $3);

  INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
  VALUES ($4, $1, 'order.created', $5);
COMMIT;
```

If the transaction rolls back, the event disappears with it. If it commits, a separate **Message Relay** reads unpublished rows and pushes them to the broker via one of two mechanisms:

| Relay mechanism | How it works | Advantage | Operational cost |
|---|---|---|---|
| **Polling publisher** | Periodic query (`SELECT ... FOR UPDATE SKIP LOCKED`) then sets `published_at` | Simple to implement on any SQL engine | Latency tied to poll interval plus steady DB query load |
| **CDC (*log tailing*)** | Tools like Debezium stream the PostgreSQL WAL or MySQL binlog | Millisecond latency with zero polling queries | Extra infrastructure component to deploy and monitor |

## The myth of exactly-once vs effectively-once processing

A relay can publish an event to the broker and crash one millisecond before marking the outbox row as published. On restart, it republishes the same row. Therefore Transactional Outbox guarantees **at-least-once** delivery, never end-to-end *exactly-once*.

True end-to-end *exactly-once* delivery across distributed systems with external side effects does not exist because a crash window always separates execution from acknowledgement. Production teams achieve **effectively-once** processing by pairing **Transactional Outbox** on the producer with an **idempotent consumer** on the receiver.

## Sagas: orchestration vs choreography

When a workflow spans multiple services with separate databases (order → payment → inventory → shipping), replace distributed transactions with a **saga**: a sequence of local transactions where each step defines a **compensating action** to undo its effect if a later step fails.

| Style | Flow control | When to use it | Primary risk |
|---|---|---|---|
| **Choreography** | Each service reacts to events and emits the next | Short workflows (2–3 services) needing loose coupling | Hard to observe global state; risk of cyclic event chains |
| **Orchestration** | A central coordinator (dedicated service or Temporal) drives steps and compensations | Multi-step workflows with timeouts, branches and explicit rollbacks | Leaking too much domain business logic into the orchestrator |

:::callout[Identify the pivot transaction]{type="tip"}
Mark the **pivot step** in every saga (for example, capturing payment). Steps before the pivot must be compensatable (release reserved stock); steps after the pivot must be retriable until they succeed (create shipping label), because past the pivot the saga moves forward.
:::
