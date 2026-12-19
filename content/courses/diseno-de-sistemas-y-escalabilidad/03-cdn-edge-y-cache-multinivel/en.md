---
title: L4/L7 load balancers, CDN and multi-tier caching
slug: l4-l7-load-balancers-cdn-and-multi-tier-caching
objective: Design L4/L7 load balancing, edge CDN caching, invalidation, stale-while-revalidate and origin shield to protect origins.
minutes: 45
---

## L4 versus L7 load balancers

Incoming traffic passes through load balancers operating at distinct layers of the OSI stack:

| Dimension | L4 load balancer (transport) | L7 load balancer (application) |
|---|---|---|
| **Protocol** | TCP / UDP (IP + port) | HTTP/1.1, HTTP/2, HTTP/3 (QUIC) |
| **TLS handling** | Pass-through (no decryption) | Terminates TLS and inspects headers |
| **Routing criteria** | IP/port tuple hash | URL path (`/api/v2`), host, cookies, JWT |
| **Strength** | Minimal latency, DDoS absorption and millions of sockets | Canary splits, WAF, rate limiting, HTTP pooling |

Large-scale architectures pair both: an **Anycast L4** tier absorbs raw network floods at the edge and forwards streams to **L7** load balancers enforcing HTTP routing and security rules.

## Multi-tier caching and Origin Shield

The fastest request is the one that never reaches your database. A multi-tier cache filters traffic across four progressive layers:

1. **Browser cache:** responses carrying `Cache-Control: public, max-age=300` serve in 0 ms from local memory or disk.
2. **CDN Edge PoPs:** hundreds of global points of presence serve static assets and cacheable API payloads under 20 ms. The `s-maxage` directive sets a dedicated TTL for shared caches without altering browser `max-age`.
3. **Origin Shield:** a consolidated mid-tier cache sitting directly in front of your origin. Without it, when a homepage expires across 200 PoPs, all 200 edge nodes query your origin simultaneously. With an Origin Shield and **request collapsing**, those 200 concurrent misses merge into **one single origin fetch**, slashing both origin CPU and cloud egress spend.
4. **Application cache (L1 + L2):** in-process memory (L1) fronting a distributed store (L2) on **Valkey** (permissive BSD 3-Clause license under the Linux Foundation) or **Redis 8** (tri-license AGPLv3/RSALv2/SSPLv1), shielding PostgreSQL from repetitive dynamic reads.

## Invalidation and stale-while-revalidate

Poor invalidation causes either stale data or origin-crushing cache stampedes. Combine three patterns based on resource volatility:

```http
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=3600
Surrogate-Key: product-42 category-audio
ETag: "v9-8f3a2c"
```

- **Content-hashed immutable assets** (`/app.8f3a2c.js` + `max-age=31536000, immutable`): require zero purging because every release changes the filename.
- **Surrogate keys (cache tags):** tag HTML pages and JSON endpoints by entity (`product-42`) so price updates purge only affected objects without flushing the entire CDN.
- **`stale-while-revalidate` (RFC 5861) and `stale-if-error`:** once `s-maxage` expires, the edge serves the cached copy immediately during the `stale-while-revalidate` window while refreshing one copy asynchronously in the background. Expiration P99 spikes disappear and brief origin outages stay invisible to users.

:::callout[Watch Vary and private responses on a CDN]{type="warning"}
Always mark authenticated endpoints `Cache-Control: private, no-store` to prevent cross-user data leaks. On public routes, avoid `Vary: Cookie` or `Vary: User-Agent`: their huge cardinality fragments cache keys and crashes hit ratios toward 0%.
:::

- `✗` Exposing your origin directly to 200 CDN PoPs without an Origin Shield or `stale-while-revalidate`.
- `✓` Combining immutable hashed assets, `s-maxage` + `stale-while-revalidate`, surrogate-key purging and an Origin Shield with request collapsing.
