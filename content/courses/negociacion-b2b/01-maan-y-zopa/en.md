---
title: BATNA, reservation price, and ZOPA
slug: batna-reservation-price-and-zopa
objective: Calculate your net BATNA, reservation price, and ZOPA width to decide whether to negotiate or walk away.
minutes: 50
---

## Real-world situation

You lead commercial operations at a 35-person B2B logistics firm. An industrial account wants to renew its annual contract for 12,000 deliveries, but procurement demands cutting your rate from $14.00 to $10.50 per delivery citing budget pressure. Walking into the meeting without running the math first, you feel pressure "not to lose a marquee account" and consider settling at $11.00. What you failed to put on paper is that another prospect has already approved a firm order at $13.50 per delivery (with $1.25 in extra routing cost), valuing your real outside option at **$12.25 net**. Signing at $11.00 does not "save a deal"—it destroys $15,000 a year compared with walking away.

## The concept

In *Getting to Yes* (1981), Roger Fisher and William Ury of the Harvard Negotiation Project introduced the foundation of real bargaining power: your **BATNA** (*Best Alternative To a Negotiated Agreement*). Your BATNA is not a wish or a target—it is the **concrete, actionable fallback** you will execute if talks end without a signature (allocating capacity to another buyer, hiring a pre-quoted backup vendor, building in-house, or deferring the purchase).

From your BATNA you derive three numbers before sitting down:

1. **Net BATNA value:** your alternative expressed in **apples-to-apples financial terms** against the current deal, adjusting for switching costs, extra delivery expense, onboarding delay, or execution risk.
2. **Reservation price (walk-away point):** the exact threshold where closing and walking away leave you equally well off.
   - As a **seller**, it is your **minimum acceptable price** (below it, walking away beats signing).
   - As a **buyer**, it is your **maximum acceptable price** (if an alternative vendor charges $100,000 plus $12,000 in migration effort, your true ceiling with the incumbent is **$112,000**).
3. **ZOPA (Zone of Possible Agreement):** the overlap between the seller's floor and the buyer's ceiling.
   - When `buyer_max >= seller_min`, a positive ZOPA exists with width `buyer_max - seller_min`. Every price inside it outperforms both sides' BATNAs.
   - When `buyer_max < seller_min`, there is a **negative ZOPA (no price-only deal space)**: no single price works for both sides, so the rational response is to walk away or redesign deal terms (scope, duration, volume, payment terms) to expand value.

## Worked example

Walk through the math for an annual 100-seat industrial software renewal:

- **Your side (seller):** you hold a firm alternative engagement utilizing the same support team for $108,000/year, requiring $13,000 in upfront customization.
  - Net BATNA (your minimum reservation price) = `$108,000 − $13,000 = $95,000`.
- **Counterparty (buyer estimate from market intelligence):** their realistic fallback is a competitor quoting $105,000/year plus $15,000 in internal migration and integration cost.
  - Estimated buyer ceiling (buyer reservation price) = `$105,000 + $15,000 = $120,000`.

Compute the ZOPA:

```text
Seller floor (your reservation)      =  $95,000
Buyer ceiling (estimated reservation)= $120,000
ZOPA                                 = [$95,000, $120,000]
ZOPA width                           = $120,000 − $95,000 = $25,000
```

Closing at $112,000 distributes $25,000 of joint surplus: you gain `$112,000 − $95,000 = $17,000` over your BATNA while the buyer saves `$120,000 − $112,000 = $8,000` versus switching vendors.

Conversely, if the rival dropped its quote to $75,000 (making the buyer's ceiling `$75,000 + $15,000 = $90,000`), then `$90,000 < $95,000`: **there is no ZOPA** under the current scope. Arguing over price wastes time; either reshape non-price terms (e.g., trim included support to cut delivery cost) or walk away cleanly.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Treating wishes or sunk costs as a BATNA | Saying "we already spent $20,000 on the pilot so we must close" or "another buyer will surely appear" | Count only verifiable alternatives executable today; sunk costs are gone either way |
| Ignoring switching costs and lead times in reservation math | Comparing headline unit prices without adding freight, migration, or ramp-up delays | Convert your BATNA into net comparable cash terms including every differential cost |
| Revealing your reservation price to "build trust" | The counterparty anchors negotiations right at your floor and captures the entire ZOPA | Guard your walk-away point; share objective value drivers and interests instead |
| Setting your reservation price equal to your target | You walk away from profitable deals that clearly beat your real fallback | Separate three numbers in writing: opening anchor, target outcome, and walk-away reservation price |
| Neglecting to estimate the counterparty's BATNA | You push past their true ceiling or concede needlessly to a buyer with weak alternatives | Research their switching friction, internal deadlines, and rival quotes beforehand |

## Professional judgment

Your highest leverage happens **the week before the meeting by strengthening your BATNA**: securing a second binding quote, qualifying an alternative buyer, or pricing an in-house option removes emotional urgency and objectively raises your reservation price.

When your fallback is uncertain—for example, a backup buyer with a 60% probability of closing at $100,000 versus idle capacity worth $40,000—weight it by expected value (`0.60 × $100,000 + 0.40 × $40,000 = $76,000`) instead of assuming 100% certainty. Overstating your BATNA causes you to reject strong deals; understating it causes you to give away margin.

Finally, when solid evidence confirms a negative ZOPA and no non-price trades can bridge the gap, **walking away cleanly is a disciplined win**, not a failure: it protects company margin and preserves credibility for future cycles.

## Checklist

- [ ] Identified my concrete, executable fallback (BATNA) if no agreement is reached today.
- [ ] Calculated my net BATNA in comparable financial terms including switching, logistics, and delay costs.
- [ ] Separated opening offer, realistic target, and walk-away reservation price in writing before entering the room.
- [ ] Estimated the counterparty's reservation price and verified whether the ZOPA is positive or negative.
- [ ] Aligned with my team never to reveal our reservation price and prepared our exit plan if talks fall outside the ZOPA.

:::callout[Key takeaway]{type="key"}
Real leverage in B2B negotiation comes from a quantified BATNA, not persuasion tricks: compute your net comparable reservation price beforehand and never sign worse than your real alternative.
:::
