---
title: AI governance and regulation
slug: ai-governance-and-regulation
objective: Classify a use case by the AI Act risk levels and plan its controls with the NIST risk framework.
minutes: 55
---

## The real-world situation

You work at an HR software company with customers in Spain, France, and Germany. The product will add two AI features: one that **scores and ranks résumés** to shortlist candidates, and a **chat** that answers candidates' questions about the process. The CEO asks what the law requires, who is responsible for what, and what must happen before launch. A salesperson has already promised a customer "enthusiasm analysis in video interviews".

## The concept

**Governing AI** means deciding which use cases are accepted, with which controls and owners, and how compliance is demonstrated. The reference legal framework in Europe is the **EU AI Act**, which applies to anyone who markets or uses AI in the European Union, even if the company is based elsewhere. It classifies systems by risk:

| Level | Examples | Since when |
|---|---|---|
| **Prohibited** | Social scoring, manipulation that exploits vulnerabilities, emotion recognition at work and in education | 2 February 2025 |
| **High risk (Annex III)** | Recruiting and evaluating workers, access to education, creditworthiness, essential services | 2 December 2027 |
| **High risk (Annex I)** | AI as a safety component of regulated products | 2 August 2028 |
| **Transparency (Article 50)** | Disclosing that people are talking to an AI, marking generated content, and labeling deepfakes | 2 August 2026 |
| **Minimal** | Spam filters, entertainment recommendations | No specific obligations |

The high-risk dates come from **Regulation (EU) 2026/1744** (the Digital Omnibus), in force since 27 July 2026, which postponed those obligations. Generative systems already on the market before August 2026 had until 2 December 2026 to mark their content. General-purpose models have had their own obligations since August 2025.

**Roles.** The **provider** develops the system and places it on the market. It handles risk management, data governance, technical documentation, automatic logging, instructions for use, the design of human oversight, the conformity assessment, registration in the EU database, and post-market monitoring. The **deployer** uses the system and must follow the instructions, assign competent human oversight, keep the logs, and inform affected workers.

**The Article 6(3) exception.** An Annex III system may not be high risk if it only performs a narrow preparatory or procedural task. The exception **never applies if the system profiles people**, as a system that scores candidates does.

Fines for prohibited practices reach 35 million euros or 7% of worldwide turnover. The **GDPR** still applies: legal basis, impact assessment, and rights regarding automated decisions.

To organize the work, the **NIST AI RMF** proposes four functions: **Govern** (policies, owners, culture), **Map** (context and affected people), **Measure** (accuracy, bias, robustness), and **Manage** (mitigate, monitor, respond to incidents). Its generative AI profile (NIST AI 600-1) adds risks specific to LLMs. The **ISO/IEC 42001** standard defines a certifiable AI management system.

## Worked example

**Step 1. Inventory and classification.** The résumé ranking is **high risk** (Annex III, employment) and, because it profiles candidates, the exception does not apply. The candidate chat is subject to **transparency**: it must disclose that it is an AI. "Enthusiasm analysis" infers emotions in a workplace context: it is a **prohibited practice** and is rejected.

**Step 2. Assign roles.** Your company is the **provider**. Each customer that hires with the system is a **deployer**. The contract and the instructions for use make clear who does what.

**Step 3. Measure bias.** In testing, the system shortlists 18% of women and 30% of men with equivalent profiles. The selection ratio is 18 ÷ 30 = **0.6**, well below the usual 0.8 reference (the four-fifths rule). The launch is stopped, features acting as proxies for gender, such as gaps in work history, are found, and the fix is made and documented.

**Step 4. Real human oversight.** No rejection is automatic: a trained recruiter reviews each one, can override the score, and sees what it is based on. Everything is logged.

**Step 5. A dated plan.** Even though the obligation applies in December 2027, the technical documentation, the quality management system, and the monitoring plan start now, with ISO/IEC 42001 as the structure.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| "It only helps the human, so it is minimal risk" | The use case is in Annex III and profiles people | Classify by purpose, not by intention |
| Claiming the Article 6(3) exception with profiling | The system scores or ranks people | The exception does not apply: it is high risk |
| "Renamed" emotion recognition | Moods are inferred from voice or face | Remove it: the name does not change the ban |
| Token human oversight | Nobody reviews or overrides, or approvals happen in bulk | Real review, training, and the power to override |
| Waiting for the deadline | Documentation rebuilt at the last minute | Start the management system from the design |
| Measuring only global accuracy | A group is harmed and nobody notices | Fairness metrics per group |

## Professional judgment

- **Purpose decides.** Risk depends on what the system is used for, not on the technology or on what the sales team calls it.
- **Governance by design.** Quality data, logging, and human oversight are architecture requirements, not paperwork added at the end.
- **A postponement is not an exemption.** It buys time to do it right, not time to skip it.
- **Beyond the law.** Anti-discrimination law, the GDPR, and customer trust all demand the same thing: fair, explainable, supervised systems.

## Checklist

- [ ] I have an inventory of AI systems with their purpose and risk level.
- [ ] I know whether I act as provider or deployer for each one.
- [ ] No feature falls into a prohibited practice, under any name.
- [ ] I measure fairness metrics per group before and after launch.
- [ ] Human oversight is real: review, training, the power to override, and logs.
- [ ] The compliance plan has owners and starts before the deadline.

:::callout[Key idea]{type="key"}
Classify each system by its purpose: prohibited practices are never built, high-risk systems are designed with quality data, documentation, logging, and real human oversight, and compliance starts on day one, not on the deadline.
:::
