---
title: Transactional Outbox and eventual consistency
slug: transactional-outbox-and-eventual-consistency
objective: Design reliable event publishing with Transactional Outbox, at-least-once delivery and sagas to eliminate dual-write bugs.
minutes: 50
---

## The real-world situation

Fernando leads the orders service of a delivery platform. When creating an order, the code publishes the `order.created` event to Kafka and then runs the `INSERT` in PostgreSQL. When the `INSERT` fails on a constraint, the event has already been published: the kitchen service prepares orders that do not exist. Reversing the order brings the opposite problem: if Kafka does not respond right after the transaction commits, the order exists but nobody hears about it. Audits show 0.3% of orders have one of the two problems.

In addition, the order flow coordinates payment, kitchen and delivery, and when delivery fails after charging, someone has to refund the money by hand. Fernando needs the database and the events to be unable to fall out of sync, and failures midway through a flow to resolve themselves.

## The concept

**The dual-write problem.** Writing to two systems (a database and a *broker*) without a shared transaction always leaves a window in which one completes and the other does not. No ordering of the two operations solves it, and two-phase commit (2PC) between the database and the *broker* is usually impractical or unsupported.

**Transactional Outbox.** The solution is to write only once, to the database. In the same transaction that creates the order, a row is inserted into the `outbox` table with the event to publish. If the transaction commits, both exist; if it rolls back, neither does. Then a **relay** process reads the table and publishes the events to the *broker*, marking them as sent.

| Relay | How it works | Pros and cons |
|---|---|---|
| **Polling** | Periodically queries the `outbox` table | Simple; adds load and latency depending on the interval |
| **CDC** | Reads the database change log (for example, Debezium on the PostgreSQL WAL) | Low latency and no periodic queries; more infrastructure |

**At least once and idempotent consumers.** The relay may publish an event and crash before marking it as sent: on restart, it will publish it again. The outbox guarantees **at-least-once** delivery; combined with idempotent consumers that deduplicate by event identifier, the result is **effectively-once** processing.

**Ordering.** If order matters, events of the same aggregate (for example, one order) are published with the same partition key, so they arrive in order at the same consumer.

**Sagas.** A flow spanning several services cannot be a single transaction. A **saga** splits it into local steps, each with its **compensation** if a later step fails. It can be coordinated through **choreography** (each service reacts to events) or **orchestration** (an explicit coordinator, such as Temporal or Step Functions, drives the steps). The point of no return is called the **pivot transaction**: before it, steps are compensated; after it, they are retried until they complete.

## Worked example

Fernando introduces the `outbox` table with columns `id`, `aggregate_id`, `type`, `payload`, `created_at` and `published_at`. Creating an order becomes a single transaction: `INSERT INTO orders` and `INSERT INTO outbox`. Phantom orders and lost events disappear.

For the relay, Fernando starts with *polling*: every second, it reads up to 500 unpublished events, ordered by `created_at`, and publishes them to Kafka using `aggregate_id` as the key. Its theoretical capacity is 500 events per second, and the real peak is 180, so there is headroom. A daily job deletes events published more than seven days ago. When volume grows, the plan is to move to CDC with Debezium.

The kitchen and delivery consumers store each processed event identifier in their own table, in the same transaction as their effect. When the relay restarts and republishes a dozen events, they are discarded as duplicates.

For the full flow, Fernando picks orchestration because there are six steps, timeouts and conditional compensations. The orchestrator charges, reserves the kitchen and assigns a courier; if no courier is available within 15 minutes, it cancels the reservation and refunds the payment. Confirmation to the restaurant is the pivot transaction: from there on, delivery is retried until it completes. Manual refunds disappear.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Publishing and writing to the database separately | Phantom or lost events | Outbox in the same transaction |
| Assuming the relay publishes exactly once | Duplicates that break consumers | Idempotent consumers |
| An outbox table that grows without limit | Slow queries and a full disk | Periodic cleanup of published events |
| Random partition keys | Events of one order arrive out of order | One key per aggregate |
| Multi-service flows without compensations | Half-finished states and manual fixes | Sagas with a compensation per step |

## Professional judgment

Distrust any code that writes to two systems in a row and assumes both will succeed. Ask what happens if the process dies between the two lines; if the answer is "they get out of sync", you need an outbox or an equivalent design.

Accept eventual consistency and make it explicit. For a few milliseconds or seconds, the order exists and the event has not yet been processed; design screens and processes to tolerate that instead of pretending it does not happen.

Choose choreography for short, stable flows and orchestration when there are many steps, timeouts and compensations: keeping the flow state in one place makes it easier to understand, debug and change.

## Checklist

- [ ] No service publishes events outside its database transaction.
- [ ] The relay publishes with a per-aggregate key and marks what was published.
- [ ] Consumers are idempotent by event identifier.
- [ ] The outbox table is cleaned up periodically and its lag is monitored.
- [ ] Multi-service flows have compensations and a defined pivot transaction.

:::callout[Key idea]{type="key"}
Do not write to two systems at once: store the event in the same transaction as the data with an outbox, publish it with a relay that may repeat, make consumers idempotent and coordinate long flows with sagas that compensate each step.
:::
