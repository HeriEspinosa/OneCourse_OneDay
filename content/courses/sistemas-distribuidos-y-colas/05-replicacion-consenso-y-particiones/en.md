---
title: Replication, consensus and network partitions
slug: replication-consensus-and-partitions
objective: Analyze consistency models, quorums and consensus to choose replication and failover designs that withstand network partitions.
minutes: 50
---

## The real-world situation

Jorge is an architect at a retail chain that also sells online. Inventory lives in PostgreSQL with a primary and an asynchronous replica in another zone. A *script* watches the primary and, if it does not respond within ten seconds, promotes the replica. One Tuesday, a network failure isolates the primary from the *script*, but not from the application servers in its zone. The *script* promotes the replica and, for four minutes, there are **two primaries** accepting writes. 340 units that do not exist get sold.

In addition, customers complain that after buying, the page still shows the old stock: reads go to the replica, which lags a few seconds behind. And when reviewing the incident, the team discovers that writes from the last eight seconds before promotion were lost, because they had not reached the replica. Jorge needs to understand what guarantees the system offers and which ones it should offer.

## The concept

**Synchronous and asynchronous replication.** With asynchronous replication, the primary confirms the write without waiting for the replica: it is fast, but if the primary fails, whatever the replica did not yet have is lost. That **replication lag** determines the real RPO. With synchronous replication, the primary waits for at least one replica to confirm: nothing confirmed is lost, at the cost of more latency.

**Consistency models.** Not all data needs the same guarantee:

| Model | Guarantee | Example use |
|---|---|---|
| **Strong (linearizable)** | Every read sees the latest confirmed write | Stock at sale time, balances |
| **Read your writes** | A user always sees their own writes | Viewing the order just placed |
| **Monotonic reads** | A user never sees data older than already seen | Order history |
| **Eventual** | Replicas eventually converge | View counters, recommendations |

**CAP and PACELC.** During a **network partition**, a distributed system must choose between keeping responding (availability) or guaranteeing there is no contradictory data (consistency): it cannot have both. PACELC adds that, even without a partition, there is a trade-off between latency and consistency.

**Quorums.** With N replicas, if each write is confirmed on W and each read queries R, the condition `R + W > N` guarantees every read touches at least one replica holding the latest write. With N = 3, W = 2 and R = 2, it holds: 4 > 3.

**Consensus and leader election.** Algorithms like Raft or Paxos let a group of nodes agree even when some fail, as long as there is a **majority**. A 3-node cluster tolerates 1 failure; a 5-node one, 2. That is why odd numbers are used: 4 nodes tolerate the same as 3. A leader only acts as such while the majority recognizes it, and the minority side of a partition stops accepting writes.

**Fencing tokens.** An old leader may believe it still is one, for example after a long pause. Each new leader gets an increasing number (*fencing token*) and storage rejects writes carrying a number lower than the last one seen. That way, the isolated primary cannot corrupt data even if it is still alive.

## Worked example

Jorge redesigns the inventory cluster. It moves to three PostgreSQL nodes in three zones, managed with Patroni on top of a three-member consensus store (etcd). There can be only one primary: the one holding the leadership *lock* in etcd, renewed continuously. If the primary is isolated in a minority partition, it loses the *lock*, stops accepting writes and demotes itself; the majority elects a new leader. A double primary becomes impossible.

To avoid losing confirmed writes, synchronous replication to at least one replica is enabled: each write waits until another node has it. Write latency rises from 2 to 4 ms, acceptable for inventory. Before, with 400 writes per second and an 8-second lag, a failure could lose about 3,200 writes; now, no confirmed write is lost.

For reads, Jorge distinguishes by need: the stock check at sale time always goes to the primary; so does the page of an order just placed, for a few seconds after purchase (read your writes); the catalog and recommendations read from replicas and tolerate a few seconds of lag.

Finally, the cached reservation system uses a *fencing token* on every write: a process that loses leadership cannot commit stale reservations.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Failover driven by a timeout *script* | Two primaries in a partition | Consensus-based leader election with a majority |
| An even number of consensus nodes | More cost without more tolerance | 3 or 5 nodes |
| Reading freshness-critical data from async replicas | Wrong stock or balances | Read from the primary or with session guarantees |
| Ignoring replication lag | Unknown real RPO | Measure it and alert on it |
| Leaders without *fencing* | An old leader corrupts data | *Fencing tokens* on every write |

## Professional judgment

Decide consistency per piece of data, not per system. Stock at sale time and an account balance need strong guarantees; a view counter does not. Paying latency for consistency where it is not needed is waste; not paying it where it is needed is an incident.

Network partitions are not hypothetical: they happen between zones, between data centers and inside a single cluster. Always ask what each component does when it cannot talk to the others, and make sure the answer is not "carry on as if nothing happened".

Use proven tools for consensus instead of inventing it. Patroni, etcd, ZooKeeper, KRaft or distributed databases already solve leader election; your job is to configure them well and test them with real failures.

## Checklist

- [ ] Each data type has a defined consistency model.
- [ ] Failover uses majority consensus, not just a timeout.
- [ ] Consensus clusters have an odd number of nodes.
- [ ] Replication lag is measured and has alerts.
- [ ] Leaders use *fencing* to block writes from old leaders.

:::callout[Key idea]{type="key"}
Choose consistency per piece of data, use quorums with `R + W > N` and majority consensus so a partition never produces two leaders, add *fencing* against old leaders and measure replication lag to know how much you can lose.
:::
