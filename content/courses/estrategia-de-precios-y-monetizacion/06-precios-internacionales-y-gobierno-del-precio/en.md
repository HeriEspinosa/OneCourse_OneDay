---
title: International pricing, the price waterfall, and price governance
slug: international-pricing-and-price-governance
objective: Design prices by market with currency, taxes, and purchasing power, and control the price waterfall with approval rules that prevent margin leakage.
minutes: 50
---

## The real-world situation

Samuel leads revenue operations at Formaplus, a Spain-based online corporate training platform expanding into Mexico, Colombia and Chile. Prices were published in euros, converted at the day's exchange rate and without local taxes: in Mexico the plan looked 40% more expensive than local competitors, and many cards declined the international payment. Meanwhile, the Spanish sales team grants discounts, free months and 90-day payment terms with no control. When Samuel calculates what the company actually collects, the average price is 31% below list.

## The concept

**Localizing price.** Selling in another market is not converting currency:

- **Local currency** and **local payment methods** (bank transfers, cash payments, digital wallets); with international cards, declines and fees go up.
- **Taxes:** consumer prices are shown tax-inclusive (VAT or similar); for B2B, follow local practice. Know the tax obligations of selling digital services in each country.
- **Purchasing power and local competition:** prices are adjusted by market in **bands** (for example, three tiers of countries), not one by one.
- **Exchange rate policy:** round prices in local currency, reviewed when the currency moves beyond a threshold (for example, ±10%), not daily.

**Arbitrage and multinational customers.** If one market is much cheaper, purchases appear from outside (for example, through a VPN). Limit it through billing currency, card country or tax residence. For multinational B2B customers, define a **price corridor**: the maximum allowed difference between countries for the same customer.

**The price waterfall.** Between list price and **pocket price**—what the company actually collects—there are many leaks:

> list price − invoice discount − free months − volume rebates − cost of financing long payment terms − payment fees = pocket price

Many leaks do not show on the invoice (free months, payment terms, services included at no charge). That is why the waterfall is calculated by customer and by salesperson.

**Price governance.**

- **Approval matrix:** every level of discount or concession has an approver (salesperson, sales leadership, finance).
- **Deal desk:** reviews large or unusual deals against clear criteria.
- **Pricing committee:** owns the list, the country bands and the rules; meets on a fixed schedule and documents decisions.
- **Monitoring:** average pocket price, discount dispersion by salesperson and approved exceptions.

## Worked example

Samuel reorganizes pricing over two quarters:

1. **Bands.** Three country bands. Spain in band 1; Chile in band 2 (−20%); Mexico and Colombia in band 3 (−35%), benchmarked against local competition and purchasing power.
2. **Currency and payment.** Round prices in Mexican, Colombian and Chilean pesos, reviewed if the exchange rate moves more than 10%; local payment methods through a payment provider with a regional presence.
3. **Waterfall.** An analysis of 200 deals from the year: average invoice discount of 14%, free months worth 8%, 90-day payment terms with a 3% financing cost and other concessions worth 6%. Pocket price: 69% of list.
4. **Rules.** Up to 10% discount in exchange for annual payment is approved by the salesperson; up to 20%, by sales leadership; beyond that, by finance. Free months require approval and count as discount. Standard payment terms: 30 days.

After two quarters, pocket price rises to 82% of list, sales in Mexico triple and discount dispersion between salespeople is cut in half.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Converting the price at the day's rate | Odd, unstable prices that ignore the market | Market bands and round prices in local currency |
| Ignoring local payment methods | Declines and checkout abandonment | The payment methods common in each country |
| Showing consumers prices without tax | A surprise at checkout | Tax-inclusive prices where that is the norm |
| Very cheap markets with no controls | Arbitrage from other countries | Validate payment or tax country |
| Looking only at invoice discount | Free months and terms stay hidden | Calculate the full waterfall |
| Discounts with no approval matrix | Each salesperson sets their own price | Rules, approvers and monitoring |

## Professional judgment

Someone who runs international pricing with good judgment adapts price to each market without losing control of the whole. They use bands based on competition and purchasing power, local currency and payment methods and a clear exchange rate policy. They know list price is only the starting point: they measure the full waterfall down to pocket price and manage it with approval rules, a deal desk and a pricing committee. And they check with data—pocket price, dispersion, exceptions—that the rules are followed.

## Checklist

- [ ] Prices are set by market bands, not direct conversion.
- [ ] Each market has local currency, round prices and local payment methods.
- [ ] Taxes are shown according to each market's norm.
- [ ] There is an exchange rate review policy.
- [ ] There are anti-arbitrage controls and a price corridor for multinationals.
- [ ] I calculate the price waterfall down to pocket price.
- [ ] There is an approval matrix and a pricing committee.

:::callout[Key idea]{type="key"}
Pricing across markets means adapting to currency, taxes, payments and purchasing power with clear bands. And the price that matters is the pocket price: measure the full waterfall and govern it with approval rules.
:::
