---
title: Prioritization with RICE, Cost of Delay, and WSJF
slug: prioritization-rice-and-cost-of-delay
objective: Prioritize initiatives by calculating RICE and WSJF scores from Cost of Delay and spot false-precision biases.
minutes: 50
---

## The real-world situation

Agendo's team has capacity for three initiatives this quarter and there are twelve candidates. Every prioritization meeting ends the same way: whoever speaks loudest or has the highest title wins. Sales wants the automatic waiting list, leadership wants to redesign the calendar, and support asks to migrate the messaging service, which goes down every week. On top of that, an invoicing regulation has a fixed date. Paula, the product manager, wants a method that makes each proposal's assumptions explicit and allows a reasoned comparison.

## The concept

**RICE.** Popularized by Intercom, it ranks options within the same goal:

```text
RICE = (Reach × Impact × Confidence) ÷ Effort
```

- **Reach:** users or events affected in a fixed period, such as a quarter, from real data.
- **Impact:** effect per user on the target metric. Usual scale: 3 massive, 2 high, 1 medium, 0.5 low, 0.25 minimal.
- **Confidence:** strength of the evidence: 1 high, 0.8 medium, 0.5 low. Below 0.5, the initiative needs discovery before development.
- **Effort:** total product, design and engineering work in a common unit, such as person-months.

**Cost of Delay.** RICE does not capture urgency. Don Reinertsen proposes **Cost of Delay** (CoD): how much value is lost for each week a delivery is delayed, in revenue, fines or lost customers. To sequence work, **CD3** is used:

```text
CD3 = Cost of Delay per week ÷ Duration in weeks
```

The work with the highest CD3 goes first: this minimizes the total cost of delay.

**WSJF.** When the cost cannot be estimated in money, SAFe proposes a relative version, *Weighted Shortest Job First*:

```text
WSJF = (Business value + Time criticality + Risk reduction or enablement) ÷ Job size
```

| Framework | Best use | Captures urgency | Main risk |
|---|---|---|---|
| RICE | Comparing improvements with usage data | Not directly | Inflating impact or confidence |
| CD3 / WSJF | Sequencing work with deadlines or enablers | Yes | Underestimating duration or mixing scales |

**When not to trust the formula.** A score serves to **make assumptions explicit**, not to decide automatically.

- **False precision:** raising impact from 1 to 2 doubles the score with no new evidence.
- **The quick-win trap:** dividing by tiny efforts inflates cosmetic improvements.
- **Enabling work:** security, reliability or platform work has little visible reach but unlocks everything else.
- **Small differences:** if two scores are within 15 %, the difference falls inside the estimation error. It is better to reduce uncertainty with an experiment than to argue over decimals.

That is why work is filtered by strategy first, explicit capacity is reserved for technical health and discovery, and only then are formulas used to compare comparable options.

## Worked example

Paula prepares the meeting with data.

1. **Strategic filter.** The calendar redesign supports no strategic outcome. It is out.
2. **RICE for the improvements under the no-show goal.**
   - *Reminders with rescheduling:* (1,200 clinics × 2 × 0.8) ÷ 3 = **640**.
   - *Automatic waiting list:* (800 × 3 × 0.5) ÷ 2 = **600**.
   - *Changing calendar colors:* (2,000 × 0.25 × 1) ÷ 0.25 = **2,000**. It is a quick win that does not move no-shows; it does not go in.
3. **Reading.** Reminders and the waiting list are within 15 %. Also, the waiting list has 0.5 confidence: before building it, a concierge test with ten clinics.
4. **CD3 to sequence with deadlines.**
   - *Invoicing regulation:* €20,000 per week, 4 weeks, CD3 = 5,000.
   - *Reminders:* €12,000 per week, 6 weeks, CD3 = 2,000.
   - *Occupancy report for clinics:* €3,000 per week, 2 weeks, CD3 = 1,500.
5. **Why order matters.** In CD3 order, the accumulated cost of delay is €80,000 + €120,000 + €36,000 = **€236,000**. Starting with reminders raises it to €72,000 + €200,000 + €36,000 = **€308,000**.
6. **Reserved capacity.** The messaging service migration does not compete in the ranking: 20 % of capacity is reserved for reliability and starts with it, in parallel, because the reminders depend on that service.

The meeting stops being a contest of opinions: the assumptions behind each number are what gets discussed.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Prioritizing by the loudest voice | Focus is lost | Explicit assumptions in a common framework |
| Following the ranking blindly | False precision | Use the score to debate assumptions |
| Inflating impact or confidence | The score gets gamed | Require evidence for each value |
| Prioritizing cosmetic quick wins | They do not move the outcome | Filter by strategy first |
| Ignoring enabling work | Debt and failures pile up | Reserve explicit capacity |
| Ignoring urgency | Value is lost over time | Use CD3 or WSJF to sequence |

## Professional judgment

A product manager with judgment filters by strategy first and reserves capacity for technical health. RICE is used to compare improvements within a goal, and CD3 or WSJF to sequence urgent work. Every score is treated as a list of debatable assumptions, small differences are distrusted and, when confidence is low, the team invests in reducing uncertainty before building.

## Checklist

- [ ] Initiatives pass a strategic filter first.
- [ ] Reach comes from real data.
- [ ] Impact and confidence have evidence.
- [ ] Effort uses a common unit.
- [ ] Urgency is measured with CD3 or WSJF.
- [ ] Capacity is reserved for enabling work.
- [ ] Small differences are not decided by decimals.
- [ ] Low-confidence initiatives go through discovery first.

:::callout[Key idea]{type="key"}
A prioritization formula makes assumptions visible; it does not decide for you. Filter by strategy, use RICE to compare and CD3 to sequence, and reserve capacity for enabling work.
:::
