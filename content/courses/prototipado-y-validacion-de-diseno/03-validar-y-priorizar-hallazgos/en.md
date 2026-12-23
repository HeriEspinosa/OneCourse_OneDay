---
title: User validation, finding prioritization, and backlog handoff
slug: validate-and-prioritize-findings
objective: Prioritize user validation findings by impact and effort and negotiate actionable backlog iterations with product and engineering.
minutes: 50
---

## The real-world situation

Inés has just tested Cestia's new checkout with six real customers. There are 23 pages of notes, 40 quotes and a feeling that "everything is wrong." Launch is in ten days. The product manager asks what absolutely must change, and the lead engineer fears design will ask to redo everything. Last time, the findings report was a 30-page document nobody read, and design lost credibility by labeling everything "critical." Inés wants to turn the tests into decisions.

## The concept

**From notes to evidence.** Raw notes are only useful once turned into comparable findings. Each finding separates three layers:

- **Observation:** what the person did, where they hesitated, erred or gave up.
- **Design cause:** which element caused the problem.
- **Severity:** impact on the task × frequency × persistence (whether the user stumbles once or every time).

**Strong versus weak signal.** If five of six participants abandon on seeing the delivery fee at the last step, it is a clear blocker. If one person suggests "add bank transfer payment" unrelated to the task, it is a weak signal: it is logged but not prioritized.

**Impact and effort matrix.** Not every finding justifies delaying a launch. They are classified with engineering, which estimates effort, and with product, which weighs business risk:

| Quadrant | Examples | Decision |
|---|---|---|
| High impact, low or medium effort | Checkout blockers, double charges, errors with no guidance, serious accessibility failures | **Fix before launch** |
| High impact, high effort | Architecture changes or new integrations | **Mitigate at launch** and plan a measurable epic |
| Low impact, low effort | Copy, spacing or focus tweaks | **Batch** if they do not displace blockers |
| Low impact, high effort | Cosmetic polish or isolated requests | **Discard or park** in the decision log |

**Negotiate with evidence and options.** Three mistakes destroy design's credibility: a long report with no clips or error rates, arriving with finished redesigns without checking effort, and labeling every detail top priority. The alternative is to present the finding with data and several options at different costs.

- Defensive negotiation: "Users hated the checkout; we need to delay launch by two weeks."
- Evidence-based negotiation: "Five of six hesitated more than 40 seconds on seeing delivery at step 3. Showing an estimated delivery fee in the cart takes one day of frontend work and covers the immediate risk; exact calculation by postcode can come next sprint."

**From finding to backlog story.** Each prioritized finding enters with four parts:

1. **Linked evidence:** a short clip or the failure rate.
2. **Improvement hypothesis.**
3. **Verifiable acceptance criteria,** including edge cases.
4. **Post-launch control metric.**

**Validate again.** When a blocker is fixed, a quick revalidation with three to five users confirms the change removes the friction without creating a new one. It costs less than rolling back in production.

## Worked example

Inés turns the notes into decisions in one afternoon.

1. **Synthesis.** The 40 quotes yield 9 findings. Each has an observation, cause and severity, plus a 30-second clip.
2. **Main blocker.** Five of six hesitate more than 40 seconds on first seeing the delivery fee at step 3, and two abandon. High severity.
3. **Matrix with the trio.**
   - *Fix before launch:* an estimated delivery fee in the cart (one day of work) and the "Pay" button, which loses keyboard focus (half a day).
   - *Mitigate and plan:* exact calculation by postcode, which requires integrating the logistics service. Launch with the estimate and create an epic.
   - *Batch:* two copy tweaks.
   - *Park:* bank transfer payment, requested by one person.
4. **Stories.** The estimated-fee story includes the clip, the hypothesis ("seeing the fee earlier reduces abandonment at payment"), acceptance criteria (including free delivery above a threshold) and the metric: checkout completion rate.
5. **Revalidation.** Three days before launch, a 15-minute test with four customers on the staging environment: nobody hesitates at the payment step.

The launch ships on time, with both blockers fixed, and checkout completion rises from 61 % to 70 % within two weeks.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A long report with no clips or data | Nobody reads it | Short findings with evidence |
| Mixing blockers with isolated suggestions | Effort gets scattered | Separate strong and weak signals |
| Everything is "critical" | Credibility is lost | Impact and effort matrix |
| Finished redesigns without engineering | Effort is misjudged | Options at different costs |
| Stories without acceptance criteria | Ambiguity in development | Evidence, hypothesis, criteria and metric |
| Launching without revalidating the fix | New blockers in production | Quick revalidation |

## Professional judgment

Designers who validate with judgment turn notes into findings with observation, cause and severity, and separate strong signals from weak ones. They prioritize with engineering and product by impact and effort, negotiate with evidence and options at different costs, and bring verifiable stories into the backlog. Before launch, they check the fix works.

## Checklist

- [ ] Each finding has an observation, cause and severity.
- [ ] There is linked evidence, such as a clip or a rate.
- [ ] Weak signals are kept separate.
- [ ] Findings are placed on the impact and effort matrix.
- [ ] Engineering has estimated the effort.
- [ ] Each blocker has options at different costs.
- [ ] Stories have acceptance criteria and a metric.
- [ ] Critical fixes have been revalidated.

:::callout[Key idea]{type="key"}
Turn notes into findings with evidence, prioritize by impact and effort with the trio and negotiate with options. Fix blockers before launch and revalidate the fix.
:::
