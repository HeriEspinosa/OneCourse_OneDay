---
title: Critical assumption mapping and the five risk categories
slug: assumption-mapping
objective: Prioritize falsifiable product assumptions across all five risk categories based on business impact and available evidence.
minutes: 45
---

## Why test assumptions instead of whole ideas

Validating a full feature forces a team to design every screen, handle edge cases, and write production code for weeks before learning whether the underlying value is real. When a product trio breaks candidate solutions from its Opportunity Solution Tree into the **underlying assumptions** that must hold true for each idea to succeed, it can falsify or refine in days what would otherwise consume a full quarter.

To avoid generic checklists that miss operational failure points, start with a **lightweight story map**: lay out the sequential steps the user and system must take from trigger to value delivered. Examining each concrete step—"the user imports a ledger," "the system flags anomalies," "the manager approves and syncs"—surfaces specific assumptions tied to real moments in the workflow.

## The five assumption categories

Marty Cagan established four core product risks: value, usability, feasibility, and business viability. Teresa Torres extends that model for continuous discovery by adding a fifth dimension that modern data-driven and AI-enabled products cannot ignore: **ethical assumptions**.

| Category | Core question | Concrete example |
|---|---|---|
| **Desirability** | Do users want this, and does it beat their current workaround? | Finance leads prefer pre-close alerts over manually auditing spreadsheets |
| **Usability** | Can users understand it and finish the task without external help? | Operators correctly interpret alert severity levels without reading docs |
| **Feasibility** | Can we build and operate it within our architecture, latency, and data quality? | The customer's ERP API returns ledger entries under 3 seconds at p95 |
| **Viability** | Does it work for unit economics, pricing, support, and legal compliance? | Monthly inference costs remain below 8% of average revenue per account |
| **Ethical** | Does it avoid unfair bias, improper data exposure, user harm, or perverse incentives? | The triage model does not indirectly penalize applicants by postal code |

## Writing falsifiable assumptions and prioritizing risk

A vague assumption produces an inconclusive test. Always phrase each assumption as a **positive, specific, observable statement** describing what must be true for the solution to work:

- ✗ **Vague and unfalsifiable:** "Customers will love the reconciliation assistant."
- ✗ **Awkward negative:** "Bank syncing will not break on regional banks."
- ✓ **Falsifiable and measurable:** "At least 6 out of 10 admins connect their primary bank account within five days, and the sync imports the last 90 days of transactions without manual cleanup."

Next, the trio plots assumptions across the candidates onto an **importance-versus-evidence matrix** (popularized by David Bland and Teresa Torres). The vertical axis measures how severe the failure is if the assumption proves false; the horizontal axis measures how much **empirical behavioral evidence** already exists—not how confident stakeholders feel.

- **High risk + weak or no evidence (leap of faith):** test **first**, before writing production code.
- **High risk + strong evidence:** document and monitor rather than re-testing what is already proven.
- **Low risk + weak evidence:** defer or observe after release.

:::callout[Watch out for testing what feels easy]{type="warning"}
Confirmation bias nudges teams to test low-stakes button usability or run flattering polls while leaving the riskiest desirability, viability, or ethical assumption untouched. Unanimous executive conviction without behavioral data counts as weak evidence, never strong evidence.
:::
