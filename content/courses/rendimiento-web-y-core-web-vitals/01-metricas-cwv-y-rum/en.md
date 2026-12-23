---
title: Core Web Vitals, CrUX and RUM
slug: core-web-vitals-crux-and-rum
objective: Evaluate Core Web Vitals at p75 with field data and break down LCP into its four sub-parts to isolate the real bottleneck.
minutes: 50
---

## The real-world situation

Óscar leads *frontend* at VueloClaro, a flight search site. The team celebrated a 98 in Lighthouse after optimizing the home page, but Search Console still flagged the results pages as "Poor" on mobile. For two weeks the team argued about which number was the "real" one while the Android bounce rate climbed.

The problem was not the tool but the question. Lighthouse measured a synthetic load on a powerful laptop with fiber. Search Console showed what real users experienced on mid-range phones over 28 days. When Óscar instrumented the team's own field telemetry, it turned out the results-page LCP reached 4.1 s at mobile p75 and almost two thirds of that time was server response, not the image the team had spent days compressing.

## The concept

### The three Core Web Vitals at the 75th percentile

A site passes Core Web Vitals only if **all three metrics** reach the "Good" threshold at the **75th percentile (p75)** of real visits. Google uses the Chrome User Experience Report (**CrUX**), with a 28-day window, and evaluates mobile and desktop separately.

| Metric | Experience dimension | Good (p75) | Needs improvement | Poor |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Perceived load of the main visible block | ≤ 2.5 s | ≤ 4.0 s | > 4.0 s |
| **INP** (Interaction to Next Paint) | Response to clicks, taps and keys throughout the visit | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | Visual stability in the worst burst of unexpected shifts | ≤ 0.1 | ≤ 0.25 | > 0.25 |

**INP** replaced FID in March 2024 because it measures the full latency of every interaction (input delay, processing and presentation) across the whole visit, not just the wait for the first event.

The **p75** avoids two traps. The mean is distorted by outlier sessions on dropped connections. The median (p50) hides the 25% of users on slow devices or congested networks, who are often exactly the ones who leave.

### Field data versus lab data

Each source answers a different question:

| Source | What it captures | Main advantage | Key limit |
|---|---|---|---|
| **CrUX** | Real Chrome users (28 days) | Official signal used by Google Search | Slow to validate changes; no per-deploy breakdown |
| **Your own RUM** (`web-vitals` with `attribution`) | Real sessions sent to your telemetry | Feedback in minutes; segments by version, route and country | Needs instrumentation and enough traffic |
| **Lab** (Lighthouse, DevTools) | Synthetic, reproducible load | Isolates causes and blocks regressions in CI | No real INP (uses TBT as a proxy) and no warm cache |

Since Safari 26.2 (December 2025), LCP and INP can be measured in all three major engines, so your RUM can now include iPhones. CLS is still Chromium-only, and CrUX only collects Chrome users: your RUM sees more than Search Console does.

### Breaking LCP into four sub-parts

Optimizing LCP without breaking it down wastes days. When the LCP element is an image, its total time is the sum of four consecutive segments:

1. **TTFB (Time to First Byte):** network and server or CDN response. As a reference, around 40% of the budget.
2. **Resource load delay:** the wait between TTFB and the start of the LCP resource download. Target close to zero (under 10%). It spikes when the image is injected with JavaScript or lives in a `background-image` in external CSS.
3. **Resource load duration:** transferring the bytes. Around 40%. It grows with uncompressed images, old formats or no CDN.
4. **Element render delay:** time between receiving the bytes and painting the element. Under 10%. Blocking CSS, synchronous *scripts* in `<head>` or heavy hydration inflate it.

## Worked example

Óscar added the `attribution` build of the `web-vitals` library and sent every measurement to the team's server:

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

After one week of data, the mobile p75 for the results page looked like this: LCP 4.1 s, of which 2.6 s was TTFB, 0.3 s load delay, 0.7 s download and 0.5 s render. TTFB was 63%. The fares query ran on every request with no cache.

The team cached fares for 60 seconds at the CDN and returned the page skeleton first. TTFB fell to 0.7 s and LCP to 2.2 s. The image compression that had taken days would have moved barely 200 ms. Three weeks later, CrUX confirmed the change in Search Console; the team's own RUM had shown it the next day.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Deciding with a desktop Lighthouse 98 | The real mobile user experience is ignored | Decide with mobile field p75 and use the lab to debug |
| Using the mean or the median | The slow users who leave most are hidden | Always report p75 per device |
| Optimizing the image without breaking down LCP | Work goes to the segment that does not dominate | Measure the four sub-parts and attack the largest |
| Waiting 28 days of CrUX to validate | Month-long improvement cycles | Validate in your own RUM within days and confirm later in CrUX |
| Mixing mobile and desktop | Fast desktop hides slow mobile | Segment by device, route and version |

## Professional judgment

A professional separates three questions. "Do we pass?" is answered by CrUX. "What changed and where?" is answered by your own RUM, segmented by route, device and deploy. "Why?" is answered in the lab, reproducing with throttled CPU and network.

Prioritize by impact: start with the templates that have the most traffic and the worst p75, not the home page the team looks at every day. And distrust any improvement that only shows up in the lab: if the field p75 does not move, users have not noticed it.

## Checklist

- [ ] I measure LCP, INP and CLS at p75, separating mobile and desktop.
- [ ] I have my own RUM with attribution, not just CrUX.
- [ ] I segment by route, device and deployed version.
- [ ] I break LCP into its four sub-parts before optimizing.
- [ ] I use the lab to reproduce causes, not to declare success.
- [ ] I validate each change in RUM within days and confirm it in CrUX.

:::callout[Key idea]{type="key"}
Field p75 tells you whether you pass; attribution tells you why you do not. Measure the four LCP sub-parts and attack the dominant one, instead of optimizing whatever is most convenient.
:::
