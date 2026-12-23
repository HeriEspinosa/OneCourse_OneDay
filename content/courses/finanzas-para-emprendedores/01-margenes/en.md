---
title: Gross margin, contribution and markup
slug: margins
objective: Calculate gross margin, unit contribution margin and the selling price from a target margin.
minutes: 50
---

## The real-world situation

Valeria runs an online store for handmade ceramics. Last year, the store billed 180,000 USD, twice the year before, and still ended the year with less money in the bank. Valeria set prices by adding 40% to the cost of each mug, ran 15% discounts during campaigns and offered free shipping above 30 USD. Nobody had ever calculated how much was really left from each sale. When Valeria finally did, it turned out that orders with a discount and free shipping lost money: the more the store sold during campaigns, the worse it did.

## The concept

Selling a lot is not the same as earning a lot. Before looking at sales, look at **how much you keep** from each sale.

**Gross margin.** It compares what you sold with what it cost to produce or buy what you sold (cost of goods sold):

> gross margin = (sales − cost of goods sold) ÷ sales

If you sell 100,000 USD and what you sold cost 60,000 USD, gross profit is 40,000 USD and gross margin is **40%**. That 40% pays for everything else: rent, salaries, marketing and software. Comparing it with your industry says a lot about your model: software tends to have high gross margins and distribution low ones.

**Fixed and variable costs.** **Variable** costs change with every unit sold: raw materials, packaging, shipping, the payment gateway fee. **Fixed** costs are paid even if you sell nothing this month: rent, base salaries, subscriptions.

**Contribution margin.** It is what each unit contributes to pay fixed costs and then generate profit:

> unit contribution = price − unit variable cost

A mug you sell for 12 USD with 4.80 USD of variable costs contributes **7.20 USD**. As a percentage, the **contribution ratio** is 7.20 ÷ 12 = **60%**.

**Margin is not markup.** **Markup** is what you add on top of cost; **margin** is what remains as a share of the price:

| Cost | Price | Markup (on cost) | Margin (on price) |
|---|---|---|---|
| 60 | 100 | 66.7% | 40% |
| 50 | 100 | 100% | 50% |

To set a price from a target margin:

> price = cost ÷ (1 − target margin)

With a cost of 60 and a 40% target margin: 60 ÷ 0.60 = **100**. If you add 40% to the cost (60 × 1.40 = 84), your real margin is only 28.6%.

## Worked example

Valeria analyzes the best-selling mug:

- **Price:** 24 USD. **Production cost:** 10 USD. **Packaging:** 1.50 USD. **Payment fee (3%):** 0.72 USD.
- **Unit variable cost:** 10 + 1.50 + 0.72 = 12.22 USD.
- **Contribution:** 24 − 12.22 = **11.78 USD** (a 49% contribution ratio).

Now a campaign order: one mug with a 15% discount and free shipping, which costs 7 USD.

- **Discounted price:** 24 × 0.85 = 20.40 USD. The fee drops to 0.61 USD.
- **Variable cost:** 10 + 1.50 + 0.61 + 7 = 19.11 USD.
- **Contribution:** 20.40 − 19.11 = **1.29 USD**.

Each campaign mug contributes 1.29 USD instead of 11.78: the store needs to sell **nine times as many** units to contribute the same. Valeria decides to raise the free shipping threshold to 60 USD, so each order includes several pieces, and to limit discounts to products with a contribution ratio above 50%.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Setting the price by adding a percentage to cost | The real margin ends up below the target | Use price = cost ÷ (1 − target margin) |
| Forgetting "small" variable costs | Fees, shipping and packaging eat the contribution | List every cost that changes with each sale |
| Deciding discounts without calculating the effect | With a 40% margin, a 10% discount cuts gross profit by 25% | Calculate contribution at the discounted price |
| Watching only revenue | Growing sales with low contribution worsens results | Track gross margin and contribution per product |
| Treating every product the same | Some carry the business and others drag it down | Rank products by contribution |
| Mixing fixed costs into the unit cost | Contribution looks smaller and decisions go wrong | Separate fixed and variable costs before calculating |

## Professional judgment

A sound entrepreneur knows the contribution of each product and each channel before deciding on prices, discounts or promotions. They set prices by target margin and check the result against every variable cost, including what the payment platform or the marketplace charges. They treat every discount as an investment that must pay back through more volume or returning customers, and they calculate how much extra volume it takes. They review margins when input or shipping costs rise, because a small increase on a low-contribution product can turn it into a loss. And they do not confuse a record year in sales with a good year.

## Checklist

- [ ] I know my gross margin and compare it with my industry.
- [ ] I split my costs into fixed and variable.
- [ ] I calculated the unit contribution of my main products.
- [ ] I set prices with the target margin formula, not with markup.
- [ ] I include fees, packaging and shipping in variable cost.
- [ ] I calculate the effect of each discount before launching it.
- [ ] I review margins when my costs change.

:::callout[Key idea]{type="key"}
What matters is not how much you sell, but how much you keep from each sale. Calculate each product's contribution with all its variable costs, set prices by margin rather than markup, and run the numbers before every discount.
:::
