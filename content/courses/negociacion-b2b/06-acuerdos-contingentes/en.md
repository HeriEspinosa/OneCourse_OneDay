---
title: Contingent agreements and durable clauses
slug: contingent-agreements
objective: Structure contingent B2B agreements using verifiable triggers, volume bands, and indexation clauses to bridge differing expectations.
minutes: 50
---

## Real-world situation

You lead an e-commerce agency pitching a storefront redesign to an athletic-gear manufacturer. Confident your new checkout will lift digital conversion by at least 25% within six months, you quote $90,000. Burned by a prior agency, the client expects at most an 8% lift and refuses to commit more than $65,000 fixed. Neither side can prove today whose forecast is right. Keep debating projections and talks collapse over an apparent negative ZOPA. A **contingent agreement** turns that forecast gap into the closing engine: "pay $65,000 fixed, and if verified checkout conversion rises ≥ 20% over six months, we earn a $35,000 performance bonus."

## The concept

Max Bazerman and James Gillespie (*Betting on the Future: The Virtues of Contingent Contracts*, Harvard Business Review, 1999) demonstrated that when two parties hold **genuinely different expectations about an uncertain future event** (demand volume, delivery speed, input inflation, conversion lift), arguing who is right stalls talks—whereas **structuring a disciplined bet on the actual outcome** creates a ZOPA where none existed before.

In B2B deals, contingent agreements and durable clauses take four proven shapes:

1. **Performance bonus/malus or earn-outs:** a moderate base fee paired with payouts tied to an auditable KPI (on-time delivery, net conversion lift, uptime SLA).
2. **Volume bands (marginal tiers):** tiered price reductions that unlock only once real order volume crosses the threshold—rather than giving away discounts upfront for promised volumes that never materialize.
3. **Capped indexation clauses (cap & floor):** in multi-year contracts, annual rates adjust via a published public index (CPI, commodity benchmark) bounded by a cap (e.g., max 5%) to protect buyer budget predictability and vendor margin alike.
4. **Change-order governance:** explicit rules defining how post-signature scope shifts are priced and approved so a well-negotiated contract does not erode during delivery.

To hold up in execution—rather than sparking disputes six months later—every contingent clause must pass **four design tests**: (1) an **objective, auditable metric**, (2) **low moral hazard** (neither side can game or sabotage the trigger profitably), (3) **clear caps and floors**, and (4) **data source and cutoff dates agreed in writing** prior to legal redlines.

## Worked example

Compare the numbers for the athletic-gear redesign (your optimistic forecast: 80% probability of hitting ≥ +20% conversion; the client's skeptical forecast: just 25% probability):

- **Fixed-price negotiation:** you ask $90,000 (floor $80,000); the client caps fixed spend at $65,000. Apparent negative ZOPA (`$65,000 < $80,000`).
- **Contingent structure:** **$60,000** base fee + **$40,000** performance bonus if net paid-order conversion rises ≥ 20% over 6 months (holding agreed media spend within its historical band).

Evaluate the expected value through **each side's own beliefs**:

```text
Your expected value (you believe 80% odds):
  $60,000 + (0.80 × $40,000) = $60,000 + $32,000 = $92,000  (clears your $80,000 floor)

Client's expected cost (they believe 25% odds):
  $60,000 + (0.25 × $40,000) = $60,000 + $10,000 = $70,000  (and if the lift hits, new revenue funds the bonus)
```

Both parties see a clear gain without forcing the other side to abandon its forecast. Just as powerfully, contingent offers act as a **bluff detector**: if a vendor boasts "guaranteed 30-day delivery" or a buyer promises "guaranteed 10,000 units," proposing a matching contingent clause exposes immediately whether they truly stand behind their claim.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Writing subjective triggers ("if client is satisfied with quality") | Payment triggers disputes because "satisfied" means different things to each side | Anchor every trigger to a quantitative metric and named system of record (ERP, payment gateway, SLA logs) |
| Creating **moral hazard** inside the incentive | One side can pause ad spend, delay sign-offs, or push returns to suppress a bonus | Tie triggers to clean net metrics (revenue net of returns) and bind mutual operational responsibilities |
| Granting volume discounts upfront on unit 1 for unverified volume promises | The buyer promises 10,000 units, takes the discounted rate immediately, and orders only 3,000 | Use marginal volume bands or retroactive rebates paid only after actual units cross the threshold |
| Signing open-ended indexation with no cap or named index | A sudden inflation spike triggers contract default or bitter renegotiation | Name the exact public index, measurement date, and explicit cap/floor bounds (e.g., 2%–5%) |
| Relying on a verbal handshake and skipping a written term sheet | Legal drafts arrive weeks later with altered exclusions, reopening settled terms | Send a crisp 1-page written term sheet listing triggers, caps, and exclusions the very same day |

## Professional judgment

Not every gap warrants a contingent contract. Use them when **both parties will maintain an ongoing, observable relationship** and verifying the metric costs very little. Avoid them when auditing the metric costs more than the upside, when one party privately controls the numbers (high moral hazard), or when a public-sector buyer requires 100% fixed budget certainty by law.

Pay sharp attention to **marginal volume tiers** versus **all-units cliff discounts**: under marginal tiers, the buyer pays $40 on units 1–1,000 and $34 only on units 1,001+, preventing awkward invoice cliffs where buying one extra unit makes the entire invoice cheaper.

Above all, even the smartest deal collapses if execution lacks governance: confirm before signing who pulls the KPI report, on what calendar date it is audited, and how change orders get priced whenever business scope evolves.

## Checklist

- [ ] Checked whether our impasse stems from differing expectations over a measurable future event (ideal fit for a contingent clause).
- [ ] Defined every trigger with a quantitative auditable metric, cutoff date, and agreed system of record.
- [ ] Stress-tested the clause for **moral hazard** so neither side can game or sabotage the trigger.
- [ ] Structured marginal volume bands or indexation clauses with clear caps and floors.
- [ ] Captured the agreement in a written term sheet including change-order governance prior to legal drafting.

:::callout[Key takeaway]{type="key"}
When two sides hold honest opposing forecasts about the future, stop arguing who is right: craft an objective, auditable, moral-hazard-free contingent clause that turns uncertainty into a closed deal.
:::
