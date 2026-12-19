---
title: Modularity, cohesion and coupling
slug: modularity-and-coupling
objective: Evaluate module boundaries using cohesion, coupling, connascence and the dependency rule to isolate change.
minutes: 45
---

## Why codebases slow down

A codebase does not become hard to change because it has many lines, but because a single business requirement forces edits across scattered files (**shotgun surgery**). Modularity aims for one concrete property: group everything that changes for the same reason behind an explicit boundary, and separate things that change for different reasons.

## Cohesion, coupling and connascence

**Cohesion** measures how strongly elements inside a module belong to the same business responsibility. **Coupling** measures how much changing or testing one module forces changes in another. Zero coupling is impossible; architectural work consists of replacing fragile coupling with explicit, stable contracts.

To diagnose coupling with precision, Meilir Page-Jones introduced **connascence**: two components are connascent when modifying one requires modifying the other to preserve correctness. Evaluate it across three axes: **strength** (cost to refactor), **locality** (distance between components), and **degree** (how many consumers depend on the detail).

| Connascence type | Nature | Practical example | How to weaken it |
|---|---|---|---|
| **Name (CoN)** and **Type (CoT)** | Static | Calling `calculateTax(amount: number)` | Acceptable across public module contracts |
| **Meaning (CoM)** | Static | Magic numbers such as `status === 3` | Replace with discriminated unions (`'PAID'`) |
| **Position (CoP)** | Static | `createUser(id, name, true, false, 2)` | Pass a typed object with named properties |
| **Execution order (CoE)** | Dynamic | Must call `init()` before `send()` | Require valid state in a factory or constructor |
| **Timing (CoTi)** or **Identity (CoI)** | Dynamic | Two workers share a mutable cache unlocked | Isolate state and pass immutable values or events |

The locality rule is decisive: strong connascence inside a small private module is manageable, whereas strong connascence **across separate modules** drives production regressions.

## Slice by business capability, not by technical layer

Organizing the repository root by technical layers (`/controllers`, `/services`, `/repositories`) hides the business domain, blurs team ownership, and invites uncontrolled cross-imports. Slicing by **business capability** keeps feature changes local and exposes a single public entry point per module.

```text
✗ By technical layer (scattered change)  ✓ By business capability (local change)
src/                                     src/
  controllers/                             billing/
    order.controller.ts                      index.ts          <- public facade
    invoice.controller.ts                    internal/         <- module private
  services/                                catalog/
    order.service.ts                         index.ts
    invoice.service.ts                       internal/
  repositories/                            fulfillment/
    order.repo.ts                            index.ts
```

## The dependency rule and measurable stability

Two classic principles from Robert C. Martin govern the import graph:

- **Acyclic Dependencies Principle (ADP):** the module graph must form a DAG with zero cycles; a cycle collapses two modules into a single unit that cannot be tested or released independently.
- **Stable Dependencies Principle (SDP):** always depend in the direction of stability. The **instability** metric is $I = C_e / (C_a + C_e)$, where $C_a$ is afferent coupling (incoming dependents) and $C_e$ is efferent coupling (outgoing dependencies). A stable core approaches $I = 0$; an HTTP adapter approaches $I = 1$.

In TypeScript and Node.js 26 codebases, never rely on human memory during code reviews to guard boundaries: enforce them automatically in CI with `package.json` `exports`, `dependency-cruiser`, or `eslint-plugin-boundaries`.

:::callout[Practical boundary rule]{type="key"}
Accept tight cohesion inside a module and constrain every cross-module dependency to Connascence of Name and Type through a public facade verified automatically in CI.
:::
