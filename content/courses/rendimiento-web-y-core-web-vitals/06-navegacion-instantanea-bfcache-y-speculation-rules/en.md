---
title: Instant navigation with bfcache and Speculation Rules
slug: instant-navigation-bfcache-and-speculation-rules
objective: Configure the back/forward cache and apply Speculation Rules with progressive enhancement so frequent navigations feel instant.
minutes: 50
---

## The real-world situation

Clara leads web performance at Diario Litoral, a digital newspaper. Readers follow a very clear pattern: open the home page, enter a story, go back and enter another. Each return to the home page took 1.8 s on mobile because the page loaded again from scratch, with its ads and JavaScript.

The developer tools showed why: the home page could not be stored in the back/forward cache. There was an `unload` handler from an old analytics *script* and a breaking-news WebSocket connection that never closed. The team also wondered whether it could start loading the story the reader was about to tap. Both ideas pointed the same way: the fastest navigation is the one already done before the user asks for it.

## The concept

### The back/forward cache (bfcache)

The **bfcache** keeps a full in-memory snapshot of the page (DOM, JavaScript state and scroll position) when the user leaves it. If the user returns with the back or forward buttons, the page is restored instantly, with no network requests and no startup *scripts*. All major browsers implement it.

A page is not eligible for the bfcache if it does things the browser cannot safely freeze. The most common causes are:

- An **`unload`** event handler: use `pagehide` or `visibilitychange` instead.
- Open connections, such as **WebSocket** or WebRTC, that are not closed on `pagehide`.
- The **`Cache-Control: no-store`** header on the document. Since 2025, Chrome allows the bfcache with `no-store` in most cases, but evicts the page if cookies change and limits its lifetime to 3 minutes; other browsers may still block it.

The DevTools **Application › Back/forward cache** panel tells you whether a page is eligible and why not. In production, the `notRestoredReasons` API lets you measure it in the field.

When a page comes back from the bfcache, `pageshow` fires with `event.persisted === true`. That is the moment to refresh data that may have gone stale, such as a cart counter or breaking news.

```js
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshBreakingNews();
});
window.addEventListener('pagehide', () => liveSocket.close());
```

### Speculation Rules: getting ahead of the next page

The **Speculation Rules** API lets you declare in JSON which likely navigations to **prefetch** (`prefetch`, the document only) or **prerender** (`prerender`, the whole page in the background, ready to show instantly).

```html
<script type="speculationrules">
{
  "prerender": [{
    "where": { "href_matches": "/news/*" },
    "eagerness": "moderate"
  }]
}
</script>
```

The `eagerness` field controls when to speculate: `immediate` and `eager` do so as soon as the rules are processed, `moderate` when the pointer hovers over the link and `conservative` when the user starts pressing it. The earlier it fires, the more speed it can deliver and the higher the risk of spending resources on pages nobody visits.

There are three precautions. First, Speculation Rules only works in Chromium browsers; you check with `HTMLScriptElement.supports('speculationrules')` and other browsers ignore the block, so it is progressive enhancement. Second, prerendering runs JavaScript, so analytics and ads must wait until the page is shown (`document.prerendering` and the `prerenderingchange` event). Third, never speculate on URLs that change state, such as signing out or adding to the cart.

## Worked example

Clara started with the bfcache: replacing the analytics `unload` with `pagehide`, closing the WebSocket on `pagehide` and reopening it on `pageshow`, where breaking news was also refreshed. DevTools then showed the home page as eligible.

Next came Speculation Rules with `prerender` and `eagerness: "moderate"` only for `/news/*`, excluding `/account/*` and subscription links. Clara checked that the ad *script* tested `document.prerendering` so it would not count impressions on pages nobody saw.

With RUM segmented by navigation type, the result was clear: 38% of mobile navigations to the home page were bfcache restores, with practically zero LCP, and prerendered stories showed a p75 LCP of 0.3 s in Chrome. Server cost rose 4% from unused speculations, a figure the team accepted in exchange for the improvement.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Keeping `unload` handlers | The page never enters the bfcache | `pagehide` or `visibilitychange` |
| Not refreshing data on return | The user sees an old cart or old news | Check `event.persisted` in `pageshow` |
| `eagerness: "immediate"` on every link | Network and server spend on pages nobody opens | `moderate` or `conservative` and narrow patterns |
| Prerendering state-changing URLs | Actions the user never requested | Always exclude them from the rules |
| Counting analytics during prerender | Inflated impressions and visits | Wait for `prerenderingchange` |

## Professional judgment

Start with the bfcache: it is free, works in every browser and speeds up back and forward navigations, which are often a sizable share of mobile traffic. Removing `unload` handlers is almost always the change with the best effort-to-result ratio.

Use Speculation Rules where the next page is highly predictable and cheap to generate, and measure both benefit and cost. Separate normal, bfcache-restored and prerendered navigations in your RUM; otherwise the average mixes very different experiences.

## Checklist

- [ ] No key page uses `unload` handlers.
- [ ] I close connections on `pagehide` and reopen them on `pageshow`.
- [ ] I refresh time-sensitive data when `event.persisted` is `true`.
- [ ] I check bfcache eligibility in DevTools and in the field.
- [ ] My speculation rules use narrow patterns and exclude actions.
- [ ] Analytics and ads respect prerendering.
- [ ] RUM separates navigation types.

:::callout[Key idea]{type="key"}
The fastest navigations are not optimized, they are avoided: the bfcache restores the previous page instantly and Speculation Rules prepares the next one before the click. Remove `unload` handlers, narrow your speculations and measure each navigation type separately.
:::
