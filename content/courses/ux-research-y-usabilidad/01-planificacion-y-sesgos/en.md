---
title: UX Research planning and bias control
slug: research-planning-and-biases
objective: Plan a UX research study by selecting the right method, falsifiable questions, and bias controls.
minutes: 50
---

## The real-world situation

Aprobia sells software that lets companies approve supplier invoices. Hugo, the product manager, asks Noelia, a UX researcher, for "a few interviews to validate the new spending dashboard." Hugo has spent three months designing it and is convinced it works. Last quarter there was a similar study: twelve interviews with customers picked by the sales team, a 40-page report full of phrases like "I'd love something like that," and no decision made. Noelia knows that repeating that approach will produce the same result: an expensive study that only confirms what the team already believed.

## The concept

**Start with the decision.** A research study exists to make a better decision. If no possible result would change what the team is going to do, the study is unnecessary. That is why the plan starts with one sentence: "With this study we will decide whether…"

**Generative versus evaluative research.**

- **Generative (exploratory) research** is used when it is still unclear which problem to solve or how people work today. It uses in-depth interviews, contextual observation and diary studies.
- **Evaluative research** is used once a concept, navigation or prototype exists. It checks whether people complete critical tasks through usability tests, tree testing or experiments.

Mixing both in one session tends to fail: showing the prototype at the start of an exploratory interview contaminates the participant's account.

**The method map.** Christian Rohrer's framework, published by Nielsen Norman Group, sorts methods along two axes: **attitudinal versus behavioral** (what people say versus what they do) and **qualitative versus quantitative** (why it happens versus how much it happens).

| Axis | Qualitative | Quantitative |
|---|---|---|
| Attitudinal (what they say) | Interviews, diary studies | Surveys, card sorting at scale |
| Behavioral (what they do) | Moderated usability tests, observation | Analytics, A/B tests, tree testing, benchmarks |

People predict their future behavior poorly and rationalize the past. Use attitudinal methods to understand motivation and language, but validate ease of use with behavioral evidence.

**Falsifiable questions.** A research question defines what the team needs to know; it is not the question read to the participant. It must be able to refute the team's hypothesis:

- **Vague or biased:** "Would customers like a smart spending dashboard?"
- **Falsifiable:** "How do finance teams detect duplicate charges before the monthly close today, and at which step do most errors happen?"

**Recruit by behavior.** The screener asks about recent behavior and real context ("How many invoices did you approve in the last 30 days?"), not about opinions or only age or job title. Yes-or-no questions that reveal the target profile invite people to lie to get into the study.

**Three biases that invalidate a study.**

| Bias | How it shows up | Practical control |
|---|---|---|
| Confirmation | Keeping only the quotes that support the team's idea | Write the hypothesis and refutation criterion before recruiting |
| Courtesy | The participant praises the prototype to avoid awkwardness | Separate author and moderator, compare alternatives, ask for tasks not opinions |
| Sampling | Recruiting only colleagues, volunteers or power users | Behavioral quotas in the screener and excluding employees and acquaintances |

## Worked example

Noelia turns Hugo's request into a one-page plan.

1. **Decision.** "We will decide whether the spending dashboard enters next quarter's roadmap or whether we invest in shortening the monthly close another way."
2. **Hypothesis and refutation.** Hypothesis: finance leads lose more than two hours per close hunting duplicate charges. It is refuted if fewer than half the participants describe that problem in their last close.
3. **Research questions.** How they detect duplicates today; at which step they lose the most time; which tools they use outside Aprobia.
4. **Method.** Generative first: 6 interviews about the last real close. Then, only if the hypothesis survives, a usability test of the dashboard.
5. **Recruitment.** People who have closed at least one month in the last 60 days and approved more than 50 invoices, from three company sizes. Customers picked by sales are excluded.
6. **Controls.** Hugo observes but does not moderate; notes also record counter-evidence.

Result: 4 of 6 participants do not hunt duplicates at close, because the bank already flags them. Their biggest time sink is chasing pending approvals. The team shelves the dashboard and focuses on approval reminders, which cut the close by a day and a half.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Researching without a decision | Reports nobody uses | Start with "we will decide whether…" |
| Biased validation questions | They only confirm | Falsifiable questions with a refutation criterion |
| Showing the prototype in an exploratory interview | It contaminates the account | Separate generative and evaluative phases |
| Trusting what people say they will do | They predict poorly | Validate with behavioral evidence |
| Recruiting whoever sales picks | Sampling bias | Behavior-based screener |
| The author moderates their own design | Courtesy bias | Separate author and moderator |

## Professional judgment

Researchers with judgment never accept a request to "validate" without first translating it into a decision and falsifiable questions. They choose the method according to the product's phase and whether they need to know what people say or what they do. They recruit by behavior, control biases from the plan onward and accept that a good study may show the team's favorite idea was not the priority.

## Checklist

- [ ] The plan names the decision it will inform.
- [ ] There is a hypothesis with a refutation criterion.
- [ ] The research questions are falsifiable.
- [ ] The method fits the phase (generative or evaluative).
- [ ] Usability is validated with behavioral evidence.
- [ ] The screener filters by recent behavior.
- [ ] The design's author does not moderate.
- [ ] Counter-evidence is recorded too.

:::callout[Key idea]{type="key"}
A research plan fits on one page: the decision, a hypothesis with a refutation criterion, falsifiable questions, the method and the recruitment criterion. If no result would change the decision, do not run the study.
:::
