---
title: Minto Pyramid, SCQA, BLUF, and MECE logic
slug: minto-pyramid-and-bluf
objective: Structure executive communications starting with the bottom line (BLUF) backed by SCQA context and MECE arguments.
minutes: 50
---

## The real-world situation

Andrea is head of operations at EnvíaNorte, a logistics company. After three weeks analyzing delays, Andrea sends the CEO a 900-word email: it opens with how the logs were reviewed, continues with the carrier meetings and, in the second-to-last paragraph, suggests that "it might be worth considering" automating route assignment. The CEO reads it on a phone between two meetings, never reaches the end and replies: "What do you need from me?" The proposal, which would save €200,000 a year, sits stalled for three weeks. The analysis was good; the order was not.

## The concept

**Conclusion first.** Academic writing piles up evidence and reveals the conclusion at the end. With leadership, that order fails: the reader has little time and needs to know within seconds what you recommend, how much it matters and what you are asking for.

**The pyramid principle.** Barbara Minto formulated it at McKinsey: ideas are easier to grasp when grouped top-down. At the top sits **one governing idea**; below it, two to four arguments; and at the base, the facts that support each argument.

**BLUF** (Bottom Line Up Front). Born in US military communication, it applies the pyramid to the first paragraph: recommendation, quantified impact and action with a date. Everything else is support.

**SCQA.** When the reader needs context before evaluating the recommendation, use Situation, Complication, Question and Answer:

| Element | Role | Example | Common mistake |
|---|---|---|---|
| Situation | A stable fact everyone accepts | We deliver 42,000 orders a month with a 24-hour commitment | Dwelling on irrelevant background |
| Complication | A change or risk that breaks stability | Delays rose from 3% to 11% and trigger penalties | Hiding the problem behind euphemisms |
| Question | The doubt that arises in the reader | How do we get back to 3% before summer? | An open question with no decision |
| Answer | The pyramid's governing idea | Automate route assignment with €90,000 in 8 weeks | Leaving the answer for the end |

If the reader already knows the problem (a weekly committee, an ongoing incident), flip it to **Answer → Situation → Complication**.

**Vertical and horizontal logic.** **Vertical** logic requires each higher idea to summarize the ones below and answer "why?" or "how?". **Horizontal** logic requires ideas at the same level to be of the same kind, follow a clear order and be **MECE**:

- **Mutually exclusive:** none overlaps another, so the same cost or cause is not counted twice.
- **Collectively exhaustive:** together they cover everything relevant, with no gaps.

## Worked example

Andrea rewrites the email:

> **Subject:** Approval by Friday: €90,000 to cut delays from 11% to 3%
>
> I recommend approving €90,000 to automate route assignment. It would cut delays from 11% to 3% in 8 weeks and save about €200,000 a year in penalties. I need your approval by Friday to start on the 1st.
>
> Three reasons:
> 1. **The problem is assignment, not carriers:** 70% of delays happen on routes assigned by hand after 6 p.m.
> 2. **The solution is proven:** the Valladolid pilot cut delays from 10% to 2.5% in six weeks.
> 3. **The risk is contained:** it rolls out by zone and we can return to manual assignment within a day.
>
> Analysis and budget details are in the attached document.

Before sending it, Andrea checks that the three reasons are MECE: cause, evidence and risk do not overlap and together answer "why approve it?" The CEO replies within 20 minutes with a question about timing and approves the next day.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A chronological story ("on Tuesday we reviewed…") | The reader does not know the ask until the end | Open with the recommendation, impact and ask |
| Several governing ideas in one email | The reader cannot tell which one matters | One idea at the top; the rest in another message |
| An overlapping breakdown ("cloud, AWS, licenses") | Counts twice and leaves gaps | MECE categories: infrastructure, licenses, staff, external services |
| A generic subject ("Delay report") | Does not anticipate the decision | A subject with the action, the figure and the date |
| Tentative language ("it might be worth") | Undermines a solid recommendation | Recommend clearly and explain the risks |
| More than four arguments | Dilutes the message | Group into two to four pillars |

## Professional judgment

A professional with good judgment writes around the reader's time, not their own effort. Before drafting, they state in one sentence what they want the reader to do and why; if they cannot, they are not ready to write. They choose SCQA when the reader needs context and direct BLUF when the reader already has it. They check the pyramid bottom-up: every fact must support an argument, and every argument must support the recommendation. And they apply the scan test: if someone who reads only the subject, the first paragraph and the headings does not know what is being asked, the top of the pyramid needs rewriting.

## Checklist

- [ ] I can sum up in one sentence what I want the reader to do.
- [ ] The subject includes the action, the key figure and the date.
- [ ] The first paragraph contains the recommendation, the impact and the ask.
- [ ] There are two to four arguments, and they are MECE.
- [ ] Each argument rests on verifiable facts.
- [ ] I use SCQA if the reader needs context and direct BLUF if not.
- [ ] The text passes the 15-second scan test.

:::callout[Key idea]{type="key"}
Start with the conclusion: recommendation, impact and ask in the first paragraph. Support it with two to four MECE arguments based on facts, and use SCQA only when the reader needs context.
:::
