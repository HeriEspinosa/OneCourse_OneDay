---
title: Rapid validation experiments before writing code
slug: rapid-validation-experiments
objective: Choose and design rapid validation experiments with pre-set success thresholds to test critical assumptions before writing code.
minutes: 50
---

## Maximum signal with minimal code

A discovery experiment is not built to ship scalable software; its job is to **reduce uncertainty on a leap-of-faith assumption in days** instead of discovering the flaw after months of engineering. The selection rule is simple: pick the cheapest test capable of capturing **real behavior** (clicks, time invested, real data uploaded, commercial commitment, or actual usage) rather than hypothetical opinions ("would you use this if we built it?").

## Rapid experiment catalog and when to use each

Each method targets different risk categories and stages of solution maturity:

| Experiment | How it works | Best for validating | When to avoid it |
|---|---|---|---|
| **Past-behavior interview** | Walk through recent episodes and current workarounds | Problem existence and context (early desirability) | Predicting willingness to pay via hypothetical prompts |
| **Fake Door (Painted Door)** | Button, menu item, or landing page announcing an unbuilt capability; clicking explains honestly and offers early access or an interview | Real intent on existing traffic (**desirability**) | High-stakes flows (checkout, compliance alerts) or uncapped exposure |
| **Concierge** | The team delivers the outcome **manually and transparently** for a handful of real customers using spreadsheets, email, or calls | **Desirability**, outcome value, and hidden business rules | When real-time interactive UX is the core of the value |
| **Wizard of Oz** | Realistic front-end interface powered manually by humans behind the scenes | **Desirability and usability** of interactive flows before building backends or AI | When humans cannot meet credible response times or privacy terms forbid manual review |
| **Interactive prototype** | Low- or mid-fidelity clickable flows tested with realistic user tasks | **Usability** and conceptual clarity | As a substitute for demand or pricing validation |
| **Technical spike (PoC)** | Time-boxed throwaway code (1–2 days) measuring APIs, latency, or model accuracy | **Feasibility** and unit economics (**viability**) | When problem existence and desirability still lack any evidence |

## Minimum experiment protocol to prevent self-deception

Running a test without pre-committed rules invites post-hoc rationalization of weak numbers. Before launching any experiment, the product trio writes down five items:

1. **Exact falsifiable assumption** pulled from the risk-versus-evidence matrix.
2. **Behavioral metric** that records action rather than sentiment (such as accounts uploading real files or acting on an output).
3. **Pre-set decision threshold:** the exact bar that supports moving forward versus pivoting or killing the idea (for example, "at least 4 of 6 pilot customers fix a real error during the Concierge run").
4. **Fixed timebox and sample target:** clear stop criteria so the test neither drags on nor ends prematurely.
5. **Trust and ethical guardrail:** explicit customer consent for handling real data and honest messaging.

- ✗ **Moving the goalposts:** redefining success after weak results ("only 2% clicked, yet they looked enthusiastic").
- ✗ **Shipping off intent surveys:** turning a "4.3/5 interest rating" into eight weeks of engineering without observed behavior.
- ✓ **Staged validation:** start within 48 hours using a Concierge or scoped Fake Door; invest in interactive prototypes and technical spikes only after the highest-risk assumption clears its pre-set threshold.

:::callout[Customer trust in Fake Doors and Wizard of Oz]{type="warning"}
A careless Fake Door damages trust and floods support. Cap exposure to a small traffic slice, never block a mandatory workflow or charge for an unbuilt feature, state honestly that the capability is under evaluation, and turn the test off as soon as your sample target is reached.
:::
