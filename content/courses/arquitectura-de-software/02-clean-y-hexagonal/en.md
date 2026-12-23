---
title: Clean Architecture and Hexagonal Architecture
slug: clean-and-hexagonal
objective: Implement a TypeScript use case that depends only on injected ports and stays isolated from infrastructure.
minutes: 50
---

## The real-world situation

Iván works on the checkout of an online store written in Node.js. The function that creates an order is 400 lines long: it receives the HTTP request, queries PostgreSQL with embedded SQL, calls the payment gateway SDK directly, reads the date with `new Date()` and sends an email. Testing it requires a real database, gateway credentials in test mode and patience: the suite takes 18 minutes and fails now and then because of the network.

Now the company wants to switch payment gateways and add orders from a mobile app and a batch process. With business logic mixed with HTTP, SQL and the SDK, every change is a risk. Iván needs to separate what the business decides from how the system talks to the outside world.

## The concept

**The shared idea.** Clean Architecture and hexagonal architecture (ports and adapters) express the same thing: the **core** holding the business rules depends on nothing external. Databases, web frameworks, queues and third-party services are **details** that plug into the core from the outside.

**Ports and adapters.**

| Piece | What it is | Example |
|---|---|---|
| **Use case** | The business operation that orchestrates rules | `placeOrder` |
| **Port** | An interface the core defines and needs | `PaymentPort`, `InventoryPort`, `Clock` |
| **Secondary adapter** | An outward implementation of a port | Gateway client, PostgreSQL repository |
| **Primary adapter** | What invokes the use case | HTTP controller, queue consumer, CLI |
| **Composition root** | The only place where adapters and use cases are wired | `main.ts` or the dependency container |

**The dependency rule.** Source code dependencies always point inwards: the adapter knows the port, the port belongs to the core and the core does not know the adapter. That is why the port is defined in the business language (`charge(customerId, amount)`), not the provider's.

**Effects and time as dependencies.** Everything that is not deterministic comes in through a port: the date (`Clock`), random identifiers, email. That way, the use case can be tested with in-memory adapters, in milliseconds and without a network.

**Order of operations.** Separating the use case makes its business sequence explicit: validate, check stock, charge and, only if the charge succeeds, reserve and save. That sequence stops hiding between library calls.

**Do not overdo it.** A simple CRUD application does not need five layers. These patterns pay off when business logic is rich, when there are several inputs or outputs or when switching providers is expected.

## Worked example

Iván extracts the use case `placeOrder(command, ports)`. There are four ports: `inventory` (`getStock`, `reserve`), `payment` (`charge`), `orders` (`save`) and `clock` (`nowIso`). The use case:

1. Validates that quantity and unit price are positive integers; otherwise it returns `INVALID_ORDER` without calling anything.
2. Checks stock; if it is not enough, it returns `OUT_OF_STOCK` without charging.
3. Computes the total and charges; if the charge fails, it returns `PAYMENT_DECLINED` without reserving or saving.
4. Only then does it reserve stock, create the order with the `clock` date and save it.

The HTTP controller shrinks to translating the request into a command and the use case response into an HTTP status. The batch order queue consumer calls the same use case. The composition root wires the PostgreSQL and gateway adapters in production; in tests, in-memory adapters with a fixed clock.

Results: the use case tests cover the four paths in 40 milliseconds; the full suite drops from 18 to 4 minutes because only a few integration tests touch the real database. Switching gateways means writing a new adapter implementing `PaymentPort` and changing one line in the composition root. The core does not change.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Business logic inside the controller | Impossible to reuse it from other inputs | Transport-independent use cases |
| Ports using the provider vocabulary | The core gets tied to an SDK | Ports in the business language |
| `new Date()` or randomness inside the use case | Non-deterministic tests | Clock and generators as ports |
| Instantiating adapters inside the core | Dependencies pointing outwards | Injection from the composition root |
| Layers and ports for a trivial CRUD | Complexity without benefit | Apply the pattern where there is logic to protect |

## Professional judgment

Ask which parts of the system should survive a change of framework, database or provider. Those parts are the core, and they deserve to be isolated and tested without infrastructure.

Design ports from the use case's needs, not from what the library offers. A small, expressive port is easy to implement with any technology and easy to fake in tests.

Keep the architecture proportional to the problem. Separation costs files and indirection; pay it where business logic and the likelihood of change justify it.

## Checklist

- [ ] Use cases import no frameworks, SDKs or database clients.
- [ ] Ports are defined in the core using the business language.
- [ ] Dates, identifiers and external effects come in through ports.
- [ ] Only the composition root wires adapters to use cases.
- [ ] Use cases are tested with in-memory adapters.

:::callout[Key idea]{type="key"}
Put business rules in use cases that know only ports defined in their own language, let interchangeable adapters talk to databases, providers and transports, wire them in a single composition root and test the core without infrastructure.
:::
