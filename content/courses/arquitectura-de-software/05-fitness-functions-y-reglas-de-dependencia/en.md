---
title: Quality attributes and fitness functions
slug: fitness-functions-and-dependency-rules
objective: Define quality attribute scenarios and automate them as CI fitness functions that guard dependency rules, cycles and budgets.
minutes: 50
---

## The real-world situation

Daniel leads architecture at a booking platform. Two years ago the team drew a flawless layer diagram and posted it on the wiki. Today the code tells another story: the domain imports the PostgreSQL repository, two application modules import each other and a `common` module that fourteen modules depend on depends in turn on nine others. Nobody decided it: it happened little by little, PR by PR.

At the same time, search latency has gone from 180 to 650 ms in a year without anyone noticing until a customer said so, and the web *bundle* has grown 70%. Daniel wants the important characteristics of the architecture to be checked automatically, just as tests check behavior.

## The concept

**Quality attributes.** Beyond what it does, a system must meet characteristics such as performance, availability, modifiability, security or deployability. Improving one usually costs another: more availability costs money, more flexibility costs simplicity. Architecture is about choosing what to prioritize.

**Measurable scenarios.** "The system must be fast" cannot be checked. A **quality attribute scenario** can: it describes a stimulus, the environment, the expected response and a measure.

| Attribute | Scenario | Measure |
|---|---|---|
| Performance | At 500 searches per second at peak | p95 below 300 ms |
| Modifiability | A change to pricing rules | Affects only the `pricing` module |
| Availability | An availability zone fails | Service keeps responding within 1 minute |
| Security | A dependency is added | No known critical vulnerabilities |

**Fitness functions.** A *fitness function* is an automatic check that verifies the system keeps an architectural characteristic. They can be:

- **Atomic**, about a single characteristic, such as "the domain does not import infrastructure", or **holistic**, combining several, such as a load test with latency and error budgets.
- **Triggered** on every change, in CI, or **continuous**, run against production, such as SLO monitoring.

Common examples: layer and cycle rules with dependency-cruiser or ArchUnit, *bundle* size budgets, latency thresholds in load tests, API contract compatibility and the absence of critical vulnerabilities.

**Structure metrics.** Instability `I = Ce / (Ca + Ce)` helps spot dangerous modules: a module many depend on (high Ca) that also depends on many (high Ce) transmits changes in every direction. Cycles, detected as strongly connected components of the import graph, indicate modules that are in practice a single one.

**Start with what hurts.** You do not need to automate everything. Pick the two or three attributes that matter most to the business and the regressions that have already hurt, and guard those first.

## Worked example

Daniel defines four scenarios with the product team: search with p95 below 300 ms at 500 requests per second; the domain with no infrastructure dependencies; no cycles between modules; and the initial web *bundle* under 250 KB compressed.

For structure, Daniel writes a *fitness function* that takes the module graph with each module's layer and imports. It checks that no module imports a layer more external than its own, detects imports of nonexistent modules, and computes cycles and the instability of each module. On the first run over the 38 modules, it finds three layer violations, two cycles and the `common` module, with 14 incoming and 9 outgoing dependencies: an instability of 0.39, too coupled in both directions.

The team cannot fix everything at once, so it records the current violations as a baseline and makes CI fail only on new violations, while fixing the existing ones over four sprints. `common` is split into three smaller modules that depend only on the domain.

For performance, a ten-minute load test is added to the nightly *pipeline* that fails if search p95 exceeds 300 ms, plus a *bundle* budget on every PR. The first night it catches a query without an index that explained half of the latency increase.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Quality attributes without a measure | Opinion-driven debates | Scenarios with stimulus, response and measure |
| Diagrams as the only guarantee | Silent erosion of the architecture | Fitness functions in CI |
| Demanding zero violations on day one | The check gets disabled | Baseline and blocking only new issues |
| Measuring only in production | Regressions reach customers | Checks triggered on every change |
| Automating everything at once | Lots of noise and little value | Start with the attributes that matter most |

## Professional judgment

Architecture that is not checked degrades. If a characteristic matters to the business, it deserves an automatic test that warns when it is lost, just as a critical feature deserves tests.

Translate each concern into a measurable scenario before discussing solutions. A well-written scenario settles half the debate, because it forces you to say what "fast", "flexible" or "secure" means in this system.

Introduce *fitness functions* pragmatically: a baseline for existing debt, blocking of new regressions and periodic review of thresholds as needs change.

## Checklist

- [ ] Priority quality attributes have measurable scenarios.
- [ ] Layer rules and the absence of cycles are checked in CI.
- [ ] Performance and size budgets exist with explicit thresholds.
- [ ] Existing debt has a baseline and only new violations block.
- [ ] Instability metrics are reviewed to spot dangerous modules.

:::callout[Key idea]{type="key"}
Turn each important quality attribute into a measurable scenario and guard it with an automatic fitness function: layer rules, no cycles, latency and size budgets, with a baseline for existing debt and blocking of anything new.
:::
