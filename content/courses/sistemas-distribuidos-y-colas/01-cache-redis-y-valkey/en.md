---
title: Distributed caching with Redis 8 and Valkey
slug: distributed-caching-redis-8-and-valkey
objective: Choose caching patterns, jittered TTLs, eviction policies and Redis 8 vs Valkey licensing based on workload constraints.
minutes: 45
---

## Read and write patterns

A distributed cache cuts latency and shields your primary database, at the cost of holding a secondary copy that can drift out of sync. Your pattern choice depends on the read/write ratio and how much staleness the domain tolerates.

| Pattern | Flow | Main advantage | Primary risk |
|---|---|---|---|
| **Cache-aside** (lazy loading) | App reads cache; on a miss, queries DB and populates cache | Stores only requested data; survives cache outages | Slow first read (*cold start*) and stale values until expiry or invalidation |
| **Write-through** | Every write updates cache and DB synchronously | Cache stays warm and consistent after writes | Higher write latency and memory spent on keys rarely read |
| **Write-behind** | Writes to cache and flushes to DB asynchronously | Highest write throughput under heavy ingestion | Data loss if the cache node crashes before flushing |

For most read-heavy APIs, **cache-aside** paired with explicit invalidation on critical writes (deleting the key after the database `COMMIT`, never before) delivers the best trade-off.

## Jittered TTLs and cache stampedes

When 50,000 cached keys expire at the exact same second (`TTL = 3600`), every request misses simultaneously and hammers the database. That synchronized surge is a **cache stampede** (*thundering herd*). The same failure happens when a single hot key receiving hundreds of requests per second expires at once.

```js
// ✓ Jittered TTL (±15%) to spread expirations over time
function ttlWithJitter(baseSeconds, spread = 0.15) {
  const factor = 1 + (Math.random() * 2 - 1) * spread;
  return Math.max(1, Math.round(baseSeconds * factor));
}
```

Complementary defenses against cache failure modes:

- **Hot-key stampedes:** coalesce concurrent rebuilds with *singleflight* (one recomputation per process), a short distributed lease (`SET lock:k 1 NX PX 3000`), or probabilistic early recomputation before the TTL expires.
- **Cache penetration:** repeated lookups for nonexistent IDs bypass the cache and hit the database every time. Mitigate with short-lived empty markers (*negative caching*, 15–60 s) or a Bloom filter.

Common antipatterns:

- ✗ **Uniform fixed TTL** on bulk-loaded keys → ✓ Always add ±10–20% random jitter.
- ✗ **Deleting the cache key before `COMMIT`** → ✓ Invalidate after the transaction commits so concurrent readers cannot repopulate the cache with stale data.

## Eviction policies (`maxmemory-policy`)

When memory reaches its cap, `maxmemory-policy` decides what the engine drops:

| Policy | Behavior | When to choose it |
|---|---|---|
| `allkeys-lfu` | Evicts the least frequently used keys | Heavily skewed workloads where a few hot keys dominate traffic |
| `allkeys-lru` | Evicts the least recently used keys | Pure general-purpose cache with temporal locality |
| `volatile-lru` / `volatile-ttl` | Evicts only keys that carry a TTL | Shared instance holding both ephemeral cache entries and persistent keys |
| `noeviction` | Rejects writes with an error when full | Queues, rate limiters or session stores where silent eviction breaks correctness |

## Licensing in 2026: Redis 8 vs Valkey

In March 2024 Redis left BSD-3-Clause for source-available terms (RSALv2 and SSPLv1), sparking **Valkey**—a Linux Foundation fork backed by major cloud providers. Valkey keeps the permissive **BSD-3-Clause** license and RESP2/RESP3 protocol compatibility alongside its own multithreaded I/O optimizations.

With **Redis 8**, Redis introduced a **tri-license model (AGPLv3, RSALv2, SSPLv1)** and bundled modules such as JSON, Search and TimeSeries into the core distribution. While **AGPLv3** is OSI-approved open source again, it imposes **network copyleft** obligations if you modify the server and expose it over a network.

:::callout[Practical selection rule]{type="key"}
Choose **Valkey** when legal policy or managed cloud parity requires permissive BSD-3-Clause terms with zero copyleft risk. Choose **Redis 8** when you depend on bundled Redis-specific features or commercial Redis support and legal review clears AGPLv3, RSALv2 or a commercial license.
:::
