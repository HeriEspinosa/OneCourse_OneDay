---
title: Core Web Vitals, CrUX and RUM
slug: core-web-vitals-crux-and-rum
objective: Evaluate Core Web Vitals at p75 with field data and break down LCP into its four sub-parts to isolate the real bottleneck.
minutes: 45
---

## The three Core Web Vitals at the 75th percentile

A site passes Core Web Vitals only when **all three metrics** reach the "Good" threshold at the **75th percentile (p75)** of real visits recorded by the Chrome User Experience Report (**CrUX**) over a rolling 28-day window, evaluated separately for mobile and desktop.

| Metric | User experience dimension | Good (p75) | Needs improvement | Poor |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Perceived loading of the main visible element | ≤ 2.5 s | ≤ 4.0 s | > 4.0 s |
| **INP** (Interaction to Next Paint) | Responsiveness to clicks, taps, and keys across the visit | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | Visual stability in the worst burst of unexpected shifts | ≤ 0.1 | ≤ 0.25 | > 0.25 |

**INP** permanently replaced FID because it captures the full latency of interactions —input delay, event processing, and presentation delay— across the entire session rather than only the initial delay of the very first tap.

Evaluating at **p75** avoids two statistical traps: averages get skewed by extreme outliers on dropped connections, while the median (p50) hides the slowest 25% of users on mid-tier Android phones and congested cellular networks.

## Field data (RUM / CrUX) versus lab testing

Testing on a fast laptop over fiber does not predict field performance. Each source plays a distinct role:

| Source | What it captures | Core strength | Main limitation |
|---|---|---|---|
| **CrUX** | Real Chrome users (28-day window) | Official signal used by Google Search | Slow to reflect fixes; no release-level breakdown |
| **First-party RUM** (`web-vitals` + `attribution`) | Real sessions sent to your telemetry | Feedback in minutes; segments by release, route, and region | Requires instrumentation and steady traffic |
| **Lab** (Lighthouse, DevTools) | Synthetic, reproducible load | Isolates root causes and gates PRs in CI | No real INP (relies on TBT proxy) or warm-cache state |

## Breaking LCP into four sub-parts

Optimizing LCP blindly wastes engineering days. When the LCP element is an image, total LCP equals the exact sum of four sequential phases:

1. **TTFB (Time to First Byte):** network handshake plus origin or CDN response time. Target under 800 ms (~40% of the budget).
2. **Resource load delay:** gap between TTFB and the browser starting to fetch the LCP asset. Target near 0 ms (< 10%). Spikes when JavaScript injects the image late or hides it inside CSS `background-image`.
3. **Resource load duration:** transferring the asset bytes over the wire. Target ~40%. Grows with uncompressed assets, legacy formats, or missing edge caching.
4. **Element render delay:** gap between download completion and pixel paint. Target < 10%. Inflated by render-blocking stylesheets, synchronous `<head>` scripts, or heavy hydration.

```js
import { onLCP, onINP, onCLS } from 'web-vitals/attribution';

onLCP(({ value, attribution }) => {
  navigator.sendBeacon('/rum', JSON.stringify({
    metric: 'LCP',
    value,
    ttfb: attribution.timeToFirstByte,
    loadDelay: attribution.resourceLoadDelay,
    loadDuration: attribution.resourceLoadDuration,
    renderDelay: attribution.elementRenderDelay,
  }));
});
```

## Decisions in practice

- **✗** Recompressing the hero image when 65% of LCP comes from slow origin TTFB.
- **✓** Measuring all four sub-parts in mobile RUM and fixing the dominant phase first.
- **✗** Celebrating a 98 desktop Lighthouse score while mobile CrUX fails INP.
- **✓** Debugging in lab tools and verifying every release against mobile RUM at p75.

:::callout[A 100 in Lighthouse does not pass Core Web Vitals]{type="warning"}
Lighthouse runs a synthetic load without real user interactions or network diversity. Base product decisions on field data (RUM and CrUX) and use lab tools to reproduce defects and enforce CI regressions.
:::
