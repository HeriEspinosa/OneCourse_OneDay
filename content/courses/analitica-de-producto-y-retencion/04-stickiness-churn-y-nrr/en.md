---
title: Stickiness (DAU/MAU), churn, GRR, and NRR in SaaS
slug: stickiness-churn-and-nrr
objective: Calculate and interpret stickiness (DAU/MAU), logo vs. revenue churn, GRR, and NRR to assess SaaS product health.
minutes: 50
---

## The real-world situation

Rubén is head of analytics at Atenda, a customer support SaaS with 1,200 accounts. Rubén is preparing the investor meeting and has three figures that seem to contradict each other: customer churn is only 1.2% a month, NRR is 112%, and yet installed-base MRR fell over the quarter. On top of that, the board compares Atenda's DAU/MAU (24%) with a messaging app's (60%) and concludes that "nobody is hooked on the product." The analyst needs to explain what each metric measures before someone makes a decision with the wrong figure.

## The concept

**Stickiness (DAU/MAU).** It measures how intensely monthly users come back: `DAU / MAU × 100`, where DAU is the month's average daily active users and MAU the unique active users that month. 20% is about 6 days of use per month; 50% is about 15. Two conditions make it useful: "active" must be defined by a value action (answering a ticket, editing a document), never by automatic opens; and the figure is compared against the product's **natural frequency**. Messaging apps commonly reach 50% or more; for frequent-use B2B SaaS, 20–30% is solid; for an annual tax tool, 4% is normal, and WAU/MAU or annual renewal fits better.

**Logo churn versus revenue churn.**

- **Logo churn** = customers who cancel ÷ customers at the start of the period × 100. New customers from the period do not count.
- **Gross revenue churn** = (MRR lost to cancellations + MRR lost to contractions) ÷ starting MRR × 100.

Comparing them reveals asymmetries: high logo churn with low revenue churn means small accounts are leaking; low logo churn with high revenue churn means large accounts are leaving or shrinking. Churn compounds: 5% a month wipes out almost 46% of the base in a year, because `1 − (1 − 0.05)^12 ≈ 0.46`.

**GRR and NRR.** Both track only the **cohort that was already paying at the start** of the period; MRR from new customers never enters.

| Metric | Formula | Ceiling | What it diagnoses | B2B SaaS benchmark |
|---|---|---|---|---|
| GRR | (starting MRR − contraction − cancellation) ÷ starting MRR × 100 | 100% | Revenue durability without extra sales | 85–95% or more |
| NRR | (starting MRR + expansion − contraction − cancellation) ÷ starting MRR × 100 | None | Net growth of the installed base | 100–120% or more |

NRR above 100% means expansion more than offsets cancellations and downgrades: the business grows even if it sells to nobody new. But a high NRR never justifies ignoring a falling GRR: a few large accounts growing can hide the leak in the rest.

## Worked example

Rubén reviews the quarter with the starting base of 1,200 accounts and €600,000 in MRR:

1. **Logo churn.** 43 accounts cancelled in three months: 3.6% for the quarter, about 1.2 points a month. It looks healthy.
2. **Revenue churn.** But those 43 accounts added up to €54,000 of MRR, and another 60 accounts cut licenses by €30,000. Gross revenue churn: (54,000 + 30,000) ÷ 600,000 = **14% for the quarter**. Few accounts leave, but they are large.
3. **GRR** = (600,000 − 30,000 − 54,000) ÷ 600,000 = **86%**.
4. **NRR.** Expansion was €156,000, almost all of it from three enterprise customers that doubled their agents. NRR = (600,000 + 156,000 − 84,000) ÷ 600,000 = **112%**.
5. **The contradiction resolved.** The "installed-base MRR" that was falling in the finance report excluded those three accounts because they had renegotiated their contracts. They started at €60,000 and contributed €150,000 of expansion. Without them, NRR for the rest is (540,000 + 6,000 − 84,000) ÷ 540,000 ≈ **86%**: the mid-sized base is draining.
6. **Stickiness.** Atenda's 24% is about 7 days a month per agent. Rubén compares it with support products, not messaging: part-time agents work two or three days a week. Rubén proposes also tracking the share of agents active at least 3 days a week.

At the meeting, Rubén presents NRR alongside GRR and the concentration of expansion, and recommends a retention plan for mid-sized accounts.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Including new customers in GRR or NRR | Turns retention into total growth | Use only the starting cohort |
| Looking only at logo churn | Hides the loss of large accounts | Also measure revenue churn |
| Celebrating a high NRR with a falling GRR | A few accounts' expansion covers many accounts' leak | Present NRR and GRR together with concentration |
| Comparing DAU/MAU across categories | Natural frequency differs | Compare with products of similar usage |
| Inflating DAU with passive events | Destroys the habit signal | Define "active" by the value action |
| Multiplying monthly churn by 12 | Ignores compounding | Use `1 − (1 − churn)^12` |

## Professional judgment

A good analyst never presents a retention metric on its own. They show logo churn with revenue churn, NRR with GRR and the concentration of expansion, because each figure answers a different question. They always check that the cohort excludes new customers and that the active-user definition reflects real value. They interpret DAU/MAU against the product's natural frequency and, if it does not fit, choose another habit metric. And when figures seem to contradict each other, they look for the definition problem before looking for culprits: there is almost always a different denominator or an excluded group of customers.

## Checklist

- [ ] "Active user" is defined by a value action.
- [ ] DAU/MAU is compared with products of similar frequency.
- [ ] Logo churn excludes the period's new customers.
- [ ] Revenue churn is measured as well as logo churn.
- [ ] GRR and NRR use only the cohort paying at the start.
- [ ] NRR is presented with GRR and the concentration of expansion.
- [ ] Annual churn is computed with compounding.

:::callout[Key idea]{type="key"}
Each retention metric answers a different question. Always present logo churn with revenue churn and NRR with GRR, computed only on the starting cohort, so no figure hides the others.
:::
