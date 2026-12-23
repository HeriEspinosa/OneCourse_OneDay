---
title: ROAS, attribution and incrementality
slug: roas-attribution-and-incrementality
objective: Calculate break-even ROAS from margin and decide budget allocation with incrementality tests.
minutes: 50
---

## The real-world situation

Irene manages ads for an online furniture store with a 30% gross margin. The dashboard shows two star campaigns: brand search, with a ROAS of 12, and retargeting, with a ROAS of 8. The social video campaign has a ROAS of 1.8, and the director proposes switching it off. But when Irene adds up the sales each platform claims, the total exceeds the store's real sales by 40%. Someone is double-counting, and the campaign that looks worst might be the one creating the demand the others collect.

## The concept

**ROAS** (return on ad spend): revenue for every dollar spent on ads.

```text
ROAS = revenue attributed to the campaign ÷ campaign spend
```

A ROAS of 4 means 4 USD of sales for every dollar spent. But **sales are not profit**: with a 25% gross margin, those 4 USD leave 1 USD of margin and barely pay for the ad.

**Break-even ROAS.** The minimum to avoid losing money on the campaign depends on the margin:

```text
break-even ROAS = 1 ÷ gross margin
```

| Gross margin | Break-even ROAS |
|---|---|
| 60% | 1.67 |
| 40% | 2.5 |
| 25% | 4 |

**Attribution is not causation.** If someone sees a social video, searches for the brand days later and buys, which channel "brought" the sale?

- **Last click:** all the credit goes to brand search. It overvalues bottom-of-funnel channels (brand, retargeting) and undervalues those that create demand.
- **Data-driven:** it spreads credit based on observed behavior. It is the default model in Google Analytics 4, which since 2023 offers only this one and last click.
- **Each platform credits itself** with the sale under its own rules: if you add up what each one reports, the total usually exceeds what the store sold. Your real sales are the source of truth.

**Incrementality.** The right question is: how many sales **would not have happened** without this ad? It is answered with experiments:

- **Holdout group:** a random part of the audience is not shown the ad, and sales in both groups are compared.
- **Geo tests:** the channel is paused in comparable regions and the difference is measured.

Brand search and retargeting often have a very high attributed ROAS but little incrementality: many of those people were going to buy anyway.

## Worked example

Irene's break-even ROAS is 1 ÷ 0.30 = **3.33**. On the platforms' data, the video campaign (1.8) loses money. Before switching it off, Irene designs a four-week geo test: video is turned off in six provinces and kept running in six others of similar size and sales.

Results:

- In the provinces without video, brand searches fall 18% and total sales 9%.
- For every dollar of video, incremental sales are 4.10 USD: an **incremental ROAS of 4.1**, above break-even.
- A second test with a holdout group on retargeting shows that only 25% of its attributed sales are incremental: its incremental ROAS is 8 × 0.25 = **2**, below break-even.

Irene keeps the video, halves retargeting and stops reporting the sum of each platform's ROAS to leadership: the report now shows real sales and the cost per new customer.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Judging campaigns by ROAS without looking at margin | A "good" ROAS can lose money | Compare it with break-even ROAS |
| Adding up every platform's conversions | The same sale is counted several times | Use real sales as the source of truth |
| Switching off top-of-funnel channels for their attributed ROAS | They create demand other channels collect | Measure their incrementality before deciding |
| Rewarding retargeting and brand search | Many of those people would have bought anyway | Test with holdout groups |
| Running tests without a comparable control | The result reflects other differences | Randomize or pick similar regions |
| Optimizing for revenue | Low-margin sales get prioritized | Optimize for incremental contribution margin |

## Professional judgment

A sound marketer translates every ROAS into margin and compares it with break-even before forming an opinion about a campaign. They distrust each platform's attribution and use real sales as the benchmark. When a budget decision matters, they test it with an incrementality experiment instead of arguing about attribution models. They know that demand-creating channels look worse under last click and they protect how those channels are measured. And they report a few reliable figures to leadership: real sales, margin and cost per new customer.

## Checklist

- [ ] I calculated break-even ROAS from my gross margin.
- [ ] I compared each campaign's ROAS with that break-even.
- [ ] I checked the sum of attributed sales against real sales.
- [ ] I know which attribution model each report uses.
- [ ] I tested the incrementality of the highest-spend channels.
- [ ] I designed tests with comparable control groups.
- [ ] I report real sales, margin and cost per new customer.

:::callout[Key idea]{type="key"}
A ROAS is only good if it beats the break-even set by your margin, and an attributed sale is not a caused sale. Measure incrementality with control groups before moving budget, and use your real sales as the source of truth.
:::
