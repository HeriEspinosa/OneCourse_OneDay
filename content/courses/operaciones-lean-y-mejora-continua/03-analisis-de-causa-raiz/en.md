---
title: 'Root cause analysis: 5 Whys, Ishikawa, Pareto, and Poka-Yoke'
slug: root-cause-analysis
objective: Diagnose root causes using evidence-based 5 Whys, Ishikawa diagrams, and 80/20 Pareto analysis, then design Poka-Yoke error-proofing.
minutes: 45
---

## Why symptom-patching and individual blame fail

Chronic operational failures—incomplete shipments, medication mix-ups, or line stoppages—recur week after week when teams patch surface symptoms or close incidents with "human error." In Lean operations, human error is a **symptom of a fragile process**, never an acceptable root cause. Disciplined root cause analysis (RCA) unites quantitative prioritization, structured hypothesis mapping, and mistake-proof process redesign.

## Prioritize with 80/20 Pareto and map with Ishikawa

Before chasing isolated defects, the **Pareto principle** (applied to quality management by Joseph Juran) focuses engineering bandwidth on the "vital few": roughly 20% of failure categories typically drive around 80% of incidents or rework cost. Always rank defect categories by **weighted impact** (frequency × severity or financial cost), not raw event count alone, and tackle the top two or three modes first.

Once you pick the top failure mode, an **Ishikawa (fishbone) diagram** prevents tunnel vision by organizing candidate hypotheses across six categories (**6M**): **Man/People**, **Machine/Systems**, **Method**, **Material**, **Measurement**, and **Mother Nature/Environment**. An Ishikawa diagram never proves root causes by itself; it surfaces structured hypotheses that must be validated with real *gemba* data.

## Evidence-based 5 Whys (never guesswork)

Popularized by Sakichi Toyoda and Taiichi Ohno, the **5 Whys** drills past surface symptoms to systemic causes. It does not require exactly five iterations—three or seven may be needed—and complex incidents frequently split into **branching causal paths** rather than a single chain. Its non-negotiable rule is evidentiary rigor: every "because" must rest on **verified facts** (logs, physical inspection, timestamps), never conference-room speculation.

## Poka-Yoke: engineering mistake-proof workflows

Formalized by Shigeo Shingo at Toyota, **Poka-Yoke** embeds mechanisms that make an error **impossible** (prevention) or **detected instantaneously** before moving downstream (detection with auto-stop). Countermeasures differ dramatically in durability under peak load:

| Control tier | Countermeasure type | Practical example | Reliability under peak load |
|---|---|---|---|
| **1. Prevention (Poka-Yoke)** | Makes the error physically or logically impossible | Keyed connector or ERP rule blocking shipping-label print when scanned barcode mismatches the order | Very high (independent of memory) |
| **2. Immediate detection (Poka-Yoke)** | Halts the unit on the first deviation | Inline checkweigher stopping label output when a kit misses a power cable (±15 g) | High (prevents downstream escape) |
| **3. Visual control / checklist** | Guides execution and makes omissions visible | Tool shadow boards or mandatory pre-procedure checklists | Moderate (requires sustained discipline) |
| **4. Reminder / retraining** | Relies on "being more careful" | Warning email or poster taped above a packing bench | Low (decays within weeks) |

Contrast common RCA antipatterns with systemic error-proofing:

- ✗ **Stopping at individual blame:** "Root cause: technician grabbed the wrong vial; action: retrain the night shift."
- ✓ **Eliminating the systemic trap:** "Look-alike strengths share an adjacent bin with no barcode gate; action: separate bin locations and enforce scan-mismatch blocking."

:::callout[The "therefore" reverse check]{type="tip"}
Once you finish your 5 Whys, read the chain backward replacing every "because" with "therefore." If the reverse statement feels weak or skips logical links, you are missing direct *gemba* evidence or overlooking a parallel contributing cause.
:::
