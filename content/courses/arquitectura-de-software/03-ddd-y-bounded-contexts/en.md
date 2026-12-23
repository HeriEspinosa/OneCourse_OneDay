---
title: 'Practical DDD: Bounded Contexts, Value Objects and Aggregates'
slug: ddd-and-bounded-contexts
objective: Model immutable Value Objects, invariant-enforcing Aggregates and domain events inside a Bounded Context in TypeScript.
minutes: 50
---

## The real-world situation

Pilar is an architect at an ordering platform for distributors. The data model is a forty-column `orders` table and an `Order` object without behavior: any service modifies its fields directly. The order total is recomputed in five places with slightly different formulas, some orders have lines in euros and dollars added as if they were the same currency and a nightly job modified orders that were already confirmed.

In addition, "customer" means different things to each team: to sales it is a company with commercial terms, to billing a tax holder and to support a contact person. Meetings get lost in misunderstandings and the code tries to cover all three meanings with one huge object. Pilar wants a model that makes incorrect states impossible.

## The concept

**Ubiquitous language and Bounded Contexts.** Domain-driven design (DDD) starts from using in the code the same language business experts use. Since a term can mean different things in different areas, the system is split into **Bounded Contexts**: boundaries within which each term has a single meaning. "Customer" in Sales and "account holder" in Billing are different models, connected by explicit translations.

**Relationships between contexts.** A **context map** documents how they relate: customer-supplier, published language (a stable event contract) or an **anticorruption layer**, which translates the model of an external or legacy system so it does not contaminate your own.

**Tactical building blocks.**

| Block | What defines it | Example |
|---|---|---|
| **Value Object** | Immutable, no identity, equal by value | `Money { amountCents, currency }` |
| **Entity** | Identity that persists even when attributes change | Order line, customer |
| **Aggregate** | A group of objects with a root that protects their invariants | `Order` with its lines |
| **Domain event** | An immutable past fact | `OrderConfirmed` |

**Value Objects.** They encapsulate small but important rules. A `Money` stores integer cents (never floating-point decimals) and its currency, and adding two amounts in different currencies is an error, not a result.

**Aggregates and invariants.** An aggregate is the consistency boundary: every change comes in through methods of the root, which check the rules before applying it. If a confirmed order cannot be modified, the `addItem` method rejects it, instead of trusting every service to remember. Aggregates should be small, refer to others by identifier and have only one modified per transaction.

**Domain events.** Each relevant change records a past-tense event (`ItemAdded`, `OrderConfirmed`). They let other contexts react without coupling to the aggregate and provide an audit of what happened.

## Worked example

Pilar starts with language. In a workshop with sales, billing and support, three contexts emerge: Sales (orders and terms), Billing (invoices and tax holders) and Support (tickets and contacts). The order lives in Sales; Billing receives the `OrderConfirmed` event and creates its own invoice.

Inside Sales, the `Money` Value Object gets `createMoney(amountCents, currency)`, which rejects non-integer amounts, and `addMoney(a, b)`, which fails if currencies differ. The `Order` aggregate stores its currency, lines, status and a credit limit, and exposes four methods that check rules in order:

- `addItem`: only in draft; integer positive quantity and price; same currency as the order; no repeated SKU; not exceeding the credit limit. Emits `ItemAdded` with the line total.
- `removeItem`: only in draft and if the line exists. Emits `ItemRemoved`.
- `confirm`: only in draft and with at least one line. Emits `OrderConfirmed` with total and currency.
- `cancel`: rejects cancelling twice. Emits `OrderCancelled` with the reason.

Each rule returns an explicit error code (`ORDER_NOT_DRAFT`, `CURRENCY_MISMATCH`, `CREDIT_LIMIT_EXCEEDED`), which makes clear messages and testing every path easy. The total is computed in a single place, inside the aggregate. The nightly job that modified confirmed orders now receives `ORDER_NOT_DRAFT` and gets logged. Dollar lines inside a euro order are impossible by construction.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Anemic model with public *setters* | Rules scattered and forgotten | Root methods that protect invariants |
| One model for the whole business | Ambiguous terms and huge objects | Bounded Contexts with their own models |
| Amounts as decimal `number` | Rounding errors and mixed currencies | `Money` Value Object in cents with currency |
| Giant aggregates | Concurrency conflicts and slowness | Small aggregates referring by ID |
| Integrating legacy systems without translation | Their model contaminates yours | Anticorruption layer |

## Professional judgment

Apply DDD where the business complexity lives. Not every part of the system has it: simple catalogs or admin panels can be CRUD. Save careful modeling for the core that differentiates the company.

Look for invariants before entities. Ask experts what must never happen and design aggregates around those rules; the right boundaries usually emerge on their own.

Make the language of the code match the language of conversations. If the business says "confirm an order" and the code says `setStatus(2)`, the model does not yet reflect the domain.

## Checklist

- [ ] Each important term has a single meaning within its context.
- [ ] The context map documents how models are translated.
- [ ] Amounts and other rule-bearing concepts are immutable Value Objects.
- [ ] Invariants are checked in methods of the aggregate root.
- [ ] Relevant changes emit past-tense domain events.

:::callout[Key idea]{type="key"}
Split the system into contexts where each term means one thing, model small rules with immutable Value Objects, protect invariants in the methods of small aggregates and communicate changes through domain events so incorrect states become impossible.
:::
