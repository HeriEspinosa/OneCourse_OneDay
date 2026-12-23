---
title: Decision memos and asynchronous writing
slug: decision-memos-and-async-writing
objective: Write 1-to-6-page decision memos comparing options, trade-offs, risks, and owners to drive effective asynchronous decisions.
minutes: 50
---

## The real-world situation

Tomás leads engineering at Pagalia, a fintech with teams in Madrid, Bogotá and Mexico City. The company must decide whether to switch payment providers. It has been six weeks of meetings: each one starts with 20 slides, someone asks for a figure that is not there, everyone agrees to "look into it further" and another meeting is called that does not fit three time zones. Nobody knows who decides. Meanwhile, the current provider raises its fee by 0.3% and the accumulated cost of the delay already exceeds €40,000.

## The concept

**Prose versus slides.** Loose bullet points let logical leaps hide behind telegraphic phrases and an improvised talk. Narrative writing—popularized by Amazon's 1- and 6-page memos and common in engineering through RFCs (Requests for Comments) and ADRs (Architecture Decision Records)—forces complete sentences: every cause, assumption and cost is visible before anyone takes up the committee's time. A document also works asynchronously: each person reads and comments in their own time zone.

**Length by risk.** Reversible decisions ("two-way doors") deserve a one-page memo and a quick decision. Costly or hard-to-reverse ones ("one-way doors") deserve up to six pages, with appendices kept separate.

**Anatomy of a decision memo.**

| Block | What it resolves | Common failure |
|---|---|---|
| Header | Exact decision, deadline and roles: **one person who decides**, author, consulted and informed | Nobody has the final word |
| Context and goal | Verified facts, the affected metric and the cost of doing nothing | Long history with no cost of inaction |
| Options and trade-offs | An honest comparison that includes **doing nothing** | Straw-man options to force the favorite |
| Recommendation and plan | Chosen option, why it wins, budget, milestones and owner | "We propose to analyze it" with no owner or dates |
| Risks and mitigations | Failure modes, early signal and rollback plan | Risks downplayed or left without mitigation |
| Open questions and appendices | Specific doubts and detailed data outside the main body | Spreadsheets pasted into the text |

**Role frameworks.** Schemes such as **DACI** (Driver, Approver, Contributors, Informed) or **RAPID** separate those who contribute from the one who decides. Consultation is broad; the decision belongs to one person named in the header.

**No weasel words.** "Significantly improve," "almost all customers" or "very soon" create an apparent agreement that falls apart in execution. Replace them with figures, ranges, baselines and dates.

**The asynchronous cycle.** Share the memo 24–48 hours ahead with comments in the margins, or spend the first 10–15 minutes of the meeting on **silent reading**. Use the meeting only for real disagreements and end it with a recorded decision.

## Worked example

Tomás changes the method and writes a four-page memo, because migrating the payment provider is a one-way door:

- **Header:** "Decision: choose the payment provider for 2027. Decides: CFO. Deadline: March 15. Consulted: engineering, risk, customer support."
- **Context:** the current fee will rise from 1.4% to 1.7%, about €380,000 more per year at forecast volume.
- **Options:** stay and negotiate; migrate to provider A; migrate to provider B. Each with cost, timeline, risk and what is given up.
- **Recommendation:** provider A. It saves €290,000 a year, but requires rebuilding reconciliation (10 weeks) and loses a local payment method in Colombia until the second quarter.
- **Risks:** a drop in authorization rate during migration; mitigated by migrating country by country and rolling back within 24 hours if it falls more than one point.
- **Open questions:** two specific ones, for risk and for customer support.

The memo goes out on a Tuesday. By Thursday it has 31 comments, and 26 are resolved in writing. Friday's meeting lasts 25 minutes, covers the five remaining disagreements and the CFO decides in the room. The decision is recorded in the document itself.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Sending the memo ten minutes before and summarizing it aloud | Nobody arrives prepared | Share it 24–48 h ahead or read silently at the start |
| Comparing the favorite against two unworkable options | Destroys trust in the analysis | Real options, including doing nothing |
| Not naming who decides | Endless debate | One person in the header |
| Six pages for a reversible decision | Needless slowness | One page and a quick decision |
| Hiding what is given up | The surprise comes during execution | State the trade-off explicitly |
| Using adjectives instead of figures | Apparent agreements | Baseline, target and date |

## Professional judgment

Someone who writes a good memo is not trying to win at any cost, but to let another person decide well without being in the room. They match the length to reversibility, present options honestly and write down what the recommendation gives up, because that candor is what makes the rest credible. They name one person who decides before circulating the document. They use written comments to settle what can be settled and keep the meeting for real disagreements. And they record the decision in the same document, so that a year later someone understands why it was made.

## Checklist

- [ ] The header states the decision, the deadline and one person who decides.
- [ ] The length matches how reversible the decision is.
- [ ] The context includes the cost of doing nothing.
- [ ] There are real options, including doing nothing, with their trade-offs.
- [ ] The recommendation has a budget, milestones and an owner.
- [ ] Every risk has an early signal and a mitigation.
- [ ] There are no weasel words: everything is stated with figures and dates.
- [ ] The memo is shared in advance and the decision is recorded in it.

:::callout[Key idea]{type="key"}
A good decision memo lets people decide without depending on the presenter. Name one person who decides, compare real options with their trade-offs, match the length to reversibility and save the meeting for disagreements.
:::
