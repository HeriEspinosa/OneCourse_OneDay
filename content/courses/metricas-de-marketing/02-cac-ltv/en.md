---
title: CAC, LTV and payback period
slug: cac-ltv-and-payback-period
objective: Calculate CAC, LTV and the payback period to decide whether acquiring customers through a channel is profitable.
minutes: 45
---

## What a customer costs

**CAC** (customer acquisition cost) adds up **everything** you spend to win new customers in a period and divides it by the new customers in that period:

```text
CAC = (marketing spend + sales cost) ÷ new customers
```

It includes ads, tools, salaries and the sales team's commissions. A CAC calculated only from ad spend looks cheap and misleads.

## What a customer is worth

**LTV** (lifetime value) estimates the **margin** a customer leaves over the whole relationship with you. In a subscription business, the most common simplified version is:

```text
LTV = monthly revenue per customer × gross margin ÷ monthly churn rate
```

With 50 USD a month, 80% margin and 4% monthly churn: 50 × 0.8 ÷ 0.04 = **1,000 USD**. The average customer lifetime is 1 ÷ churn = 25 months.

Use **margin**, not revenue: selling 1,000 USD at a 10% margin leaves 100 USD to pay for acquisition. Remember it is an estimate: it assumes constant churn and does not discount the time value of money.

## The two profitability questions

- **LTV:CAC ratio.** A widespread benchmark in SaaS is **3:1** or more. Near 1:1 you lose money once you add the cost of serving the customer; far above 5:1 may mean you are underinvesting and letting competitors grow.
- **Payback period.** How many months it takes a customer's margin to repay their CAC:

```text
payback (months) = CAC ÷ (monthly revenue per customer × gross margin)
```

A 6-month payback with customers who last 25 months is healthy; a 30-month one strains cash, even if LTV is high.

:::callout[Calculate by channel and by cohort]{type="tip"}
An average CAC hides money-losing channels behind very profitable ones. Calculate CAC, LTV and payback by channel and by sign-up month (cohort) before moving budget.
:::
