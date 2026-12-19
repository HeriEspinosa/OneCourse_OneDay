---
title: 'Practical DDD: Bounded Contexts, Value Objects and Aggregates'
slug: ddd-and-bounded-contexts
objective: Model immutable Value Objects, invariant-enforcing Aggregates and domain events inside a Bounded Context in TypeScript.
minutes: 50
---

## Strategic design: Bounded Contexts and Ubiquitous Language

The costliest mistake when adopting **Domain-Driven Design (DDD)** is jumping straight into tactical patterns (classes and repositories) before defining **Bounded Contexts**. A Bounded Context is an explicit semantic boundary inside which a domain model and its **Ubiquitous Language** hold one unambiguous meaning.

In a SaaS or e-commerce organization, `Product` does not mean the same thing to every team: in *Catalog* it carries copy, images, and categories; in *Inventory* it has SKU, weight, and bin location; in *Billing* it holds tax codes and unit prices. Trying to maintain a single company-wide canonical `Product` or `User` entity couples teams, releases, and database migrations together.

When a context must consume data from a legacy or third-party system, place an **Anti-Corruption Layer (ACL)** at the border to translate foreign payloads into your Ubiquitous Language so external concepts never leak into your core model.

## Tactical building blocks: Value Objects, Entities and Aggregates

| Building block | Identity | Mutability | Primary responsibility |
|---|---|---|---|
| **Value Object** | None; compared by attributes | **Immutable** (`readonly` / `Object.freeze`) | Encapsulate validation and domain math (`Money`, `Email`, `DateRange`) |
| **Entity** | Continuous identifier (`orderId`) | Mutated through methods | Track the lifecycle of a concept with continuity over time |
| **Aggregate** | Identity of its **Aggregate Root** | Mutated strictly via the root | Transactional consistency boundary protecting business **invariants** |

Vaughn Vernon's operational rule: keep Aggregates small, reference other Aggregates strictly by **ID** (never via nested object references), and synchronize state across separate Aggregates with eventual consistency via **Domain Events**.

## Rich vs anemic models and domain events

- `✗` **Anemic model:** data bags with public mutable fields edited from outside services (`order.status = 'CONFIRMED'`), letting callers bypass business rules.
- `✓` **Rich model:** state stays encapsulated and transitions happen through intention-revealing methods (`order.addItem(...)`, `order.confirm()`) that enforce invariants and record immutable past-tense **Domain Events** (`OrderConfirmed`, `ItemAdded`), ready to publish after persistence (typically via the *Transactional Outbox* pattern).

```ts
interface Money {
  readonly amountCents: number;
  readonly currency: string;
}

function addMoney(a: Money, b: Money): Money {
  if (a.currency !== b.currency) throw new Error('CURRENCY_MISMATCH');
  return Object.freeze({ amountCents: a.amountCents + b.amountCents, currency: a.currency });
}
```

## When to apply tactical DDD

Apply strategic DDD (Bounded Contexts and Ubiquitous Language) across almost any medium or large system. Reserve full tactical DDD (strict Value Objects, Aggregates, and domain events) for your **Core Domain**—where complex business rules create competitive advantage—and skip unnecessary ceremony in simple supporting CRUD modules.

:::callout[An invariant must never become false]{type="warning"}
If external callers can construct negative money or flip an order's status without verifying its line items, the invariant is broken. Validate at construction, hide mutable state behind private fields, and reject every illegal state transition.
:::
