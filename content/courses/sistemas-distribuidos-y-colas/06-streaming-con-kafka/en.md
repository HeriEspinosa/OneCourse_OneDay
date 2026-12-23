---
title: 'Streaming with Kafka: partitions, ordering and consumers'
slug: streaming-with-kafka
objective: Diagnose Kafka consumer lag and decide partitions, keys, groups and delivery to scale without losing the ordering you need.
minutes: 50
---

## The real-world situation

Carmen is a data engineer at a marketplace. Every order goes through the Kafka `orders` *topic*, with 12 partitions, and a consumer group processes them to update inventory and billing. On the first day of the sales, the group *lag* starts growing and does not stop: by mid-morning there are 700,000 pending messages and customers see orders "in progress" for an hour.

The team scales from 12 to 30 consumers, but nothing improves: 18 of them sit idle. In addition, every time an instance is added, the whole group stops for a few seconds to rebalance. And one partition accumulates far more lag than the others, because a large seller generates 30% of the orders and its identifier is the partition key. Carmen needs to understand why the system does not scale and what to change without breaking order sequencing.

## The concept

**Topics, partitions and ordering.** A *topic* is split into partitions, and each partition is an ordered log. Kafka guarantees ordering **only within a partition**. Each message **key** decides its partition: all messages with the same key go to the same partition and are processed in order.

**Consumer groups.** In a group, each partition is consumed by **only one** member at a time. That is why a group's maximum parallelism is the number of partitions: with 12 partitions, consumer number 13 sits idle. Changing the partition count of an existing *topic* changes which key goes to which partition, so it should be planned.

**Rebalances.** When a consumer joins, leaves or takes too long to poll (`max.poll.interval.ms`), the group redistributes partitions. With the classic protocol, the whole group stopped. Kafka 4.0, released in March 2025, removed ZooKeeper (it runs only on KRaft) and made the new consumer group protocol generally available, which greatly reduces those pauses; clients enable it with `group.protocol=consumer`.

**Hot partitions.** If one key concentrates a lot of traffic, its partition becomes a bottleneck, because a single consumer processes it. The fix is choosing a key with just the right granularity: the one ordering requires, no more.

**Delivery and *offsets*.** The consumer commits the *offset* it has processed up to. Committing after processing gives at-least-once delivery, with possible duplicates; committing before can lose messages. The idempotent producer and Kafka transactions allow exactly-once **within Kafka**; towards external systems, you need idempotent consumers.

**Queues on Kafka.** Kafka 4.2, from February 2026, declared *share groups* production-ready: several consumers can share one partition with per-message acknowledgment, as in a queue. They are useful when ordering does not matter and you want more parallelism than partitions.

**Poison messages.** A message that always fails blocks its partition if retried forever. It is moved to a dead-letter *topic* and processing moves on.

## Worked example

Carmen measures first. Each message takes 5 ms to process: one consumer handles 200 messages per second and all 12 together, 2,400. The sales peak is 3,600 per second, so lag grows by 1,200 messages per second: 720,000 in ten minutes. Adding consumers does not help because there are only 12 partitions.

Carmen acts on three fronts. **Per-message performance:** database writes are batched, dropping processing from 5 to 2 ms per message, 500 messages per second per consumer. **Partition key:** ordering only matters within each order, not across all of a seller's orders, so the order identifier becomes the key. The large seller's hot partition, which received 1,080 messages per second, disappears. **Partitions:** a new *topic* with 24 partitions is created and producers are migrated in a quiet window, instead of expanding the current one mid-campaign.

For rebalances, clients are upgraded to the new group protocol, and messages that fail three times are moved to a dead-letter *topic*. With 24 consumers at 500 messages per second, capacity is 12,000 per second, more than three times the peak. In the next campaign, lag never exceeds a few seconds.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| More consumers than partitions | Idle consumers, no extra throughput | Size partitions for the parallelism needed |
| A key that is too coarse | Hot partitions | A key with just the granularity ordering needs |
| Expanding partitions without a plan | Messages of one key split across partitions | New *topic* or planned migration |
| Slow processing inside the poll loop | Rebalances from `max.poll.interval.ms` | Batch processing or more parallelism |
| Retrying a poison message forever | A blocked partition | Dead-letter *topic* |

## Professional judgment

Start with the ordering question: which messages must be processed in sequence? The answer defines the key, and the key defines how much you can parallelize. Asking for more ordering than needed is the most common reason Kafka does not scale.

Size with numbers: messages per second at peak, processing time per message and headroom. If the math says you need more consumers than partitions, scaling instances will not fix it.

Watch lag per partition, not only the total: a single stuck partition can delay an entire seller's customers while the average looks healthy.

## Checklist

- [ ] The partition key reflects the minimum ordering the business needs.
- [ ] The partition count covers peak parallelism with headroom.
- [ ] Lag is monitored per partition and per group.
- [ ] Clients use the new group protocol and processing stays within poll intervals.
- [ ] There is a dead-letter *topic* and consumers are idempotent.

:::callout[Key idea]{type="key"}
In Kafka, ordering exists only per partition and a group's parallelism is capped by the partition count: choose the key with the minimum ordering needed, size partitions with numbers, watch lag per partition and set poison messages aside.
:::
