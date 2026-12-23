---
title: Billing models and the value metric
slug: billing-models-and-value-metric
objective: Choose the value metric and monetization model that scale alongside the outcome delivered to customers.
minutes: 50
---

## The real-world situation

Raquel is a product manager at Reservalia, restaurant booking software that charges €49 a month per user. Restaurant groups, which get far more value, share a single account among ten managers to pay less. A small bar with two waiters pays the same as a 40-location group with one account. On top of that, the team has just launched an assistant that confirms bookings by phone automatically: the better it works, the fewer staff the customer needs… and the fewer users it pays for. The price has nothing to do with value.

## The concept

**The value metric** is the unit you charge for: active users, contacts, locations, transactions or resolutions. It matters more for net revenue retention than raising the price by 10%, because it decides whether each account pays more when it gets more value. Evaluate it against three criteria:

1. **Predictability:** the customer can estimate the bill before signing.
2. **Alignment with outcomes:** if the customer gets twice the value, paying more feels fair.
3. **Natural expansion:** revenue grows with adoption without renegotiating every month.

**Billing models.**

| Model | When it works | Risk | Example |
|---|---|---|---|
| Flat fee | Simple product, similar customers, low marginal cost | Expansion ceiling; heavy accounts pay little | Accounting for freelancers |
| Per user | Each additional person adds value of their own | Shared logins; erosion if automation cuts headcount | Sales CRM, collaborative design tools |
| Usage-based | Variable volume with clear unit value | Unpredictable bills that hold back usage | Payment gateway, shipping API |
| Hybrid (base + usage) | Fixed costs plus variable consumption or automation | Complexity if there are too many components | Platform fee plus blocks of resolutions |

For products with automation and AI, the **hybrid model** usually works better than pure per-user pricing: the base fee gives both sides predictability, and the usage—or verifiable outcome—component captures value and variable cost.

**Freemium versus trial.** Freemium is an acquisition engine, not generosity. It is only sustainable if serving free accounts costs almost nothing, the market is broad and free users bring in others (invitations, shared links, visible branding). If the product needs implementation, human support or expensive compute, a **free trial** limited in time (7–14 days or until a value milestone) or a **reverse trial** works better: full access to the paid plan for a period, then a move to a basic plan without losing data.

**Do not charge for the action that builds the habit.** If every query or internal message costs money, users hold back usage to save and end up cancelling.

## Worked example

Raquel analyzes 600 customers and their usage:

1. **Candidates.** Users, locations and bookings handled. Users get shared and shrink with automation. Bookings vary a lot by season and would make the bill unpredictable. **Active locations** are predictable, grow with the customer and track value: more locations, more bookings.
2. **Model.** Hybrid: €79 a month per location, with unlimited bookings and unlimited users (removing the user limit ends account sharing), plus the phone assistant as an add-on at €0.15 per automatically confirmed booking, with a monthly cap.
3. **Simulation on the current base.** Single-location bars pay €79 instead of €98 (previously two users): a better deal for the small segment. The 40-location group goes from €49 to €3,160 a month plus the assistant, with a volume discount negotiated from 10 locations up.
4. **Transition.** Current customers keep their price for 12 months and receive a personalized proposal showing the value they get.

Average revenue per account rises 34% in a year, and shared accounts stop making sense.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Per-user pricing for automation or AI | Revenue falls when the product works best | A hybrid model with base plus usage or outcome |
| Charging for opaque technical units | The customer does not understand what they pay for | Business units the customer recognizes |
| A flat fee for very different profiles | Leaves money on the table and pushes out small customers | A metric that grows with the customer |
| Charging for the daily action that builds the habit | Users hold back usage | Charge for capacity or outcomes |
| Freemium with a high cost to serve | Burns cash without converting | A limited trial or a reverse trial |
| Usage with no cap or visibility | Surprise bills and cancellations | Caps, alerts and usage dashboards |

## Professional judgment

Someone who designs pricing with good judgment starts by understanding how the customer gets value and looks for a unit that grows with that value, is easy to predict and does not punish usage. They evaluate several metrics with real data from the base and simulate the impact by segment before deciding. They combine base and usage when there is automation or variable cost, and protect customers from surprises with caps and visibility. And they design the transition for the existing base as carefully as the new price.

## Checklist

- [ ] The value metric is predictable, aligned with outcomes and grows with the customer.
- [ ] I have evaluated several metrics with real usage data.
- [ ] The model does not penalize the action that builds the habit.
- [ ] If there is automation or AI, the model does not depend only on user count.
- [ ] Freemium is used only if the cost to serve is near zero and there is a network effect.
- [ ] There are caps or alerts to avoid surprise bills.
- [ ] I have simulated the impact by segment before changing.

:::callout[Key idea]{type="key"}
Charge for a unit that grows with the customer's value, is predictable and does not punish daily usage. For products with automation or AI, combine a predictable base with a usage or outcome component.
:::
