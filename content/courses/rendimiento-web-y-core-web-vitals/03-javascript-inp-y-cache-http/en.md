---
title: JavaScript, INP and HTTP caching
slug: javascript-inp-and-http-caching
objective: Design strategies to break up main-thread long tasks and configure Cache-Control headers per resource type.
minutes: 45
---

## Anatomy of INP and main-thread long tasks

Every user interaction moves through three phases before the next frame appears: **input delay** (waiting for a busy main thread), **processing duration** (running event handlers), and **presentation delay** (style calculation, layout, and paint). Keeping **INP ≤ 200 ms** at mobile p75 requires fitting all three phases inside that single budget.

Browsers share one main thread for JavaScript execution, input handling, and rendering. Any synchronous task longer than **50 ms** is a **Long Task** that blocks incoming clicks or taps. In Chromium browsers, the **Long Animation Frames (LoAF)** API goes further by attributing the exact first-party or third-party script that delayed the frame.

To keep the main thread responsive:

- **Break up heavy work by yielding:** call `scheduler.yield()` when supported with a `setTimeout(..., 0)` fallback so the browser can paint and process urgent input between chunks.
- **Prioritize visual feedback:** commit lightweight UI state first (such as toggling an active filter) and defer secondary work with React `startTransition` or move pure computation into a Web Worker.
- **Ship less JavaScript and curb DOM size:** Server Components in Next.js App Router keep static components out of the client bundle and off hydration, while a leaner DOM shrinks presentation delay.

```js
async function yieldToMain() {
  if (globalThis.scheduler?.yield) return globalThis.scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function applyBulkFilters(items, renderChunk) {
  for (let i = 0; i < items.length; i += 50) {
    renderChunk(items.slice(i, i + 50));
    await yieldToMain();
  }
}
```

## HTTP caching: eliminating TTFB and network trips

The fastest network request is the one that never leaves the device or hits a nearby edge node. The `Cache-Control` header (RFC 9111) governs both private browser caches and shared CDN caches.

| Resource class | Recommended header | Practical effect |
|---|---|---|
| **Content-hashed JS/CSS/images** (`app.8f3a1c.js`) | `public, max-age=31536000, immutable` | Zero revalidations for a year; deployments roll out via new filenames |
| **Public HTML or ISR pages** | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | Browsers check freshness; the CDN serves in milliseconds and refreshes in the background |
| **Public read APIs** | `public, max-age=30, stale-while-revalidate=120` | Absorbs traffic spikes across browsers and edge nodes at low latency |
| **Private data** (session, cart, checkout) | `private, no-store` | Prevents shared caching and cross-user session leakage |

## Antipatterns that break releases or security

- **✗** Applying `immutable` to `/index.html` or an unhashed `bundle.js`: users stay stuck on stale code.
- **✗** Marking cookie-dependent responses as `public` or adding `s-maxage`: CDNs can leak one shopper's cart to another.
- **✓** Pair content hashes with `immutable`, serve public HTML from the edge with `s-maxage` + `stale-while-revalidate`, and lock down personalized responses with `private, no-store`.

:::callout[no-cache does not mean "do not store"]{type="info"}
Under RFC 9111, `no-cache` allows storing a response while requiring origin revalidation (such as `ETag` and `304 Not Modified`) before reuse. When a payload holds sensitive user data that must never be stored anywhere, always emit `private, no-store`.
:::
