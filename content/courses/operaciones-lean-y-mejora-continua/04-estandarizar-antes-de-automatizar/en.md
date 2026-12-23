---
title: 'Standardize before automating: standard work, SOPs, and continuous improvement'
slug: standardize-before-automating
objective: Transform an overloaded operation using WIP limits, living SOPs, and targeted automation applied strictly to the verified bottleneck.
minutes: 50
---

## The real-world situation

Joaquín runs operations at Reparalia Servicios, a maintenance company for residential buildings. Repair requests arrive through four channels: email, phone, a shared spreadsheet and messaging. 25 % arrive with incomplete data (no address, no photo, no contact), and the average time to assign a technician is four days. A vendor offers an RPA bot that would "read every channel and assign technicians automatically" for €60,000 a year. Leadership wants to sign it this week.

## The concept

**Automating a broken process makes it worse.** A rule attributed to Bill Gates, consistent with decades of the Toyota Production System, sums up the risk: automation applied to an efficient operation magnifies the efficiency; applied to an inefficient one, it magnifies the waste. Without stability or a standard, a bot processes exceptions, incomplete data and poorly designed handoffs much faster. It floods the real bottleneck with rework and needs patches every time something changes upstream. Taiichi Ohno put it bluntly: **where there is no standard, there can be no kaizen** (continuous improvement).

**The four-step sequence.** Before writing code or hiring RPA:

1. **Stabilize the flow.** Make queues visible, throttle intake with WIP limits and measure the real lead time.
2. **Remove waste and simplify.** Eliminate channels, redundant sign-offs and duplicate data revealed by the VSM and Pareto.
3. **Standardize.** Agree **standard work** with the frontline team: today's best known method, with the sequence, Poka-Yoke controls, target time against takt and escalation rules. Document it in one-page visual **SOPs** (standard operating procedures) and improve it with PDCA cycles (plan, do, check, act). A useful SOP is used at the gemba; it is not an 80-page manual forgotten on the intranet.
4. **Automate selectively.** Only when exceptions fall and the constraint is proven with data is that repetitive step automated, with supervision and a stop on anomalies.

**Is it ready to automate?**

| Signal | Standardize first | Ready to automate |
|---|---|---|
| Flow stability | Erratic lead time, unlimited WIP | Controlled WIP, predictable lead time |
| Inputs | Several informal channels, over 10 % exceptions | Single validated channel, under 5 % |
| Bottleneck | Based on opinions | Confirmed with queue data |
| Decision rules | Each shift solves it differently | Current SOP validated by everyone |

**Jidoka.** At Toyota, *jidoka* ("automation with a human touch") forbids blind automation. Every automated flow, from an industrial cell to an RPA bot, must detect anomalies: if a data point falls out of spec, it stops by itself and escalates to a person, who tackles the cause before hundreds of errors spread.

**Living SOPs.** A standard is not something imposed from an office. The people who do the work write and review it. When someone finds a better method, it is tested, measured and, if it works, becomes the new standard. That way the standard is the foundation of kaizen rather than a brake on it.

## Worked example

Joaquín asks for four weeks before signing.

1. **Stabilize.** A board shows the open requests, with a WIP limit per technician. The real lead time is 4.1 days, with 140 requests open.
2. **Simplify.** Pareto shows that 80 % of exceptions come from email and the shared spreadsheet. The spreadsheet is retired and email is replaced by a single form with mandatory address, photo and contact (Poka-Yoke).
3. **Standardize.** Together with the coordinators, Joaquín writes a one-page SOP to classify urgency into three levels and assign by area. Deviations are reviewed every Friday.
4. **Measure.** In four weeks, exceptions fall from 25 % to 4 % and the time to assign drops to 1.5 days.
5. **Automate what is verified.** The remaining repetitive step is assigning by area, now with clear rules. It is automated with a rule in the existing tool, plus an alert that escalates to a person if data is missing. The cost is a fraction of the proposed bot.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Automating over messy channels | The bot processes garbage faster | Unify intake first |
| SOPs imposed from an office | Nobody follows them | Write them with the people doing the work |
| 80-page manuals | Not used at the gemba | One-page visual guides |
| A frozen standard | Blocks improvement | Review it with PDCA |
| Automating without anomaly detection | Errors spread at scale | Apply jidoka: stop and escalate |
| Automating outside the constraint | The system does not improve | Confirm the bottleneck with data |

## Professional judgment

Managers with judgment do not buy technology to cover an unstable process. They first stabilize, simplify and standardize with the team, and measure. Then they automate only the repetitive step that is the verified constraint, with anomaly detection. They treat the standard as the foundation of continuous improvement and update it whenever a better method appears.

## Checklist

- [ ] The flow is visible and has WIP limits.
- [ ] The real lead time is measured.
- [ ] Intake is unified and validated.
- [ ] Exceptions are below 5 %.
- [ ] A one-page SOP is agreed with the team.
- [ ] The standard is reviewed with PDCA.
- [ ] The constraint is confirmed with data.
- [ ] Automation stops and escalates anomalies.

:::callout[Key idea]{type="key"}
Stabilize, simplify and standardize before automating. Without a standard there is no improvement, and automation without jidoka multiplies errors.
:::
