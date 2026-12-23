---
title: 'Root cause analysis: 5 Whys, Ishikawa, Pareto, and Poka-Yoke'
slug: root-cause-analysis
objective: Diagnose root causes using evidence-based 5 Whys, Ishikawa diagrams, and 80/20 Pareto analysis, then design Poka-Yoke error-proofing.
minutes: 50
---

## The real-world situation

Inma leads quality on the packaging line at Laboratorios Ébano, which packages generic medicines. Last month there were 180 incidents: labels with the wrong batch, missing leaflets, damaged blister packs. Every incident was closed with the same phrase: "human error, shift retrained." Incidents are not falling, one of them ended in a product recall, and the internal audit arrives in six weeks. Inma has to show that this time the problem is truly solved.

## The concept

Chronic failures come back when the team treats symptoms or blames a person. In Lean, **human error is the symptom of a vulnerable process**, not a valid root cause. A sound root cause analysis (RCA) follows four steps: prioritize with data, explore hypotheses, prove the cause with evidence, and redesign the process so the error cannot recur.

**1. Prioritize with Pareto.** Joseph Juran popularized the "vital few" principle in quality management: a few defect categories usually explain most incidents or cost. 80/20 is a guide, not an exact law. Rank failure modes by **weighted impact** (frequency × severity or cost), not by count alone, and tackle the top two or three first.

**2. Explore with Ishikawa.** The fishbone diagram prevents tunnel vision by sorting hypotheses into six branches, the **6Ms**:

- **Manpower:** training, workload and shifts.
- **Machine/systems:** equipment, software and printers.
- **Method:** procedures, sequence and changeovers.
- **Material:** inputs, packaging and labels.
- **Measurement:** inspections, scales and scanners.
- **Mother nature (environment):** lighting, noise and layout.

The diagram proves nothing by itself. It generates hypotheses that must be checked against data at the **gemba**, the place where the work happens.

**3. Prove with the 5 Whys.** The technique, associated with Sakichi Toyoda and Taiichi Ohno, follows the chain from the symptom to the system failure. It does not require exactly five questions: it may be three or seven. Complex systems open **parallel branches**. Its core discipline is that every "because" rests on **verified evidence**: records, physical samples or direct observation, never desk assumptions.

**The "therefore" test.** When finished, read the chain from bottom to top, replacing "because" with "therefore." If any statement sounds weak or skips a step, evidence is missing or a concurrent cause was left out.

**4. Fix with Poka-Yoke.** Shigeo Shingo formalized **error-proofing** mechanisms at Toyota: devices that make the error impossible or detect it instantly, before it moves on. Not every countermeasure holds up equally under operational pressure:

| Level | Type | Example | Reliability at peak load |
|---|---|---|---|
| 1. Prevention | Makes the error physically or logically impossible | The system will not print the label if the batch does not match the order | Very high |
| 2. Detection with stop | Stops the line at the first deviation | A scale that stops the line if the leaflet is missing | High |
| 3. Visual control or checklist | Guides the correct step | A shadow board or checklist | Medium |
| 4. Reminder | Asks people to "pay more attention" | A poster or warning email | Low, decays within weeks |

## Worked example

Inma applies the four steps.

1. **Pareto.** Of the 180 incidents, 72 are labels with the wrong batch and 45 are missing leaflets: two categories account for 65 % of the total and all of the recall risk. The rest split into damaged blisters (27), wrong counts (18) and others (18).
2. **Ishikawa.** For the wrong batch, the team proposes hypotheses across the 6Ms: shift fatigue (manpower), print templates (machine), changeover (method), label rolls (material), visual inspection (measurement) and lighting (environment).
3. **5 Whys with evidence.**
   - Why is the wrong batch printed? Because the printer uses the previous batch's data. The evidence: in 61 of 72 cases, the label shows the previous batch.
   - Why does it keep the previous batch? Because the template is loaded by hand after a changeover. The printer log confirms it.
   - Why by hand? Because it is picked from a shared folder with nearly identical names. The team observed this at the gemba.
   - Why does nobody catch it? Because the only control is a visual inspection at the end of the shift, as the current procedure states.
4. **The "therefore" test.** Folder with nearly identical names, therefore the wrong template is loaded, therefore the previous batch is printed. The chain holds.
5. **Poka-Yoke.** The printer takes the batch from the system when the production order is scanned. The line will not start if the label batch does not match the order batch (level 1). For the leaflet, a scale stops the line when it is missing (level 2).

Eight weeks later, batch incidents fall from 72 to 3 a month and leaflet incidents from 45 to 6. The audit finds the cause documented with evidence, not one more retraining session.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Closing with "human error" | The process stays just as vulnerable | Find the condition that allowed the error |
| Attacking each failure in isolation | Capacity gets scattered | Prioritize with weighted Pareto |
| Treating Ishikawa as a conclusion | They are only hypotheses | Check at the gemba |
| Whys based on assumptions | The chain may be false | Require evidence at each step |
| Forcing a single causal line | Concurrent causes are lost | Open parallel branches |
| Answering with posters and retraining | Decays within weeks | Move up to prevention or detection |

## Professional judgment

People who analyze causes with judgment prioritize with weighted data, treat the Ishikawa diagram as a map of hypotheses and demand evidence at every why. They do not accept "human error" as a conclusion: they ask what process condition made it possible. They choose countermeasures from the highest feasible level, prevention before detection and detection before reminders, and verify with data that incidents truly fall.

## Checklist

- [ ] Failure modes are ranked by weighted impact.
- [ ] The vital few are tackled first.
- [ ] There are hypotheses across all six Ishikawa branches.
- [ ] Hypotheses are checked at the gemba.
- [ ] Every why has evidence.
- [ ] The chain passes the "therefore" test.
- [ ] The countermeasure is prevention or detection with stop.
- [ ] The effect is measured after the change.

:::callout[Key idea]{type="key"}
Human error is a symptom, not a cause. Prioritize with Pareto, explore with Ishikawa, prove with evidence-based whys and design the process so the error cannot recur.
:::
