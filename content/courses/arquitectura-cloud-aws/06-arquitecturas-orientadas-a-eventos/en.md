---
title: Event-driven and serverless architectures
slug: event-driven-architectures
objective: Design asynchronous flows with SQS, SNS, EventBridge, and Step Functions using retries, dead-letter queues, and idempotency.
minutes: 50
---

## The real-world situation

Ramón works on a food delivery app. When a customer confirms an order, the API synchronously calls four services in a chain: payment, inventory, confirmation email and invoicing. If invoicing is slow, the customer waits; if it fails, the whole order returns an error even though payment has already gone through. During Friday dinner, the p99 latency of confirmation reaches 9 seconds and 3% of orders fail.

To relieve the pressure, the team put an SQS queue in front of the email service, but new problems appeared: some customers get two or three identical emails, and a message with an invalid format has been retried nonstop for two days, burning invocations. Ramón needs to redesign the flow so the customer does not wait for what is not needed, failures do not spread, and retries do not duplicate effects.

## The concept

**Synchronous versus asynchronous.** In a synchronous chain, every service's availability and latency add up in the customer's experience. In an **event-driven** design, the service that does the essential work publishes a fact ("order confirmed") and the others react when they can. The customer only waits for what is essential.

| Service | Pattern | When to use it |
|---|---|---|
| **SQS** | Point-to-point queue | Spread work across consumers and absorb spikes |
| **SNS** | Publish-subscribe (*fan-out*) | Deliver the same message to several subscribers |
| **EventBridge** | Event bus with rules | Route events by content across services and accounts; archive and replay |
| **Step Functions** | Workflow orchestration | Stateful steps, waits, retries and compensations |

**At-least-once delivery.** Standard SQS queues guarantee a message is delivered **at least once** and do not guarantee order; **FIFO** queues keep order per message group and remove duplicates within a 5-minute window. Since duplicates are possible, the consumer must be **idempotent**: processing the same message twice must have the same effect as processing it once. The usual approach is to record each processed identifier, for example in DynamoDB with a conditional write.

**Bounded retries.** When a consumer receives a message, it stays invisible for the **visibility timeout**; if it is not deleted in time, it returns to the queue. For Lambda, a visibility timeout of at least six times the function timeout is recommended. Each receive increments a counter and, when it reaches `maxReceiveCount`, the *redrive policy* moves the message to a **dead-letter queue** (DLQ), where it is investigated without blocking the rest. With batches, `ReportBatchItemFailures` returns only the failed messages to the queue.

**Orchestration and compensation.** When several steps must complete or be undone together, Step Functions coordinates the flow and applies the **saga** pattern: if invoicing fails after payment, a compensation runs (for example, a refund) instead of leaving the system half-done.

## Worked example

Ramón cuts the synchronous path down to the essentials: the API charges the payment and reserves inventory, saves the order and responds to the customer. On confirmation, it publishes an `OrderConfirmed` event to EventBridge. Three rules route it to three SQS queues: email, invoicing and analytics. If invoicing goes down, its messages wait in its queue and the customer never notices. The p99 latency of confirmation drops from 9 seconds to 420 ms.

For the duplicate emails, the consumer stores each processed order ID in DynamoDB with a conditional write: if the ID already exists, it discards the message without sending anything. Double emails disappear even when SQS delivers a message twice.

For the poison message, `maxReceiveCount: 5` and a DLQ with an alarm are configured. With that policy, a message that always fails stops being retried after five attempts and sits isolated in the DLQ for someone to review; one that fails twice because of a transient error is processed on the third attempt. After fixing the format, the team sends the DLQ messages back to the source queue with the *redrive* feature. Finally, automatic refunds are implemented as a saga in Step Functions: if the invoice cannot be issued within 24 hours after several retries, the flow notifies support instead of leaving the order in an unknown state.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Long synchronous chains between services | Latency and failures accumulate | Events for everything not essential to the response |
| Non-idempotent consumers | Duplicate emails, charges or records | A record of processed IDs with conditional writes |
| No DLQ or `maxReceiveCount` | A poison message is retried forever | A bounded redrive policy and an alarm on the DLQ |
| A visibility timeout shorter than processing | The message is processed twice in parallel | A generous visibility timeout relative to the function timeout |
| Assuming order in standard queues | Events applied in the wrong order | FIFO queues with message groups or order-tolerant logic |
| Manual compensations | Orders charged but not invoiced for days | Sagas orchestrated with Step Functions |

## Professional judgment

Ask what the customer needs to wait for and what they do not. Everything not essential to the response is a candidate to happen later, from an event. That separation improves latency, isolates failures and lets each part scale independently.

Assume every message may arrive twice, late or out of order, and design consumers so it does not matter. Idempotency is not an optimization: it is the condition that makes retries safe.

Put limits on retries and make failures visible. A DLQ without an alarm is a silent graveyard; a DLQ with an alarm, an owner and a reprocessing procedure is a safety net. And when several steps must complete together, orchestrate the flow and define each step's compensation before you need it.

## Checklist

- [ ] The synchronous path contains only what is essential to answer the customer.
- [ ] Every consumer is idempotent against duplicate messages.
- [ ] Every queue has a `maxReceiveCount`, a DLQ and an alarm on it.
- [ ] The visibility timeout is generous relative to processing time.
- [ ] Multi-step flows have defined compensations.

:::callout[Key idea]{type="key"}
Publish events for everything the customer does not need to wait for, make consumers idempotent because messages can arrive twice, bound retries with a monitored DLQ, and orchestrate with compensations the flows that must complete together.
:::
