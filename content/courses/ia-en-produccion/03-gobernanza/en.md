---
title: AI governance and regulation
slug: ai-governance-and-regulation
objective: Classify a use case by the AI Act risk levels and plan its controls with the NIST risk framework.
minutes: 50
---

## Why AI needs governance

An AI system can discriminate, fail at scale or make decisions nobody can explain. **Governing** AI means deciding which use cases are accepted, with which controls, who is accountable and how compliance is demonstrated.

## The EU Artificial Intelligence Act (AI Act)

It is the first comprehensive AI law. It entered into force on 1 August 2024 and applies to anyone placing on the market or using AI systems in the European Union, even if the company is based elsewhere. It classifies by **risk**:

| Level | Examples | Consequence |
|---|---|---|
| **Unacceptable (prohibited)** | Social scoring, manipulation exploiting vulnerabilities, emotion recognition at work or in education, untargeted scraping of facial images | Prohibited since 2 February 2025 |
| **High risk** | Recruitment and worker evaluation, access to education, credit scoring, essential services, safety components of products | Risk management, data quality, technical documentation, logging, human oversight, accuracy and cybersecurity, conformity assessment |
| **Transparency** | Chatbots, generated or manipulated content (*deepfakes*) | Disclose that people are interacting with an AI and label generated content |
| **Minimal** | Spam filters, entertainment recommendations | No specific obligations |

General-purpose AI models have their own obligations since 2 August 2025. The **Digital Omnibus**, in force since July 2026, postponed the high-risk obligations: to **2 December 2027** for Annex III cases (employment, education, credit…) and to **2 August 2028** for AI embedded in regulated products. Fines for prohibited practices reach 35 million euros or 7% of worldwide turnover. Always check the current official text.

## A practical framework: NIST AI RMF

The NIST (US) AI Risk Management Framework, voluntary and widely used, organizes the work into four functions:

1. **Govern:** policies, owners and risk culture.
2. **Map:** context, affected users and the risks of each use case.
3. **Measure:** evaluate accuracy, bias, robustness and security with metrics.
4. **Manage:** prioritize, mitigate, monitor and respond to incidents.

The **ISO/IEC 42001** standard defines a certifiable AI management system, useful to demonstrate compliance to customers and auditors. And the **GDPR** still applies to personal data and to automated decisions with significant effects.

:::callout[A postponement is not an exemption]{type="warning"}
An obligation applying in 2027 does not mean starting in 2027. Documentation, quality data and human oversight are designed from the start; adding them at the end is expensive and often impossible.
:::
