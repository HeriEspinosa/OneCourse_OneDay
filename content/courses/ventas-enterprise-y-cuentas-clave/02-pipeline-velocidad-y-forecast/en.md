---
title: Pipeline velocity, coverage, and forecast rigor
slug: pipeline-velocity-and-forecast
objective: Calculate pipeline velocity and coverage ratios and audit deal stages using buyer-verifiable exit criteria.
minutes: 50
---

## The real-world situation

It is week 4 of the quarter at AtlasGrid. Sonia, the sales director, presents leadership with a USD 1.4 million forecast and "5× coverage." At quarter end, USD 760,000 closes. The review reveals the causes: 30 opportunities had gone over 200 days without moving, the "Proposal sent" stage was ticked as soon as a PDF went out, and several Commit opportunities had not even had a meeting with the economic buyer. Sonia needs a pipeline that tells the truth.

## The concept

**Pipeline velocity.** In revenue operations (RevOps), opportunity volume says little if you do not know how fast it turns into revenue. Pipeline velocity measures how much revenue the sales engine generates per day:

```text
Velocity (USD/day) = (Opportunities × Average deal size × Win rate) ÷ Sales cycle (days)
```

Multiplied by 30 or 90, it estimates the monthly or quarterly pace. The four levers interact:

- **Qualified opportunities:** pushing unfiltered volume usually lowers the win rate and lengthens the cycle.
- **Average annual contract value (ACV):** rises with enterprise packages, multi-year contracts or more departments, though it usually lengthens the cycle.
- **Win rate:** improves with rigorous qualification, multithreading and early disqualification.
- **Sales cycle:** cutting it from 100 to 80 days raises velocity by 25% without a single new prospect.

**Pipeline coverage.** It divides open qualified pipeline expected to close in the period by the remaining quota. With a historical win rate of 25%, the minimum arithmetic is `1 ÷ 0.25 = 4×`. In enterprise sales with cycles over 90 days, almost no opportunity created during the quarter will close within it, so teams usually aim for 3× to 4× at the start, and more if historical close-date slippage exceeds 20%.

**Stages with buyer criteria.** The main cause of forecast errors is not a lack of demand but a CRM organized around **what the seller does** instead of **what the buyer has verified**:

| Stage | Seller criterion | Buyer-verifiable criterion |
|---|---|---|
| Discovery | Call held | Pain quantified and priority confirmed in writing |
| Evaluation | Demo done and proposal sent | Technical validation passed and champion confirmed |
| Executive alignment | Meeting requested with finance | The economic buyer validates return, budget and dates |
| Negotiation | Contract sent | Security approved, legal changes scoped and signing date agreed |

**Forecast categories.**

- **Commit:** criteria met through executive alignment, security and legal scoped with dates. At least 90% is expected to close.
- **Best case:** value validated, but an open dependency could push the close into next quarter.
- **Pipeline:** qualified opportunities in evaluation, without the close unblocked.
- **Omitted:** no response, stalled more than twice the average cycle or outside the period.

## Worked example

Sonia redoes the analysis with the team.

1. **Velocity.** 40 qualified opportunities, an average deal of USD 80,000, a 25% win rate and a 90-day cycle: `40 × 80,000 × 0.25 ÷ 90 ≈ USD 8,889 per day`, about USD 800,000 per quarter. The 1.4 million forecast was impossible.
2. **Cleanup.** The 30 opportunities stalled over 200 days (twice the average cycle) move to Omitted. Pipeline drops from 6 to 3 million.
3. **Real coverage.** With a remaining quota of 1.2 million, coverage is `3 ÷ 1.2 = 2.5×`, below the 4× the win rate requires. The gap is now visible and demand generation is reinforced.
4. **Stages.** Exit criteria are rewritten around buyer evidence; four Commit opportunities drop to Best case for lacking access to the economic buyer.
5. **Chosen lever.** The team focuses on shortening the cycle with mutual action plans and security in parallel: 90 to 75 days raises velocity by 20%.

The next quarter, the week-4 forecast is off by only 8% from the result.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| "Zombie" opportunities | Fictitious coverage | Move them to Omitted |
| Stages based on seller actions | Apparent progress | Buyer-verifiable criteria |
| More unqualified volume | The win rate drops | Rigorous qualification |
| One coverage target for everyone | It ignores the win rate | `1 ÷ win rate` as a minimum |
| Commit without the economic buyer | Surprises at close | Downgrade to Best case |
| Looking only at total pipeline | It hides the pace | Pipeline velocity |

## Professional judgment

People who run a pipeline with judgment measure its velocity, know which lever drives each result and calculate coverage from their own win rate. They define stages around buyer evidence, fearlessly clean out stalled opportunities and classify the forecast with strict rules, even when the resulting number is less comfortable.

## Checklist

- [ ] Pipeline velocity is calculated every month.
- [ ] Coverage is compared with `1 ÷ win rate`.
- [ ] Stages have buyer-verifiable criteria.
- [ ] Stalled opportunities are reviewed and cleaned out.
- [ ] Commit requires access to the economic buyer.
- [ ] Open dependencies are reflected in Best case.
- [ ] Historical close-date slippage is measured.
- [ ] One velocity lever is chosen and its effect measured.

:::callout[Key idea]{type="key"}
An inflated pipeline destroys the forecast. A clean 2.5× coverage with buyer-verifiable criteria is worth more than a 5× full of stalled, single-threaded opportunities.
:::
