---
title: Performance budgets and diagnostics
slug: performance-budgets-and-diagnostics
objective: Diagnose production performance regressions and set measurable budgets that protect Core Web Vitals.
minutes: 50
---

## The real-world situation

Inés leads the web team at Librería Faro, an online bookstore. In spring, the team got the store to green: LCP 2.0 s, INP 150 ms and CLS 0.04 at mobile p75. Six months later, all three metrics were in "Needs improvement" and nobody knew when it had happened.

Rebuilding the history, Inés found a sum of small changes: a recommendations carousel with its own library, three marketing tags added from Tag Manager, a campaign banner with no reserved height and a header image uploaded uncompressed. None looked serious on its own and none had gone through a performance review. Optimizing had not been the problem; keeping the gains had.

## The concept

### Performance budgets

A **performance budget** turns user experience into verifiable thresholds that stop or flag a regression before it hurts the business. It works in three layers:

| Control layer | What it measures | Indicative threshold | Action on breach |
|---|---|---|---|
| **CI: resources** | Compressed initial JS, main image weight | JS ≤ 160 KB, image ≤ 120 KB | Blocks the *pull request* until justified or trimmed |
| **CI: lab** | Lighthouse CI with a mobile profile (LCP, TBT, CLS) | TBT ≤ 200 ms, CLS ≤ 0.05 | Fails the check and attaches the trace |
| **Production: RUM** | Mobile p75 per template and attribution | LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 | Alert correlated with deploys and tags |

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

CI only protects what goes through CI. Tag Manager tags, CMS changes and vendor *scripts* are published without a *pull request*, so RUM and a third-party onboarding process matter as much as Lighthouse CI.

### Diagnostic protocol

When an alert fires or the business reports a drop, follow an order instead of guessing:

1. **Segment in RUM before touching code.** Match the date of the jump with deploys and Tag Manager publications. Filter by device and template (product page, cart, checkout) and pull the attribution: LCP element, LoAF *script* for INP or the shifted node for CLS.
2. **Reproduce in the lab with realistic constraints.** DevTools with 4× CPU throttling and a mobile network. A fast laptop hides 300 ms tasks that choke a mid-range phone.
3. **Isolate third parties without breaking the business.** Measure the cost per vendor by blocking domains one at a time or reading LoAF attribution. Replace heavy widgets with a **facade** that loads the *script* on click, defer non-critical tags or move them server-side, and reserve space for dynamic banners.
4. **Validate in RUM and close with a budget.** Check the p75 recovery within days and add the rule to CI or to the third-party onboarding process so the same regression does not return.

## Worked example

Inés started with RUM. Book-page INP had jumped from 150 to 340 ms on September 12, the same day marketing activated a *remarketing* tag. LoAF attribution pointed to that *script* in 58% of slow interactions. LCP had risen in October, matching the new 900 KB header image. CLS came from the campaign banner.

Inés did not remove the tag but met marketing with the data. They agreed to load it after the `load` event and move two more tags to server-side tagging. The image was recompressed to 110 KB in AVIF and the banner got a `min-height`.

Then came the budgets: Lighthouse CI with the assertions above, an image weight limit in the CMS and a new rule: every tag on a conversion template needs a technical review and a 50 ms main-thread budget. Within ten days, p75 was back to green.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Optimizing once with no limits | The regression returns within months | CI budgets and RUM alerts |
| Removing marketing tags without warning | Commercial attribution breaks and the tags come back | Share the evidence and agree on deferred loading or facades |
| "It is fast on my machine" | Real devices are ignored | 4× CPU throttling and field data |
| Watching only CI | Changes without a *pull request* go unchecked | RUM and a third-party onboarding process |
| Alerts unrelated to deploys | Nobody knows what changed | Annotate deploys and tag publications on dashboards |

## Professional judgment

Treat performance as a requirement with an owner, not a one-off project. Every budget needs someone responsible and a clear action when breached; an alert nobody acts on teaches the team to ignore alerts.

And negotiate with data. Marketing does not want a slow store; it wants attribution. If you show how much each tag costs in INP and conversion, the conversation moves from "remove it" to "how do we load it without hurting anyone?".

## Checklist

- [ ] There are resource and lab budgets in CI.
- [ ] RUM alerts per template and device on mobile p75.
- [ ] Deploys and tag publications are annotated.
- [ ] I diagnose by segmenting before changing code.
- [ ] I reproduce with throttled CPU and network.
- [ ] New tags on conversion routes go through technical review.
- [ ] Every resolved regression ends with a rule that prevents it.

:::callout[Key idea]{type="key"}
Performance is not lost all at once but change by change. CI budgets, RUM alerts and a review for third parties turn each regression into an early warning instead of a conversion drop.
:::
