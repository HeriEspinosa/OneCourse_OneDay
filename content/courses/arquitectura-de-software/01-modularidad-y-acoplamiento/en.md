---
title: Modularity, cohesion and coupling
slug: modularity-and-coupling
objective: Evaluate module boundaries using cohesion, coupling, connascence and the dependency rule to isolate change.
minutes: 50
---

## The real-world situation

Andrea is the lead developer of a six-year-old invoicing SaaS. When the government changed the reduced VAT rate, the team had to touch 14 files across six folders: controllers, utilities, PDF templates, reports and two services that each computed the tax in their own way. One forgotten calculation produced incorrect invoices for a week.

The code is organized by technical layers (`controllers/`, `services/`, `utils/`) and almost everything depends on almost everything: the customers module imports billing, billing imports customers and both import a 4,000-line `utils`. Any small change breaks something far away, and new developers take months to feel confident. Andrea wants boundaries that make each business change touch a single place.

## The concept

**Cohesion and coupling.** A module is **cohesive** when what it contains changes for the same reasons; it is **loosely coupled** when it can change without forcing others to change. The goal is high cohesion inside each module and low coupling between modules. The classic symptom of the opposite is **shotgun surgery**: one business change forces edits in many places.

**Organizing by business capability.** Grouping by technical type (all controllers together) scatters each feature. Grouping by capability (billing, tax, customers) concentrates what changes together. Each module exposes a small public interface and hides the rest.

**Connascence.** It is a more precise vocabulary for coupling: two elements are connascent if changing one forces a change in the other. There are weak and strong forms:

| Type | Example | Strength |
|---|---|---|
| Of name | Calling `calculateTax()` | Weak |
| Of type | Passing a `Money` instead of a `number` | Weak |
| Of meaning | Using `3` for "voided invoice" in several places | Medium |
| Of position | Arguments that must come in a specific order | Medium |
| Of algorithm | Two services computing tax with the same copied formula | Strong |
| Of execution or timing | Calls that must happen in an order or at a moment | Strong |

The practical rule: turn strong forms into weak ones (an enum instead of a magic number, an object instead of many arguments) and, the stronger a connascence, the closer the elements involved should be, ideally in the same module.

**The dependency rule and stability.** Dependencies should point towards what is more stable. A module's **instability** is measured as `I = Ce / (Ca + Ce)`, where `Ce` is its outgoing dependencies and `Ca` its incoming ones. A module many depend on and that depends on nobody (`I` close to 0) must be stable and abstract; one that depends on many (`I` close to 1) can change freely. Dependency **cycles** are especially harmful: they force you to understand, test and deploy every module in the cycle together.

**Enforcing boundaries.** Boundaries that exist only in a diagram erode. Tools like dependency-cruiser, eslint-plugin-boundaries, Nx module rules or ArchUnit fail the build when someone imports what they should not.

## Worked example

Andrea maps the VAT change and discovers the tax calculation appears in three copied forms: connascence of algorithm scattered across the code. A `tax` module is created with a single public function that takes an item and a date and returns the applicable tax. Billing, reports and PDF call that function; the formula lives in one place.

Next comes measuring dependencies. The `tax` module has 5 incoming and 0 outgoing dependencies: `I = 0 / (5 + 0) = 0`, very stable, as a central business rule should be. `billing` has 6 outgoing and 2 incoming: `I = 6 / 8 = 0.75`, a module that orchestrates and may change. The problem is the cycle between `billing` and `customers`: billing reads customer data, and customers queries the outstanding balance in billing.

To break it, `customers` defines an `OutstandingBalanceProvider` interface that `billing` implements: customers depends on an abstraction of its own, not on the billing module. The giant `utils` is split among the modules that actually use each function.

Finally, dependency-cruiser goes into CI with two rules: no cycles between modules and nobody imports another module's internal files, only its `index.ts`. The next tax change touches two files in the `tax` module and their tests.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Organizing only by technical layers | Every feature spread across the codebase | Modules by business capability |
| Copied business logic | Connascence of algorithm and errors on change | One implementation in its module |
| Cycles between modules | Impossible to change or test one alone | Invert the dependency or use events |
| One shared `utils` for everything | Everything depends on everything | Split utilities per module |
| Boundaries without tooling | Gradual erosion | Dependency rules in CI |

## Professional judgment

Measure the quality of a modularization by real changes: take the last ten business requests and count how many modules each one touched. If the answer is usually "many", the boundaries do not follow the business.

Use connascence to talk precisely. "It is coupled" says nothing; "there is connascence of algorithm between these three services" tells you what to change and in which direction.

Protect boundaries with automation from day one. A CI rule costs minutes; rebuilding an eroded architecture costs months.

## Checklist

- [ ] Modules are organized by business capability.
- [ ] Each module exposes a small public interface.
- [ ] Strong connascence stays inside one module.
- [ ] There are no dependency cycles between modules.
- [ ] A CI tool enforces the dependency rules.

:::callout[Key idea]{type="key"}
Group what changes together and separate what changes for different reasons: modules by business capability, strong connascence only inside a module, dependencies towards stability, no cycles, and automatic CI rules so boundaries do not erode.
:::
