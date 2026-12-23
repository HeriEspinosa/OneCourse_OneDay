---
title: L4/L7 load balancers, CDN and multi-tier caching
slug: l4-l7-load-balancers-cdn-and-multi-tier-caching
objective: Design L4/L7 load balancing, edge CDN caching, invalidation, stale-while-revalidate and origin shield to protect origins.
minutes: 50
---

## The real-world situation

A digital newspaper gets 3,000 requests per second on a normal day and 50,000 when big news breaks. Last time, when the home page expired on the CDN, hundreds of points of presence queried the origin at once, the database saturated, and the site went down for 12 minutes right at peak audience. You are asked for a delivery architecture that absorbs those spikes without the origin noticing the difference.

## The concept

**L4 versus L7 load balancers.** All traffic enters through load balancers that operate at different layers:

| Dimension | L4 (transport) | L7 (application) |
|---|---|---|
| Protocol | TCP / UDP | HTTP/1.1, HTTP/2, HTTP/3 (QUIC) |
| TLS | Passes it through without decrypting | Terminates it and inspects headers |
| Routing | IP and port | Path, host, cookies, tokens |
| Strength | Minimal latency, DDoS absorption | Canaries, WAF, rate limits, health checks |

Large systems chain them: an L4 with **Anycast**, the same IP announced from many points, absorbs traffic at the edge and spreads it to L7 load balancers, which remove sick instances thanks to health checks. **HTTP/3**, over QUIC, speeds up mobile connections and avoids head-of-line blocking.

**Multi-tier caching and Origin Shield.** The fastest request is the one that never reaches the database:

1. **Browser cache:** `Cache-Control: public, max-age=300` serves in 0 ms from the device.
2. **CDN points of presence:** they serve static assets and cacheable responses in under 20 ms. `s-maxage` sets the TTL for shared caches without changing the browser's.
3. **Origin Shield:** an intermediate layer in front of the origin. With **request collapsing**, concurrent requests from 200 points of presence for the same object merge into **a single** origin request.
4. **Application cache:** in-process memory (L1) in front of a shared cluster (L2) on **Valkey** or **Redis**, with the cache-aside pattern: look in the cache and, on a miss, read the database and store the result. On update, write to the database and then **delete** the key.

Only misses reach the origin: with 100,000 requests per minute, a 90% hit ratio lets 10,000 through; a 99% one, only 1,000.

**Invalidation without stampedes:**

```http
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=3600
Surrogate-Key: article-42 section-economy
```

- **Immutable hashed assets** (`/app.8f3a2c.js` with `max-age=31536000, immutable`): they never need purging.
- **Surrogate keys:** tag responses by entity to purge only what is affected when a story changes.
- **`stale-while-revalidate` and `stale-if-error`** (RFC 5861): on expiry, the edge serves the previous copy while regenerating a single one in the background, and it survives brief origin outages.
- **Jittered TTLs and a single regeneration per key** keep many hot keys from expiring at once.

**Never cache private data in a shared cache.** Authenticated endpoints carry `private, no-store`, and public routes avoid `Vary: Cookie`, which fragments the cache until the hit ratio collapses. Personal content is loaded separately, from the client or with an edge function.

## Worked example

**Step 1. Assets.** JavaScript, CSS, and images carry a hash in their names and a one-year cache.

**Step 2. Home page and articles.** `s-maxage=60` with `stale-while-revalidate=600`: the home page refreshes every minute without anyone waiting for regeneration.

**Step 3. Origin Shield.** It is enabled with request collapsing. When the home page expires, the origin gets one request instead of 200.

**Step 4. Precise purges.** When a story is corrected, its surrogate key is purged; the rest of the CDN stays intact.

**Step 5. Result.** During the next big story, at 50,000 requests per second, the hit ratio is 99.2%, and the origin receives about 400 requests per second.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Origin exposed to every PoP | Spikes when popular objects expire | Origin Shield with request collapsing |
| Identical TTLs | Many keys expire at once | Random jitter and stale-while-revalidate |
| Purging the whole CDN on every deploy | A storm against the origin | Hashed assets and surrogate keys |
| Private data on the CDN | Users seeing other people's data | `private, no-store` |
| `Vary: Cookie` on public routes | A hit ratio close to zero | Separate the personal parts |
| Writing to the cache before the database | Stale data after a race | Write to the database and delete the key |

## Professional judgment

- **Each layer filters for the next.** The goal is for the database to see a tiny fraction of the traffic.
- **Invalidation is part of the design.** Decide how and when each type of content is purged.
- **A slightly old copy beats none.** stale-while-revalidate turns outages into delays of seconds.
- **Measure the hit ratio per layer.** It is the indicator that says the most about delivery health.

## Checklist

- [ ] Static assets carry a hash and a long, immutable cache.
- [ ] Public responses use `s-maxage` and `stale-while-revalidate`.
- [ ] Origin Shield is active with request collapsing.
- [ ] Purges use surrogate keys, not full flushes.
- [ ] Private data is never cached in shared layers.
- [ ] The application cache avoids stampedes with jitter and a single regeneration.

:::callout[Key idea]{type="key"}
A good delivery architecture filters traffic layer by layer: browser, CDN, Origin Shield, and application cache. With immutable assets, precise purges, stale-while-revalidate, and request collapsing, a spike of 50,000 requests per second reaches the origin as a few hundred.
:::
