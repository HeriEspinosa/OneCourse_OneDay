---
title: 'Standardize before automating: standard work, SOPs, and continuous improvement'
slug: standardize-before-automating
objective: Transform an overloaded operation using WIP limits, living SOPs, and targeted automation applied strictly to the verified bottleneck.
minutes: 50
---

## Why automating a broken process makes operations worse

When backlogs and rework climb, leadership's knee-jerk reflex is often buying RPA bots, AI triage pipelines, or custom connectors to "speed everything up." The operational rule attributed to Bill Gates—and proven across decades of the Toyota Production System—states the trap plainly: **automation applied to an efficient operation magnifies efficiency; automation applied to an inefficient operation magnifies waste and defects**.

Without prior flow stability and a clear standard, a bot processes malformed inputs, missing fields, and redundant handoffs ten times faster—flooding the true bottleneck with rework while burning budget on brittle regex patches every time an upstream spreadsheet shifts. Taiichi Ohno put it concisely: **where there is no standard, there can be no Kaizen (continuous improvement)**.

## The four-stage sequence before writing code or signing RPA contracts

1. **Stabilize flow first:** make queues visible, stop uncontrolled intake dumping with Kanban WIP limits, and track real end-to-end lead time.
2. **Eliminate waste and simplify:** retire chaotic intake channels, duplicate fields, and non-value-added sign-offs exposed by VSM and Pareto analysis.
3. **Standardize with Standard Work and living SOPs:** co-author the single best current method with frontline staff—exact sequence, Poka-Yoke checks, cycle time against takt time, and escalation thresholds—captured as concise one-page visual aids refined through **PDCA** (*Plan-Do-Check-Act*) cycles. A useful SOP lives at the *gemba*, never as an unread 80-page policy PDF buried on an intranet.
4. **Automate strictly the verified bottleneck:** once exception rates drop and data proves the primary constraint, automate that repetitive bottleneck step with built-in anomaly stops.

| Operational signal | Standardize and simplify first | Ready for controlled automation |
|---|---|---|
| **Flow stability** | Erratic lead time and uncapped WIP | Capped WIP and predictable lead time |
| **Input variance** | Multiple ad-hoc channels with missing fields (> 10% exceptions) | Single validated intake with Poka-Yoke (< 5% exceptions) |
| **Bottleneck proof** | Based on opinions or local complaints | Verified via VSM timestamps and persistent queue data |
| **Decision rules** | Every shift resolves the same case differently | Current living SOP validated across all shifts |

Contrast common automation antipatterns with Lean operating discipline:

- ✗ **Automating across four messy intake channels:** pointing an RPA bot at emails, chats, and spreadsheets where 25% of orders lack required fields.
- ✓ **Sealing intake and standardizing first:** enforcing one validated intake form, cutting defect rates under 5%, then automating repetitive lookup work inside the verified bottleneck.
- ✗ **Writing rigid SOPs from a headquarters desk:** publishing top-down manuals without shift validation and penalizing frontline feedback.
- ✓ **Living SOPs as the baseline for Kaizen:** reviewing exceptions weekly with operators so the standard evolves whenever a better method is proven.

:::callout[Jidoka: automation with a human touch]{type="key"}
In the Toyota Production System, *Jidoka* forbids blind "set-and-forget" automation. Every automated workflow—from an assembly cell to an API or RPA bot—must detect anomalies automatically, halt the defective record instead of silently pushing it downstream, and alert an operator to resolve the root cause before errors scale.
:::
