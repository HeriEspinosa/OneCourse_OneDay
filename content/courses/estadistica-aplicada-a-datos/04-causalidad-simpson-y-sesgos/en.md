---
title: Causality, Simpson's paradox and bias
slug: causality-simpsons-paradox-and-bias
objective: Diagnose Simpson's paradox, confounding variables and selection bias when auditing business reports before making decisions.
minutes: 45
---

## Correlation is not causation: confounding variables

In observational data, two metrics often move together without one causing the other. The usual culprit is a **confounding variable** (`Z`): an upstream factor that drives both exposure (`X`) and outcome (`Y`).

A classic SaaS example: accounts that open support tickets churn *less* than accounts that never contact support. Should you ship bugs to boost retention? No—**active product usage (`Z`)** drives both heavier engagement (which triggers occasional tickets) and higher renewal. Isolating a true causal effect requires randomization (controlled experiments) or adjusting for pre-treatment confounders.

## Simpson's paradox in aggregated data

**Simpson's paradox** occurs when a trend present inside **every subgroup** reverses completely once groups are pooled. It happens when a confounder skews the mix of subgroups that have different baseline rates.

Compare two sales playbooks evaluated on 1,200 leads each:

| Segment | New Playbook (B) | Legacy Script (A) | Segment winner |
|---|---|---|---|
| **SMB** (higher baseline close) | 80 / 200 = **40%** | 360 / 1,000 = **36%** | Playbook B (+4 pp) |
| **Enterprise** (lower baseline close) | 160 / 1,000 = **16%** | 24 / 200 = **12%** | Playbook B (+4 pp) |
| **Pooled total** | 240 / 1,200 = **20%** | 384 / 1,200 = **32%** | **Script A (+12 pp)** |

Playbook B beats Script A in **both** segments, yet looks 12 percentage points worse overall because it handled 83% Enterprise accounts (longer cycles, lower baseline conversion) while Script A handled 83% SMB leads. Without stratifying on the pre-treatment confounder (segment), leadership would kill the stronger playbook.

## Survivorship bias and other selection biases

Many analyses fail before a single formula runs because the dataset is **already filtered**:

| Bias | What is missing or distorted | Real data example |
|---|---|---|
| **Survivorship** | Churned or failed units drop out of the sample | Surveying only customers still active at month 6 and overstating onboarding satisfaction |
| **Self-selection** | More motivated users opt into the treatment | Comparing retention of optional workshop attendees against non-attendees |
| **Right-censoring** | Recent cohorts have not had enough time to convert | Computing 90-day LTV while mixing in users acquired 15 days ago without censoring |

Just as Abraham Wald discovered when analyzing bullet holes on bombers that made it back to base, the decisive signal often lives in the rows that **never entered your table**.

## Antipatterns when auditing business reports

- **✗ Acting on a single pooled KPI** even when `p < 0.0001`; a larger sample only makes a biased estimate more precise—it never removes bias.
- **✓ Audit who is missing from the SQL query first** (survivorship and censoring) and inspect the mix across pre-treatment variables.
- **✗ Slicing by "every available column" without causal reasoning.**
- **✓ Separate pre-treatment confounders** (adjust for them) from post-treatment outcomes (adjusting for them introduces bias).

:::callout[Causal rule: draw the arrows before slicing]{type="warning"}
Arithmetic alone cannot resolve Simpson's paradox—the causal graph decides. Stratifying on a pre-treatment **confounder** removes bias; stratifying on a **mediator** or **collider** (variables affected after treatment) manufactures bias where none existed.
:::
