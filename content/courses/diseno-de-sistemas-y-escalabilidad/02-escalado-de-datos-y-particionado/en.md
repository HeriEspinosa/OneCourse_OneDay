---
title: Data scaling, partitioning and sharding
slug: data-scaling-partitioning-and-sharding
objective: Choose between vertical scaling, read replicas, partitioning and sharding with consistent hashing and hot-key mitigation.
minutes: 50
---

## The real-world situation

A B2B SaaS database grows 15% a month. The PostgreSQL primary hits 85% CPU at peak hours, one large customer produces 20% of the writes, and the events table already has 2 billion rows. Part of the team wants to shard now; another part thinks it is premature. You are asked for a plan that scales for as long as needed without paying the complexity of a distributed system before its time.

## The concept

**Scale in order: cheap things first.** Distributing a database sharply increases operational complexity: you lose local `JOIN`s, global foreign keys, and simple ACID transactions. First exhaust indexes, the **connection pool** (PgBouncer in transaction mode), and **vertical scaling**: a PostgreSQL server with NVMe and plenty of RAM sustains tens of thousands of QPS.

**Read replicas.** When reads saturate the primary, add replicas that receive the WAL. The trade-off is **asynchronous replication lag**: under write spikes, a replica can fall hundreds of milliseconds or seconds behind and break read-your-own-writes (the user saves a change and, on reload, sees the old data). It is mitigated by sending the reads of whoever just wrote to the primary for a few seconds, or by waiting until the replica reaches a minimum WAL position.

**Partitioning versus sharding:**

| Strategy | Scales reads | Scales writes | Local `JOIN`s | When to apply it |
|---|---|---|---|---|
| Vertical scaling | Yes, up to the hardware limit | Yes, up to the limit | Yes | The database fits on one node |
| Read replicas | Yes | No, a single primary | Yes | Over 80% reads that tolerate lag |
| Declarative partitioning | Improves through partition pruning | No, same node | Yes | Huge tables and history purging |
| Horizontal sharding | Yes | Yes, multiple nodes | Only within a shard | Writes or volume exceed one node |

PostgreSQL's **declarative partitioning** (`RANGE` by date, `LIST`, or `HASH`) splits a logical table into physical segments **on the same server**: smaller indexes, faster `VACUUM`, and instant history deletion by dropping partitions. **Sharding** spreads rows across **independent servers** with a **shard key**, multiplying write capacity.

**Consistent hashing and virtual nodes.** With `hash(key) % N`, going from 4 to 5 shards relocates about 80% of the keys. **Consistent hashing** places nodes and keys on a ring; going from `N` to `N + 1` shards relocates only `1 / (N + 1)` of the keys. **Virtual nodes** split each server into many positions on the ring to balance the load.

**Hot keys.** Hashing balances keys, not skewed traffic: a viral key still saturates a shard. For hot reads, an in-process cache in front of Valkey/Redis with jittered TTLs; for hot writes, **salting** (`sku_42#0` … `sku_42#9`) and aggregation on read, or a dedicated shard for a huge customer.

**Global identifiers.** With several shards, each local sequence repeats numbers. Use unique, time-ordered identifiers such as **UUIDv7**, which PostgreSQL 18 generates with `uuidv7()`.

## Worked example

**Step 1. The cheap things.** `EXPLAIN ANALYZE` reveals two queries without an index that consumed 30% of the CPU. With PgBouncer, 4,000 application connections become 300 on the server.

**Step 2. Replicas.** Reports and searches go to two replicas; reads after a write go to the primary for five seconds.

**Step 3. Partitioning.** The events table is partitioned by month. The monthly purge goes from a six-hour `DELETE` to dropping a partition in seconds.

**Step 4. Sharding plan.** At the projected growth, the primary will hit its write limit in 14 months. `tenant_id` is chosen as the key, with consistent hashing, UUIDv7 identifiers, and a dedicated shard for the customer producing 20% of the traffic.

**Step 5. Global reports.** Reports that span every customer are served from an analytical store fed by change data capture (CDC), not from the shards.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Sharding without optimizing first | Complexity with no need | Indexes, pooling, vertical scaling, and replicas |
| Ignoring replica lag | Users who do not see their changes | Recent reads to the primary |
| Massive `DELETE` of history | Hours of load and bloat | Drop partitions |
| `hash % N` | Mass relocation when growing | Consistent hashing |
| A low-cardinality or date shard key | One shard takes everything | `tenant_id` or `user_id` |
| Global queries against the shards | Degraded transactional traffic | An analytical store with CDC |

## Professional judgment

- **Complexity is paid every day.** Shard only when writes exceed one node.
- **The shard key is nearly irreversible.** High cardinality and aligned with the dominant query.
- **Plan growth with data.** A 12-month projection decides when to act.
- **Separate transactional from analytical.** Each workload in the store that suits it.

## Checklist

- [ ] I optimized queries, indexes, and connections before scaling.
- [ ] Replicas have a strategy for reading your own writes.
- [ ] Huge tables are partitioned along the purge dimension.
- [ ] The shard key has high cardinality and keeps traffic within the shard.
- [ ] I use consistent hashing with virtual nodes and global identifiers.
- [ ] Hot keys and global reports have their own solution.

:::callout[Key idea]{type="key"}
Scale in order: indexes, connections, vertical scaling, replicas, and partitioning; sharding comes only when writes exceed one node. Then a good shard key, consistent hashing, and global identifiers make growth possible without relocating everything.
:::
