---
title: Data scaling, partitioning and sharding
slug: data-scaling-partitioning-and-sharding
objective: Choose between vertical scaling, read replicas, partitioning and sharding with consistent hashing and hot-key mitigation.
minutes: 45
---

## Vertical scaling and read replicas before going distributed

Distributing a database multiplies operational overhead: you give up local `JOIN`s, global foreign keys and straightforward ACID transactions. Exhaust index tuning, connection pooling and **vertical scaling** first—a single modern PostgreSQL server with NVMe storage and hundreds of gigabytes of RAM comfortably handles tens of thousands of QPS without distributed complexity.

When reads saturate primary CPU, add **read replicas** fed via WAL streaming. Their primary trade-off is **asynchronous replication lag**: during write bursts, a replica can trail by tens of milliseconds or several seconds. If a user edits their profile and the immediate refresh lands on a lagging replica, they see stale state (violating *read-your-own-writes*). Mitigate this by routing a writer's own reads to the primary for a short window, keeping critical flows on the primary or waiting for a minimum LSN watermark.

## Partitioning versus sharding

Teams routinely conflate both techniques, even though they solve different bottlenecks:

| Strategy | Scales reads | Scales writes | Local `JOIN`s | When to use |
|---|---|---|---|---|
| **Vertical scaling** | Yes (up to HW cap) | Yes (up to HW cap) | Yes | Dataset < a few TB fitting on one node |
| **Read replicas** | Yes (linearly) | No (single primary) | Yes | >80% read workloads tolerating lag |
| **Declarative partitioning** | Improves (pruning) | No (same node) | Yes | Huge PostgreSQL tables, fast retention drops |
| **Horizontal sharding** | Yes | Yes (multi-node) | Intra-shard only | Write IOPS or storage outgrow one machine |

PostgreSQL **declarative partitioning** (`RANGE` by timestamp, `LIST` or `HASH`) splits one logical table into smaller physical segments **inside the same instance**: B-tree indexes stay compact, `VACUUM` runs faster and old partitions drop in milliseconds via `DROP TABLE`. **Sharding** distributes rows across **independent database nodes** using a **shard key**, scaling write throughput at the cost of cross-shard joins and distributed transactions.

## Consistent hashing and hot-key mitigation

Routing keys with `hash(key) % N` breaks during rescaling: moving from 4 to 5 shards remaps roughly 80% of keys, triggering massive migrations or cache storms. **Consistent hashing** maps both nodes and keys onto a hash ring (`0..2³²−1`); adding one balanced shard (from `N` to `N + 1` nodes) moves only `1 / (N + 1)` of all keys. Assigning **virtual nodes (vnodes)**—dozens or hundreds of ring positions per physical server—smooths skew and matches heterogeneous hardware capacities.

Yet consistent hashing balances **key count**, not **traffic skew**. When a viral SKU or celebrity account draws 50,000 requests/s (**hot key**), every request still hits one shard. Mitigate by access pattern:

- **Read hot keys:** layer a tiny in-process L1 cache in front of Valkey/Redis replicas with jittered TTLs.
- **Write hot keys:** apply **key salting** (such as `sku_42#0`..`sku_42#9`) to spread writes across shards and aggregate on read, or isolate whale tenants onto dedicated shards.

:::callout[Picking a shard key is nearly irreversible]{type="warning"}
Using a monotonic timestamp (`created_at`) or a low-cardinality column (`country`) as your shard key funnels all live writes into a single hot shard. Choose a high-cardinality key matching your dominant query path (`tenant_id`, `user_id`) so >95% of queries stay single-shard.
:::

- `✗` Sharding a 300 GB PostgreSQL database before tuning queries or trying declarative table partitioning.
- `✓` Exhausting vertical scaling, read replicas and local partitioning first, sharding only when writes outgrow one node and planning for hot keys.
