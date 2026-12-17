---
title: ROAS, attribution and incrementality
slug: roas-attribution-and-incrementality
objective: Calculate break-even ROAS from margin and decide budget allocation with incrementality tests.
minutes: 45
---

## ROAS: revenue per ad dollar

```text
ROAS = revenue attributed to the campaign ÷ campaign spend
```

A ROAS of 4 means 4 USD in sales for every dollar spent. But **sales are not profit**: if your gross margin is 25%, those 4 USD leave 1 USD of margin and you barely pay for the ad.

## Break-even ROAS

The minimum ROAS to avoid losing money on the campaign depends on margin:

```text
break-even ROAS = 1 ÷ gross margin
```

| Gross margin | Break-even ROAS |
|---|---|
| 60% | 1.67 |
| 40% | 2.5 |
| 25% | 4 |

A store with a 40% margin and a ROAS of 3 makes money; another with a 25% margin and the same ROAS loses on every sale.

## Attribution is not causation

When someone sees an ad on a social network, days later searches for the brand on Google and buys, which channel "brought" the sale?

- **Last click:** all the credit goes to brand search. It overvalues bottom-of-funnel channels (brand, retargeting) and undervalues those that create demand.
- **Data-driven:** spreads credit according to observed behavior. It is the default model in Google Analytics 4, which since 2023 only keeps this one and last click.
- Each ad platform credits itself with the sale under its own rules: if you add up what each one reports, it usually comes to **more** than the store actually sold. Your real sales are the source of truth.

## Incrementality: what would not have happened

The right question is: **how many sales would not have happened without this ad?** It is answered with experiments:

- **Holdout group:** a random part of the audience is not shown the ad and the two groups' sales are compared.
- **Geo tests:** the channel is paused in comparable regions and the difference is measured.

Brand search and retargeting often show a very high attributed ROAS but little incrementality: many of those people were going to buy anyway.

:::callout[Optimize for margin, not revenue]{type="tip"}
Budget decisions are made with incremental contribution margin and the CAC of **new** customers, not with the ROAS each platform displays.
:::
