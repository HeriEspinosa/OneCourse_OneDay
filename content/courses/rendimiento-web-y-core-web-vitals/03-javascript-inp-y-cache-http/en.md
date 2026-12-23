---
title: JavaScript, INP and HTTP caching
slug: javascript-inp-and-http-caching
objective: Design strategies to break up main-thread long tasks and configure Cache-Control headers per resource type.
minutes: 50
---

## The real-world situation

Tomás works at Mercalia, a second-hand marketplace. Sellers complained that the filter panel "froze": when ticking a category, the checkbox took almost a second to appear checked. Mobile INP at p75 was 620 ms.

That same week, a deploy left some users on an old version of the app for hours, and someone proposed "putting `no-store` on everything" to avoid it. Tomás faced two problems that looked different (a saturated main thread and a misconfigured cache) with one shared cause: nobody had decided which work should happen when, or what could be stored and for how long.

## The concept

### Anatomy of INP and long tasks

Each interaction goes through three phases before the next frame is painted: **input delay** (waiting for the main thread to be free), **processing** (running the event handlers) and **presentation delay** (styles, layout and paint). For **INP ≤ 200 ms** at mobile p75, all three together must fit within that budget.

The browser uses a single main thread to run JavaScript, handle events and paint. Any task longer than **50 ms** is a **long task** that blocks responsiveness. Chromium's **Long Animation Frames (LoAF)** API lets you attribute which *script*, yours or a third party's, delayed the frame.

To keep the thread responsive:

- **Break heavy work by yielding the thread:** use `scheduler.yield()` where it exists and `setTimeout(..., 0)` as a fallback, so the browser can paint and handle taps between chunks.
- **Give visual feedback first:** apply the light change (ticking the filter) and defer secondary work with `startTransition` in React or a Web Worker for pure computation.
- **Ship less JavaScript and keep the DOM small:** with Server Components, static code never reaches the client or hydrates, and a contained DOM reduces presentation delay.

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

### HTTP caching: the fastest request is the one never made

The `Cache-Control` header (RFC 9111) coordinates the browser's private cache and shared caches such as a CDN.

| Resource type | Recommended header | Practical effect |
|---|---|---|
| **Hashed JS, CSS or images** (`app.8f3a1c.js`) | `public, max-age=31536000, immutable` | No revalidation for a year; each deploy changes the name |
| **Public HTML** | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | The browser revalidates; the CDN answers instantly and refreshes in the background |
| **Public read API** | `public, max-age=30, stale-while-revalidate=120` | Absorbs spikes with low latency |
| **Private data** (session, cart, payment) | `private, no-store` | Prevents shared storage and cross-user leaks |

`no-cache` does not mean "do not store": it allows storage but forces revalidation with the origin (for example with `ETag` and `304 Not Modified`) before reuse.

## Worked example

Tomás recorded a trace with 4× CPU throttling while ticking a filter. The click handler recomputed and repainted 1,200 cards in a single 540 ms task. LoAF attribution also pointed to a 90 ms chat *script* running in the same frame.

First, the checkbox was ticked and the result count shown immediately. Then filtering moved into `startTransition` and the list was painted in chunks of 50, yielding the thread between them. Finally, the chat loaded only when its button was pressed. INP p75 fell to 170 ms.

For caching, Tomás checked why users saw old versions: `index.html` had `max-age=86400`, so browsers did not request the new HTML pointing to the new *bundles*. The fix was not `no-store` everywhere but the table above: HTML with `max-age=0` and `s-maxage`, hashed assets with `immutable`, and `private, no-store` only for the cart and messages.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Doing all the work in the click handler | Long task and high INP | Visual feedback first; the rest chunked or in a transition |
| `immutable` on `index.html` or unhashed files | Users stuck on old versions | `immutable` only with a content hash |
| `public` or `s-maxage` on cookie-dependent responses | The CDN serves one user's data to another | `private, no-store` on everything personalized |
| `no-store` on everything "for safety" | More latency, more origin load and worse back/forward cache use | Decide per resource type |
| Loading third-party widgets at startup | Foreign long tasks on every interaction | A lightweight facade that loads on click |

## Professional judgment

With high INP, identify which phase dominates before touching code: high input delay points to long tasks unrelated to the interaction; high processing, to your handler; high presentation, to a large DOM or expensive styles.

For caching, the question is not "cache or not?" but "who may store this and how stale may it be?". Privacy beats performance: if there is any doubt about whether a response is personalized, treat it as private.

## Checklist

- [ ] I know which INP phase dominates in my slow interactions.
- [ ] No frequent interaction runs tasks longer than 50 ms.
- [ ] I give visual feedback before the heavy work.
- [ ] Assets carry a content hash and `immutable`.
- [ ] HTML is revalidated in the browser and cached at the CDN.
- [ ] Everything personalized uses `private, no-store`.

:::callout[Key idea]{type="key"}
INP improves when the main thread is free to respond: yield the thread and give visual feedback first. Caching improves when each resource has the policy its nature calls for: immutable when hashed, revalidated when HTML and private when personal.
:::
