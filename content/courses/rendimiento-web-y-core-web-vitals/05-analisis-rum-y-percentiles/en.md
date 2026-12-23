---
title: RUM analysis and percentiles
slug: rum-analysis-and-percentiles
objective: Analyze your own field data with percentiles, minimum samples and segmentation to decide which routes and devices fail Core Web Vitals.
minutes: 50
---

## The real-world situation

Rafael is a performance engineer at Plato, a food delivery web app. The team installed the `web-vitals` library months ago and receives 80,000 measurements a day, but the dashboard showed a single figure: "average LCP 1.9 s". Everyone considered the problem solved while support received complaints that the menu "took forever" on some phones.

When Rafael recomputed the data per route and device, the picture changed. Mobile p75 for the restaurant menu was 3.4 s, and the order tracking page barely had data because measurements were sent on the `unload` event, which many phones never fire. Having field data was not enough: it had to be collected properly and read with the right statistic.

## The concept

### Collect properly before analyzing

A useful field measurement carries the metric, the value, the normalized route (`/restaurant/:id`, not the URL with identifiers), the device type, the deployed version and the attribution. It must never carry personal data: no emails, no user identifiers, no query parameters with private information.

Sending matters too. LCP and CLS are finalized when the page goes to the background, so the `web-vitals` library reports on visibility change. Use `navigator.sendBeacon` or `fetch` with `keepalive`, not the `unload` event, which does not fire reliably on phones and also prevents the back/forward cache.

With a lot of traffic you can **sample**, for example 10% of visits, always randomly per visit and not per route, so the result is not biased.

### Percentiles, not averages

The p75 answers the question "what experience do three in four visits get, or better?". There are several ways to compute it. The **nearest-rank** method sorts the values and takes the one at position `ceil(0.75 × n)`; it always returns a value that actually happened. Tools that interpolate give slightly different figures. What matters is always using the same method so results stay comparable.

A percentile with few samples is noise. With five measurements, a single slow visit changes the verdict. That is why you set a **minimum number of samples** per group and, below it, declare "insufficient data" instead of passing or failing.

### Segment to see the problem

The global p75 mixes experiences that are not alike. The minimum segmentation is by **route** (or template) and **device**, evaluated like CrUX: a combination passes only if all three of its metrics are "Good". Then it is worth slicing by version, country or connection type to find the cause.

Your RUM and CrUX will not match exactly. CrUX only includes Chrome users who share statistics and aggregates 28 days; your RUM includes Safari (LCP and INP since version 26.2) and Firefox, and you aggregate it however you like. Use your RUM to decide quickly and CrUX as the external reference.

## Worked example

Rafael fixed collection first: normalized route, sending with `sendBeacon` when the page goes to the background, version and attribution on every measurement. Then the summary you will implement in the exercise was defined:

| Route | Device | LCP p75 | INP p75 | CLS p75 | Verdict |
|---|---|---|---|---|---|
| `/` | mobile | 2.1 s | 160 ms | 0.03 | pass |
| `/restaurant/:id` | mobile | 3.4 s | 230 ms | 0.02 | fail |
| `/restaurant/:id` | desktop | 1.6 s | 90 ms | 0.01 | pass |
| `/order/:id` | mobile | (42 samples) | — | — | insufficient_data |

With a minimum of 200 samples per group, order tracking came out as "insufficient data", which exposed the collection bug instead of hiding it. The mobile menu failed on LCP and INP. Attribution showed the restaurant photo loaded with `loading="lazy"` and an allergen filter running a 280 ms task. Two small changes took the combination to "pass" within a week.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Showing the global average | Slow users vanish from the dashboard | p75 per route and device |
| Sending on `unload` | Mobile measurements are lost and the back/forward cache is blocked | `sendBeacon` when the page goes to the background |
| URLs with identifiers as the route | Thousands of groups with one sample each | Routes normalized per template |
| Verdicts from five samples | Decisions based on noise | A sample minimum and an "insufficient data" state |
| Personal data in measurements | Legal and privacy risk | Only metrics, route, device, version and attribution |

## Professional judgment

Distrust a dashboard that never says "I do not know". An "insufficient data" state is valuable information: it usually points to an instrumentation bug or a rarely visited route that is not yet worth investing in.

Decide which combinations matter before looking at the data: conversion routes on mobile usually come first. And keep the calculation method stable; changing it mid-quarter can make you "improve" without touching anything.

## Checklist

- [ ] Every measurement carries a normalized route, device, version and attribution.
- [ ] No measurement contains personal data.
- [ ] I send with `sendBeacon` or `keepalive` when the page goes to the background, never on `unload`.
- [ ] I always compute p75 with the same method.
- [ ] There is a minimum sample count per group and an insufficient-data state.
- [ ] A combination passes only if all three of its metrics are "Good".

:::callout[Key idea]{type="key"}
Field data is only useful when collected properly and read by segment: p75 per route and device, a sample minimum and a verdict willing to say "insufficient data".
:::
