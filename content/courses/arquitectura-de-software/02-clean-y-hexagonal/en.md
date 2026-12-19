---
title: Clean Architecture and Hexagonal Architecture
slug: clean-and-hexagonal
objective: Implement a TypeScript use case that depends only on injected ports and stays isolated from infrastructure.
minutes: 50
---

## The core idea: inverting dependencies

Alistair Cockburn's **Hexagonal Architecture (Ports & Adapters)** and Robert C. Martin's **Clean Architecture** solve the same problem: protecting business rules from churn in web frameworks, databases, message queues, and HTTP transport.

Their governing rule is the **Dependency Rule**: source-code imports always point inward toward the domain and use cases. At runtime a use case invokes a PostgreSQL repository, yet at compile time the use case **only imports the port interface**, while the PostgreSQL adapter implements that contract from the outside.

The practical distinction is scope: **Hexagonal** focuses on the system's outer boundary (ports and adapters) without dictating how you organize the interior, whereas **Clean Architecture** adds concentric rings inside the core to separate enterprise domain entities from application use cases. In production, both meet at the **Composition Root**, the single startup boundary that instantiates concrete adapters and injects them.

## Driving ports, driven ports and adapters

| Side of the hexagon | Role | Who initiates the call | Concrete examples |
|---|---|---|---|
| **Driving (Primary)** | Exposes a use case to the outside world | An external actor (user, webhook, test, CLI) | HTTP controller, queue consumer, CLI command |
| **Driven (Secondary)** | Connects the use case to external systems | The use case itself | Prisma/SQL repository, payment gateway, clock, mailer |

**Port ownership** is non-negotiable: secondary interfaces (`OrderRepository`, `PaymentGateway`, `Clock`) live inside the application or domain layer and use business vocabulary. They never leak SQL rows, ORM models, or HTTP error formats such as RFC 9457 `application/problem+json`, which belong strictly in the HTTP driving adapter.

## Anatomy of a pure TypeScript use case

A use case accepts a command already validated at the boundary (for instance, parsed with Zod 4 inside the HTTP controller) together with ports injected from the **Composition Root**. Relying solely on typed contracts and returning explicit discriminated unions keeps the core deterministic and compatible with native TypeScript type-stripping in Node.js 26.

```ts
interface ClockPort {
  nowIso(): string;
}

interface OrderRepositoryPort {
  save(order: { id: string; totalCents: number; createdAt: string }): void;
}

type Result =
  | { ok: true; id: string }
  | { ok: false; code: 'INVALID_AMOUNT' };

function createOrder(
  cmd: { id: string; totalCents: number },
  ports: { orders: OrderRepositoryPort; clock: ClockPort },
): Result {
  if (cmd.totalCents <= 0) return { ok: false, code: 'INVALID_AMOUNT' };
  ports.orders.save({ ...cmd, createdAt: ports.clock.nowIso() });
  return { ok: true, id: cmd.id };
}
```

## Common antipatterns and when to skip Hexagonal

- `✗` Importing `PrismaClient`, `fetch`, `Date.now()`, or HTTP `Request` objects inside a use case.
- `✓` Injecting ports (`OrderRepository`, `PaymentGateway`, `Clock`) and wiring concrete adapters exclusively in the application Composition Root.
- `✗` Adding five layers and mirror interfaces around a trivial back-office CRUD table with zero business logic.
- `✓` Applying Ports & Adapters where invariants, external integrations, or high change velocity live; let simple read-only reporting views query the database directly.

:::callout[Fast unit tests without containers]{type="tip"}
When a use case depends exclusively on typed ports, you can verify every business branch in milliseconds with deterministic in-memory adapters—reserving slower real-database integration tests strictly for verifying the driven adapters themselves.
:::
