---
title: CAC, LTV and payback period
slug: cac-ltv-and-payback-period
objective: Calculate CAC, LTV and the payback period to decide whether acquiring customers through a channel is profitable.
minutes: 50
---

## The real-world situation

Pablo leads growth at a subscription yoga class app. The team celebrates an 18 USD CAC on social media, versus 45 USD on search, and proposes moving the whole budget to social. But that CAC includes only ad spend, not the agency or the tools, and nobody has checked how long each channel's subscribers stay. If social media customers cancel in the second month, the "cheap" channel may be the most expensive. Pablo needs to compare the channels with complete numbers before moving a single dollar.

## The concept

**CAC (customer acquisition cost).** It adds up everything you spend to win new customers in a period and divides it by the new customers in that period:

```text
CAC = (marketing spend + sales cost) ÷ new customers
```

It includes advertising, agencies, tools, salaries and commissions devoted to acquisition. A CAC calculated only with ad spend looks cheap and misleads. Two versions are worth distinguishing:

- **Paid CAC:** spend on a channel ÷ customers attributed to that channel.
- **Blended CAC:** total acquisition spend ÷ all new customers, including those who arrive on their own. It is less precise per channel, but it does not depend on how each platform attributes sales to itself.

**LTV (customer lifetime value).** It estimates the **margin** a customer leaves over the whole relationship. For subscriptions, the most common simplified version is:

```text
LTV = monthly revenue per customer × gross margin ÷ monthly churn rate
```

With 50 USD a month, an 80% margin and 4% monthly churn: 50 × 0.8 ÷ 0.04 = **1,000 USD**. Average lifetime is 1 ÷ churn = 25 months. It is an estimate: it assumes constant churn and does not discount the time value of money.

**The two profitability questions:**

- **LTV:CAC ratio.** A widespread benchmark for subscriptions is **3:1** or more. Near 1:1, you lose money once you add the cost of serving the customer; well above 5:1 may mean you are underinvesting.
- **Payback period:** the months it takes a customer's margin to repay their CAC.

```text
payback (months) = CAC ÷ (monthly revenue per customer × gross margin)
```

A 6-month payback with customers who stay 25 months is healthy; a 30-month payback strains cash, even if LTV is high.

## Worked example

Pablo recalculates both channels with full costs and each channel's churn. The subscription costs 15 USD a month at an 80% margin: 12 USD of monthly margin per customer.

| | Social media | Search |
|---|---|---|
| Total spend (ads + agency + tools) | 27,000 USD | 31,500 USD |
| New customers | 1,000 | 700 |
| **CAC** | **27 USD** | **45 USD** |
| Monthly churn | 15% | 4% |
| **LTV** (12 ÷ churn) | **80 USD** | **300 USD** |
| **LTV:CAC** | **3.0** | **6.7** |
| **Payback** | 2.3 months | 3.8 months |

The "cheap" channel has a real CAC of 27 USD, not 18, and its customers cancel nearly four times as fast. Both channels are profitable, but search generates more than twice the value per dollar. Pablo does not switch social off: Pablo gradually shifts budget toward search, watches whether its CAC rises as spend increases and tests a message on social aimed at regular practitioners, to attract customers who stay longer.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Calculating CAC with ads only | It looks cheap and leads to bad decisions | Include agency, tools and acquisition salaries |
| Calculating LTV with revenue instead of margin | It overstates what each customer leaves | Multiply by gross margin |
| Using one average churn for every channel | It hides channels that attract disloyal customers | Calculate churn and LTV by channel and cohort |
| Looking only at the lowest CAC | A cheap customer who leaves early is worth little | Compare LTV:CAC and payback |
| Moving the whole budget at once | A channel's CAC rises as you spend more | Reallocate in increments and measure |
| Trusting only each platform's attributed CAC | Each one credits itself with sales by its own rules | Cross-check with blended CAC |

## Professional judgment

A sound growth professional calculates full CAC and margin-based LTV, by channel and cohort, before moving budget. They look at the LTV:CAC ratio, which speaks to value, and payback, which speaks to cash, together. They cross-check each platform's CAC against the business's blended CAC so as not to believe inflated attribution. They are cautious with LTV when there is little history and cap it at a reasonable horizon. And they reallocate budget in increments, measuring whether marginal CAC rises, instead of betting everything on the channel that looks best today.

## Checklist

- [ ] CAC includes every acquisition cost, not just ads.
- [ ] I calculated LTV with gross margin and each channel's churn.
- [ ] I know the LTV:CAC ratio and payback for each channel.
- [ ] I cross-checked per-platform CAC with blended CAC.
- [ ] I analyzed cohorts to see whether churn changes over time.
- [ ] I reallocate budget in increments and measure marginal CAC.
- [ ] I documented the LTV assumptions and horizon.

:::callout[Key idea]{type="key"}
A channel is not good because it has the lowest CAC, but because of the relationship between what it costs to win a customer and what that customer leaves behind. Calculate full CAC, margin-based LTV and payback per channel before moving budget.
:::
