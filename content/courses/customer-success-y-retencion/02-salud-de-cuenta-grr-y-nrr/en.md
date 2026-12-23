---
title: Account health models, churn signals, GRR, and NRR
slug: account-health-grr-and-nrr
objective: Design an account health score using leading churn signals and calculate Logo Churn, GRR, and NRR on installed cohorts.
minutes: 50
---

## The real-world situation

Iván runs Customer Success operations at Logibox, a warehouse management SaaS. The health dashboard shows 82% of accounts as green. Last quarter, however, nine "green" accounts cancelled, including one worth €140,000 of ARR with very high daily usage. Reviewing the case, Iván finds that the director who signed the contract had left four months earlier, that two critical incidents were open and that the new director had requested quotes from competitors. Users kept logging in every day; the person who decided the renewal did not.

## The concept

**Leading versus lagging indicators.** A cancellation notice 30 days before expiry or a bad survey in month eleven are **lagging**: they describe damage done months ago. Customer Success manages with **leading indicators**, which give 60–120 days of warning:

- **Adoption and depth:** a sustained drop in active versus purchased licenses (for example, below 60%) or usage limited to basic features.
- **Sponsorship:** the champion leaving or changing roles, the sponsor missing reviews, mergers or budget cuts.
- **Friction:** unresolved critical incidents, missed service levels, repeated escalations.
- **Disconnection:** meetings cancelled systematically or a product disconnected from the customer's current priorities.

**A health score with vetoes.** A health score (0–100 or green, amber and red) combines dimensions weighted by their historical link to renewal—for example, adoption 35%, value achieved 25%, sponsorship 20% and friction 20%—but it needs **veto rules**: if the sponsor leaves or a critical incident has been open for more than 15 days, the account turns red whatever the average. Without vetoes you get **watermelon accounts**: green outside, red inside. Every amber or red alert triggers an action with an owner and a deadline, and the model is recalibrated every six months by comparing its predictions with actual renewals.

**Retention metrics on cohorts.** They are calculated only on the **cohort of customers active at the start of the period**; new customers never enter:

| Metric | Formula | Ceiling | What it diagnoses | B2B SaaS benchmark |
|---|---|---|---|---|
| Logo churn | Cancelled accounts ÷ starting accounts × 100 | 100% | How many customers are lost | Under 5–10% a year |
| Gross revenue churn | (Contraction + cancellation) ÷ starting ARR × 100 | 100% | Revenue leakage before expansion | Under 5–15% a year |
| GRR | (Starting ARR − contraction − cancellation) ÷ starting ARR × 100 | 100% | Durability of base revenue | 85–95% or more |
| NRR | (Starting ARR + expansion − contraction − cancellation) ÷ starting ARR × 100 | None | Net growth of the base | 105–120% or more |

Reading NRR without GRR is a trap: a 115% NRR can hide an 80% GRR if a few large accounts grow while the rest leave.

## Worked example

Iván rebuilds the model with two years of data:

1. **What predicted cancellation.** Comparing 60 cancelled accounts with 300 renewed ones, the signals with the most predictive power are the sponsor leaving (present in 70% of cancellations), license utilization below 55% and critical incidents open for more than two weeks. Login counts predict almost nothing.
2. **New weights.** Deep adoption (use of value workflows, not logins) 35%, sponsorship 25%, documented value 20%, friction 20%.
3. **Vetoes.** Sponsor departure with no replacement within 30 days → red. A critical incident open for more than 15 days → at least amber.
4. **Actions.** Every red automatically opens a save plan with an owner; every amber, a review within 10 days.
5. **The year's retention** on the starting cohort of €12 million ARR: cancellations €1.2 million, contractions €0.6 million, expansion €2.4 million. GRR = (12 − 0.6 − 1.2) ÷ 12 = **85%**. NRR = (12 + 2.4 − 1.8) ÷ 12 = **105%**.

With the new model, the dashboard shows 61% of accounts as green—less optimistic but far more reliable: the next quarter, eight of the ten cancellations had been flagged red more than 90 days ahead.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Trusting the CSM's gut or the satisfaction survey | Optimism and users without buying power hide the risk | Objective signals and vetoes |
| Averaging without vetoes | High usage offsets the sponsor leaving | Veto rules for critical signals |
| Measuring logins instead of value usage | Users log in because they have to | Measure the workflows that deliver value |
| A score with no linked actions | The alert changes nothing | One action with an owner per alert |
| Never recalibrating the model | It keeps weights that do not predict | Review it every six months with real data |
| Including new customers in GRR or NRR | Turns retention into total growth | Use only the starting cohort |

## Professional judgment

Someone who manages portfolio health with good judgment does not want a green dashboard but an accurate one. They build the score from the signals that actually predicted past cancellations, add vetoes for risks no average can offset and tie every alert to an action with an owner. They calibrate the model with data, not opinions. They calculate GRR and NRR only on the starting cohort and present them together, with the concentration of expansion, so a good figure does not hide a leak. And they remember that the renewal is decided by the economic buyer, not by the user who logs in every day.

## Checklist

- [ ] The score combines adoption, value, sponsorship and friction.
- [ ] Weights are based on real cancellations and renewals.
- [ ] There are vetoes for sponsor departure and critical incidents.
- [ ] Every alert triggers an action with an owner and a deadline.
- [ ] The model is recalibrated at least every six months.
- [ ] GRR and NRR are calculated only on the starting cohort.
- [ ] NRR is presented with GRR and the concentration of expansion.

:::callout[Key idea]{type="key"}
A good health model predicts cancellations months ahead. Build it from signals that truly predict, vetoes for critical risks and one action per alert, and measure retention with GRR and NRR on the starting cohort only.
:::
