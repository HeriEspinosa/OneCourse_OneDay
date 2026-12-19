---
title: Performance budgets and diagnostics
slug: performance-budgets-and-diagnostics
objective: Diagnose production performance regressions and set measurable budgets that protect Core Web Vitals.
minutes: 45
---

## Why performance regresses without budgets

Optimizing a storefront in one sprint without guardrails guarantees decay: within months, three marketing tags land via Tag Manager, a heavy chart library enters the initial bundle, and a promo banner ships without a fixed height. Each addition looks harmless in isolation until mobile conversion drops.

A **performance budget** converts user experience into enforceable thresholds that stop or surface regressions before they hurt revenue:

| Control layer | What it checks | Reference threshold | Action on breach |
|---|---|---|---|
| **CI — Resources** | Initial compressed JS (Brotli/gzip), hero image size | JS ≤ 160 KB, hero ≤ 120 KB | Blocks the Pull Request until trimmed or justified |
| **CI — Lab** | Lighthouse CI (mobile LCP, TBT, CLS) | TBT ≤ 200 ms, CLS ≤ 0.05 | Fails the check and attaches a trace diff |
| **Production — RUM** | Mobile p75 by route template and LoAF attribution | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Fires an alert correlated with releases and tag changes |

```json
{
  "ci": {
    "assert": {
      "assertions": {
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "total-blocking-time": ["error", { "maxNumericValue": 200 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "resource-summary:script:size": ["warn", { "maxNumericValue": 163840 }]
      }
    }
  }
}
```

## Diagnostic protocol for a production regression

When stakeholders report a conversion drop or a RUM alert fires in production, follow a disciplined sequence instead of guessing:

1. **Segment RUM before editing code:** align the exact date of the drop with recent releases and Tag Manager publishes. Slice by mobile traffic and page template (product page, cart, checkout), then inspect attribution: LCP element, INP target and LoAF script, or shifted CLS nodes.
2. **Reproduce under realistic lab constraints:** profile in DevTools Performance with **4× CPU throttling** and throttled mobile networking. Checking on a fast office laptop hides 300 ms long tasks that stall mid-tier phones.
3. **Contain third-party scripts without breaking business needs:** measure each vendor's exact cost via request blocking or LoAF attribution. Replace heavy widgets (live chat, maps, embeds) with a lightweight **facade** that loads on click, defer non-critical tags after `load` or shift them to server-side tagging, and reserve explicit space (`min-height` or `aspect-ratio`) for dynamic banners.
4. **Verify in RUM and close with a budget:** confirm p75 recovery within 48 hours of deployment —do not wait 28 days for CrUX— and codify the guardrail in CI and tag governance.

## Decision criteria

- **✗** Deleting marketing tags silently: you recover milliseconds today, but break campaign attribution and trigger internal pushback.
- **✗** Declaring "it feels fast on my laptop" from a desktop Lighthouse run.
- **✓** Sharing RUM attribution evidence with product and marketing, shipping facades or deferred loads, and enforcing a shared main-thread budget per vendor.

:::callout[Whoever adds a script owns its budget]{type="warning"}
In e-commerce, over half of INP regressions come from Tag Manager updates that bypass Pull Requests entirely. Require a main-thread budget and engineering review before activating any third-party script on high-value conversion routes.
:::
