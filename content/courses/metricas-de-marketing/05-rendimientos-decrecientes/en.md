---
title: Diminishing returns and marketing mix models
slug: diminishing-returns-and-mmm
objective: Plan budget allocation across channels according to the marginal cost of each customer and explain when to use a marketing mix model.
minutes: 50
---

## The real-world situation

Mónica runs marketing for a running shoe brand. Search has an average CAC of 37.50 USD and social media 33 USD. Last year, the team tripled search spend because "it was the most efficient channel," and the overall CAC went up instead of down. Now Mónica must decide how to split 40,000 USD a month and justify it to leadership. Each channel's average does not say what Mónica needs to know: how many more customers the **next** dollar invested in each one will bring.

## The concept

**Diminishing returns.** In almost every channel, each additional dollar brings fewer customers than the one before: first you reach the most interested people, and then you have to reach less receptive audiences or show ads again to the same people. That is why the CAC of additional customers rises as spend increases.

**Average CAC versus marginal CAC:**

```text
average CAC = total spend ÷ total customers
marginal CAC = additional spend ÷ additional customers
```

Average CAC describes the past; **marginal CAC** is what matters when deciding where to put the next dollar. A channel can have a good average and a very high marginal CAC because it is already saturated.

**Allocation rule.** The budget is well allocated when marginal CAC (or marginal return) is similar across all channels. If one channel brings the next customer at 65 USD and another at 38 USD, moving money from the first to the second improves the result.

**Marketing mix models (MMM).** These are statistical models that relate weekly sales to spend in each channel, controlling for seasonality, prices, promotions and other factors. They estimate two key effects:

- **Adstock:** part of an ad's effect arrives days or weeks later.
- **Saturation:** each channel's diminishing returns curve.

They do not depend on cookies or on each platform's attribution, because they use aggregated data. Open-source tools exist, such as Google's Meridian, generally available since January 2025, and Meta's Robyn. They need at least two years of weekly data and real variation in spend, and their estimates should be **calibrated with incrementality experiments**.

## Worked example

Mónica gathers data from months with different spend levels and estimates how many customers each 10,000 USD tranche brings:

| Monthly spend | Search: customers | Marginal CAC | Social: customers | Marginal CAC |
|---|---|---|---|---|
| 10,000 | 400 | 25 | 300 | 33.3 |
| 20,000 | 650 | 40 | 560 | 38.5 |
| 30,000 | 800 | 66.7 | 760 | 50 |

The current split is 30,000 on search and 10,000 on social: 800 + 300 = **1,100 customers** (a 36.4 USD CAC). The last search tranche brings customers at 66.7 USD, while the second social tranche would bring them at 38.5.

With 20,000 on each channel: 650 + 560 = **1,210 customers**, 10% more with the same budget (a 33.1 USD CAC). Mónica proposes that split, rolls it out gradually and validates it with a two-month geo test. Mónica also starts an MMM project with two years of weekly data to review the split every quarter.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Spending more on the channel with the best average CAC | The average hides saturation | Decide with marginal CAC |
| Assuming doubling spend doubles customers | Returns diminish | Measure how many customers each extra tranche brings |
| Changing the whole split at once | You cannot tell what caused the result | Move budget in increments and measure |
| Running an MMM with no variation in spend | The model cannot separate each channel's effect | Introduce planned variation or tests |
| Trusting an uncalibrated MMM | It may misattribute effects between channels | Cross-check it with incrementality experiments |
| Ignoring the delayed effect of ads | Brand channels get undervalued | Measure over windows of several weeks |

## Professional judgment

A sound marketing director decides the budget with the cost of the next customer, not the average of the past. They look for, or create, variation in spend to learn each channel's curve, and they move money in increments, measuring the result. They use marketing mix models as one more tool, not an oracle: they feed them quality data, understand their assumptions and calibrate them with experiments. They combine three sources of evidence, the model, experiments and real sales, and explain the split to leadership in simple terms: how many more customers each dollar brings in each channel.

## Checklist

- [ ] I calculated each channel's marginal CAC, not just the average.
- [ ] I identified the channels showing saturation.
- [ ] I compared the current split with alternatives using data for each tranche.
- [ ] I move budget in increments and measure the effect.
- [ ] I validate major changes with incrementality tests.
- [ ] If I use an MMM, I have enough weekly data and variation in spend.
- [ ] I calibrate the model with experiments and review it every quarter.

:::callout[Key idea]{type="key"}
Each additional dollar brings fewer customers than the one before. Allocate budget by the marginal cost of each customer, move money in increments and use marketing mix models calibrated with experiments to learn each channel's curve.
:::
