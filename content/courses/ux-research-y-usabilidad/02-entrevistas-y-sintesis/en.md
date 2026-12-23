---
title: In-depth interviews and actionable synthesis
slug: interviews-and-synthesis
objective: Run exploratory interviews anchored in past events and synthesize verifiable insights instead of opinions.
minutes: 50
---

## The real-world situation

Noelia reviews the notes from interviews a colleague ran at Aprobia last quarter. The questions were like "Would you use automatic alerts if a supplier is slow to sign?" and every answer was "yes, of course." The team built the alerts and almost nobody turned them on. The final synthesis was a list of requests: "export to CSV," "a reminder button," "dark mode." Nobody knew which problem each one solved or how many customers had it. This time Noelia wants interviews that reveal what people actually do and a synthesis the team can turn into decisions.

## The concept

**Past facts, not future hypotheticals.** When you ask "what would you like to have?" or "would you use this feature?", participants improvise polite answers that rarely match their behavior. Memory of a recent episode is far more reliable.

The **critical incident** technique asks the person to reconstruct step by step the **last time** they did the task or hit the problem, using real artifacts: a spreadsheet, an email or their shared screen.

- **Hypothetical question:** "Would it be convenient to get alerts when a supplier is slow to sign?"
- **Fact-anchored question:** "Tell me about the last time a supplier approval was delayed. How did you find out and what did you do that day?"

**A guide, not a questionnaire.** The guide is a map of topics. For a 45-minute session:

1. **Framing and consent** (5 minutes): what the session is for, how it is recorded and how the data will be used.
2. **Walkthrough of a recent case** (25 minutes): the last real episode, step by step.
3. **Digging into friction and artifacts** (10 minutes).
4. **Open close** (5 minutes): "Is there anything I didn't ask that I should have?"

**Four neutral moderation habits.**

- **One open question at a time**, with no double-barreled or closed questions, letting the person use their own vocabulary.
- **Hold the silence** for 3 to 5 seconds after a short answer: the key detail often appears.
- **Unpack vague adjectives:** on hearing "it's confusing" or "it's slow," ask "What exactly happened at that step?"
- **Do not sell or defend the product:** the moment you explain that your software already solves it, the interview stops being useful.

**From quotes to insights.** In synthesis with an **affinity diagram**, notes are grouped by behavior and friction, never by the guide's question number. It helps to distinguish three kinds of note:

| Note type | Example | What to do with it |
|---|---|---|
| Observation or quote | "Every Friday I copy the statuses to Excel because finance can't see whether legal reviewed the contract" | Primary evidence; keep track of which participant it came from |
| Solution request | "Add a button to export everything to CSV" | Treat it as a symptom and investigate the underlying goal |
| Insight | 5 of 6 leads keep parallel spreadsheets because approval crosses two departments with no shared status, causing 4-day delays | A verifiable basis for prioritizing |

A solid insight joins three things: a **pattern** seen across several participants, its **cause** and its measurable **impact** on the task.

## Worked example

Noelia interviews 6 accounts payable leads about their last monthly close.

1. **Opening.** "Tell me about your last close, from day one." One participant shares a tracking spreadsheet.
2. **Digging in.** On hearing "approvals are chaos," Noelia asks: "What exactly happened with the last invoice that got delayed?" The story emerges: the invoice was waiting for a traveling director's signature and nobody knew.
3. **Request as symptom.** A participant asks for "export to CSV." Noelia asks: "If you had that file now, what would you do with it?" Answer: "I'd send it to each director so they see what's pending." The real problem is visibility of pending items, not exporting.
4. **Synthesis.** With 140 notes, the affinity diagram shows three patterns. The strongest: 5 of 6 chase approvals by hand through email or chat, with an average delay of 3 days per blocked invoice.
5. **Delivery.** One insight per page with pattern, cause, impact, supporting quotes, counter-evidence and the opportunity it opens: "How might we make visible who is blocking each invoice?"

The team drops the CSV export and designs reminders sent to the person blocking the approval.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Asking about the future | Polite, unrealistic answers | Critical incident of the last episode |
| Double-barreled or closed questions | Thin answers | One open question at a time |
| Filling silences | The key detail is lost | Wait 3 to 5 seconds |
| Explaining the product | It turns into a pitch | Listen without defending |
| Synthesizing by guide question | It hides patterns | Group by behavior |
| Delivering a list of requests | It does not say which problem it solves | Insights with pattern, cause and impact |

## Professional judgment

Interviewers with judgment look for facts, not opinions: they reconstruct the last real episode with its artifacts, moderate without leading and treat every feature request as a clue to a problem. In synthesis, they separate evidence from interpretation, count how many participants show each pattern and deliver insights the team can prioritize, with counter-evidence in plain view.

## Checklist

- [ ] The guide is a topic map, not a questionnaire.
- [ ] There is explicit consent at the start.
- [ ] Questions are anchored in the last real episode.
- [ ] The participant's real artifacts are used.
- [ ] Silences are held and adjectives unpacked.
- [ ] Requests are treated as symptoms.
- [ ] Synthesis groups by behavior and friction.
- [ ] Each insight has pattern, cause, impact and counter-evidence.

:::callout[Key idea]{type="key"}
Ask about the last time, not the next time. An insight is not a quote or a request: it is a pattern observed across several people, with its cause and impact, ready for the team to decide.
:::
