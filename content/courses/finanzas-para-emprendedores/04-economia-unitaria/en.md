---
title: Unit economics, CAC and LTV
slug: unit-economics-cac-and-ltv
objective: Calculate customer acquisition cost, customer lifetime value and CAC payback period to decide how much to invest in growth.
minutes: 50
---

## The real-world situation

Camila launched a monthly subscription for natural dog food. In six months, it reached 1,200 subscribers on 30,000 USD of ad spend, and an investor says "the growth is spectacular." Camila wants to double the ad budget. The company's accountant asks three questions Camila cannot answer: how much it costs to win each customer, how much each customer brings in over the whole relationship and how many months it takes to recover what was invested to win them. If a customer costs more than they bring in, doubling ads only doubles the losses.

## The concept

**Unit economics** analyzes the business one customer at a time: how much it costs to win one and how much they leave behind. It matters especially in subscriptions, e-commerce and any business that invests in marketing to grow.

**CAC (customer acquisition cost).** Everything you spend on winning new customers in a period, divided by the new customers in that period:

> CAC = marketing and sales spend ÷ new customers

It includes ads, sales commissions, tools and the share of salaries devoted to winning customers.

**Churn.** The percentage of customers who cancel each month. With 5% monthly churn, the average customer lifetime is 1 ÷ 0.05 = **20 months**.

**LTV (customer lifetime value).** The contribution a customer leaves over the whole relationship. A simple version:

> LTV = monthly revenue per customer × gross margin ÷ monthly churn

Use **margin**, not revenue: a customer paying 40 USD a month at a 30% margin leaves 12 USD, not 40.

**LTV:CAC ratio.** How many times you recover what you invested to win a customer. A common rule of thumb is to aim for **3 or more**: below 1, every customer destroys value.

**CAC payback period.** The months it takes to recover the cost of winning a customer:

> CAC payback (months) = CAC ÷ (monthly revenue per customer × gross margin)

It matters a lot for cash: even with a high LTV, if recovering CAC takes 24 months, growing fast burns a lot of money.

**Cohorts.** Grouping customers by sign-up month and tracking how many remain active over time shows whether churn is improving or getting worse. An overall average can hide that recent customers cancel far more.

## Worked example

Camila gathers the data from the last six months:

- **Ad and promotion spend:** 30,000 USD. **New customers:** 1,200. **CAC = 25 USD**.
- **Monthly revenue per customer:** 40 USD. **Gross margin:** 30% → **12 USD** a month per customer.
- **Monthly churn:** 8% → average lifetime of 12.5 months.
- **LTV:** 40 × 0.30 ÷ 0.08 = **150 USD**.
- **LTV:CAC:** 150 ÷ 25 = **6**.
- **CAC payback:** 25 ÷ 12 = **2.1 months**.

At first glance, everything looks excellent. But the cohorts show that customers won with the 50% coupon cancel at 20% a month, while those who come through referrals cancel at 3%. Camila recalculates: coupon customers have an LTV of 40 × 0.30 ÷ 0.20 = 60 USD and a CAC of 45 USD (because of the coupon cost): a ratio of 1.3. Camila decides to double the budget, but in the referral program, and to drop the 50% coupon.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Calculating LTV with revenue instead of margin | It overstates what each customer leaves | Always multiply by gross margin |
| Leaving costs out of CAC | Commissions, tools and sales salaries inflate it | Include all acquisition spend |
| Using one average churn for all customers | It hides cohorts that cancel far more | Analyze churn by cohort and channel |
| Watching only LTV:CAC and ignoring payback | A CAC that takes years to recover drains cash | Also track the payback period |
| Scaling a channel without measuring its marginal CAC | The first customers are the cheapest | Measure CAC at each budget increase |
| Confusing growth with health | Growing with a low LTV:CAC destroys value | Grow when unit economics are healthy |

## Professional judgment

A sound entrepreneur calculates unit economics by channel and by cohort, not just as an average, because investment decisions are made channel by channel. They use margin, not revenue, and stay conservative with LTV: with little history, they cap customer lifetime at a reasonable maximum instead of assuming it lasts forever. They look at the LTV:CAC ratio and the payback period together, because one speaks to value and the other to cash. Before scaling a channel, they test with small increases and check whether CAC rises. And they know the best lever is often reducing churn: a customer who stays twice as long is worth twice as much.

## Checklist

- [ ] I calculated CAC including every acquisition cost.
- [ ] I know monthly churn and average customer lifetime.
- [ ] I calculated LTV with gross margin, not revenue.
- [ ] I know my LTV:CAC ratio and my CAC payback period.
- [ ] I analyze churn and CAC by cohort and channel.
- [ ] I test with small increases before scaling a channel.
- [ ] I work on reducing churn before increasing acquisition spend.

:::callout[Key idea]{type="key"}
Growth only makes sense if each customer brings in more than it costs to win them. Calculate CAC, margin-based LTV, the LTV:CAC ratio and the payback period by channel and cohort, and invest where unit economics are healthy.
:::
