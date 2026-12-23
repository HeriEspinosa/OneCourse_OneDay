---
title: Message queues, idempotency and DLQ
slug: message-queues-idempotency-and-dlq
objective: Implement idempotent queue consumers with deduplication keys, bounded exponential backoff and DLQ routing.
minutes: 50
---

## The real-world situation

Natalia maintains the service that processes payment *webhooks* for a subscription platform. Each "payment confirmed" event enters a queue and a consumer activates the subscription, adds the credit to the balance and sends an email. After a ten-minute outage at the email provider, several customers receive the credit two and three times: the consumer had added the balance, failed to send the email and retried the whole message.

In addition, an event with a new format the code does not understand has been retrying nonstop for two days, consuming resources and flooding the logs, while transient errors are retried immediately and in a loop, hammering the provider right when it is saturated. Natalia needs a consumer that can receive the same message several times without consequences and that tells what to retry from what to set aside.

## The concept

**At-least-once delivery.** Most queueing systems (SQS, RabbitMQ, Kafka, BullMQ) guarantee that a message is delivered **at least once**: if the consumer does not acknowledge in time, the message comes back. End-to-end exactly-once delivery does not exist in general, so duplicates are normal and the consumer must tolerate them.

**Idempotency.** A consumer is idempotent if processing the same message twice has the same effect as processing it once. The usual technique is a **deduplication key**, such as the provider event identifier. Before applying effects, you check whether the key was already processed successfully; if so, you acknowledge the message and do nothing. Ideally the key is recorded in the same transaction as the main effect, so one never exists without the other.

**Transient and permanent errors.**

| Type | Example | What to do |
|---|---|---|
| **Transient** | *Timeout*, service down, rate limit | Retry with growing waits |
| **Permanent** | Invalid format, data that breaks a rule | Do not retry: set aside in the DLQ |

**Bounded exponential backoff.** Each retry waits twice as long as the previous one, up to a maximum: `delay = min(maxDelay, base × 2^(attempt − 1))`. Adding random variation (*jitter*) keeps thousands of messages from retrying at the same instant. An attempt limit prevents retrying forever.

**Dead-letter queue (DLQ).** Messages with permanent errors or that exhaust their attempts go to a DLQ, where they do not block the rest. A DLQ needs an alarm, an owner and a procedure to **replay** messages once the problem is fixed. That is why a message sent to the DLQ must not be marked as processed: it has to be able to run again.

**External effects.** If a step calls a third party (sending an email, charging a card), it is best to split it into its own message or use the idempotency key that third party offers, so retrying one step does not repeat the others.

## Worked example

Natalia redesigns the consumer around four decisions.

**Deduplication:** the provider event identifier becomes the key. On processing, one transaction inserts the key into the `processed_events` table and adds the balance; if the key already exists, the insert fails, the transaction rolls back and the message is acknowledged as a duplicate.

**Separating effects:** the email is no longer sent within the same processing. The consumer publishes a `send_receipt` message with its own key, and an email provider failure only retries the email, never the credit.

**Classifying errors:** *timeouts* and 429 or 503 responses are transient; validation errors are permanent. With `maxAttempts: 5`, `baseDelayMs: 1000` and `maxDelayMs: 30000`, a transient error is retried after 1, 2, 4 and 8 seconds; if the fifth attempt fails, the message goes to the DLQ.

**A watched DLQ:** an alarm fires on the first message in the DLQ. The event with the new format reaches the DLQ on its first attempt, with no loops; the team adapts the code and replays it. Since it was not marked as processed, the replay applies the credit exactly once.

In the next email provider outage, nobody receives duplicate credits: emails are delayed a few minutes and sent when the provider recovers.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Assuming exactly-once delivery | Duplicate effects | Idempotent consumer with a deduplication key |
| Retrying permanent errors | Infinite loops and wasted resources | Send to the DLQ on the first attempt |
| Immediate, unlimited retries | Saturating the service that is already failing | Bounded exponential backoff with jitter |
| Marking DLQ messages as processed | Replay does nothing | Record the key only after success |
| Several external effects in one message | Retrying one repeats the others | One message per external effect |

## Professional judgment

Assume every message will arrive more than once, out of order and at the worst moment. If your consumer is correct in that scenario, it will be correct in the normal one too.

Classify errors with intent. Retrying only makes sense if the next attempt can go better; otherwise it delays the problem and consumes resources. A DLQ with an alarm and a replay procedure turns failures into visible work.

Design idempotency around the effects that matter to the business: balances, charges, shipments. A deduplication key recorded in the same transaction as the effect is the simplest way to guarantee it is never applied twice.

## Checklist

- [ ] Every message has a stable deduplication key.
- [ ] The key is recorded in the same transaction as the main effect.
- [ ] Errors are classified as transient or permanent.
- [ ] Retries use bounded exponential backoff, with jitter and an attempt limit.
- [ ] The DLQ has an alarm, an owner and a replay procedure.

:::callout[Key idea]{type="key"}
With at-least-once delivery, duplicates are normal: deduplicate with a key recorded alongside the effect, retry only transient errors with bounded backoff, send permanent ones to a watched DLQ and keep replay working by not marking failed messages as processed.
:::
