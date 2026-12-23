---
title: Distributed caching with Redis 8 and Valkey
slug: distributed-caching-redis-8-and-valkey
objective: Choose caching patterns, jittered TTLs, eviction policies and Redis 8 vs Valkey licensing based on workload constraints.
minutes: 50
---

## The real-world situation

Sergio is a backend engineer at an e-commerce site whose catalog receives 12,000 reads per second. To relieve PostgreSQL, the team added a cache with a one-hour TTL per product. It works almost always, but every hour on the hour the database CPU jumps to 100% for twenty seconds: the 40,000 keys preloaded together expire together. In addition, a *bot* queries millions of nonexistent product identifiers, which are never in the cache and always reach the database.

On top of that, the cache also holds job queues and rate limit counters, and when memory filled up it started evicting queue keys: billing jobs were lost. Leadership also asks whether to stay on Redis or move to Valkey. Sergio needs to sort all of this out.

## The concept

**Caching patterns.**

| Pattern | How it works | Main risk |
|---|---|---|
| **Cache-aside** | The app reads from the cache and, on a miss, from the database, then stores the result | Stale data if invalidation fails |
| **Read-through** | The cache itself loads the data on a miss | Depends on the cache knowing how to read the source |
| **Write-through** | Every write goes to cache and database together | Higher write latency |
| **Write-behind** | Writes go to the cache and are flushed later in batches | Lost writes if the cache fails before flushing |

Cache-aside is the most common. To update a value, write to the database first and then **delete** the cache key; the next read regenerates it.

**Three classic failures.**

- **Stampede:** many requests miss the same hot key at once and all recompute it. Mitigate with a single recomputation per key (*single flight* or a short lock) or by refreshing before expiry.
- **Avalanche:** many keys expire at the same time. Mitigate by adding **jitter**, a random variation of the TTL, for example ±10%.
- **Penetration:** requests for keys that do not exist are never cached. Mitigate by storing a "not found" marker with a short TTL (*negative caching*) or with a Bloom filter.

**Eviction policies.** When memory fills up, `maxmemory-policy` decides what to delete. For a pure cache, `allkeys-lru` or `allkeys-lfu` fits. For data that must not be lost, such as queues or rate limit counters, the right policy is `noeviction`: the write fails instead of silently deleting data. That is why caches and queues should not share an instance.

**Redis 8 and Valkey.** In 2024, Redis switched to a non-open license and the Linux Foundation created **Valkey** from Redis 7.2.4, under the BSD license. Redis 8 shipped in 2025 with an AGPLv3 license option, alongside the earlier RSALv2 and SSPLv1. Valkey 9.0, from September 2025, adds per-field expiration in *hashes*, atomic *slot* migration and multiple databases in cluster mode. Both are compatible with the protocol and most clients. The choice depends on the license your organization accepts, the managed services available and the specific features you need.

## Worked example

Sergio starts with the numbers. At a 92% hit ratio, PostgreSQL receives 960 reads per second; at each hourly peak, nearly all 12,000.

First, Sergio adds ±10% jitter to the TTL: keys expire spread between 3,240 and 3,960 seconds, across a 12-minute window instead of all at once. For the 200 most viewed products, a recomputation lock ensures only one request regenerates the key while the others wait a few milliseconds or receive the previous value.

Second comes stopping penetration: nonexistent identifiers are stored as "not found" for 60 seconds, and a per-client rate limit slows the *bot*. The hit ratio rises to 97%, and the database receives 360 reads per second, without spikes.

Third, responsibilities are separated: one instance with `allkeys-lfu` for the catalog cache and another with `noeviction`, persistence and memory alarms for queues and counters. Queues can no longer lose jobs for lack of memory.

Finally, on Redis or Valkey: the company does not accept AGPL in services it distributes and its cloud provider offers managed Valkey at a lower price, so Sergio proposes Valkey 9.0, after checking in a test environment that clients and commands work unchanged.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Identical TTL for keys loaded together | Periodic avalanche on the database | Jitter on the TTL |
| Recomputing a hot key from every request | Stampede | A single recomputation per key |
| Not caching "not found" results | Penetration down to the database | Negative caching with a short TTL |
| Queues and cache in one instance with eviction | Silent loss of jobs | Separate instances and `noeviction` for queues |
| Updating the cache before the database | Permanently stale data | Write to the database and delete the key |

## Professional judgment

A cache is a copy, and every copy can be stale. Decide for each piece of data how long it can be stale without causing problems and use that as the TTL; for data that cannot lag, invalidate explicitly.

Design for peaks, not averages. The average hit ratio can look excellent while the database suffers at each mass expiry or under a hot key. Measure hits, latency and origin load over short windows.

Choose the product on concrete criteria: an acceptable license for your case, managed service, features you use and client compatibility. And never mix data you can lose with data you cannot in the same instance.

## Checklist

- [ ] Each data type has a justified TTL with jitter.
- [ ] Hot keys have a single recomputation.
- [ ] "Not found" results are cached with a short TTL.
- [ ] Cache and queues live in separate instances with the right eviction policy.
- [ ] The choice between Redis and Valkey is justified by license, service and features.

:::callout[Key idea]{type="key"}
A useful cache is designed for its failures: jitter against avalanches, a single recomputation against stampedes, negative caching against penetration, `noeviction` and a separate instance for what cannot be lost, and a product choice justified by license and needs.
:::
