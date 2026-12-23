---
title: Planning and moderating usability tests
slug: usability-testing
objective: Plan moderated and unmoderated usability tests with realistic tasks, moderate without bias, and choose participants and metrics.
minutes: 50
---

## The real-world situation

Cestia is about to launch "Repeat order," a feature to rebuy last week's shopping in two taps. Inés, the designer, ran a quick test with office colleagues. The tasks said "tap My orders and then Repeat." During the sessions, whenever someone hesitated, Inés pointed at the screen and explained. Everyone completed the tasks and the conclusion was "it works perfectly." After launch, only 8 % of customers use it. Inés wants tests that predict what will really happen.

## The concept

**Start from the question.** A usability test observes real people trying to do real tasks with a design. Before recruiting, write down what you want to learn: for example, "Do they find and understand the repeat order option without help?"

**Participants.** They must resemble real users. Colleagues know the product and the internal vocabulary. A screener filters by behavior, such as having shopped online in the past month. Jakob Nielsen showed in 2000 that five participants per profile usually find most problems in one round, provided several iterative rounds are run. Measuring figures such as success rate precisely requires much larger samples.

**Realistic tasks.** A task describes a goal and a context, not the steps:

- Bad: "Tap My orders and then Repeat."
- Good: "You want the same shopping as last week, delivered on Saturday. Do it as you would at home."

The task must not use the interface's words, because that tells people where to tap.

**Think aloud and moderate without bias.** Participants are asked to say what they think while working. The moderator:

- **Does not help or explain.** When asked, turns the question back: "What do you think would happen?"
- **Tolerates silence:** hesitation is data.
- **Does not validate:** avoids "great" or "perfect."
- **Asks about what was observed** at the end of the task: "Before tapping, you hesitated. What were you looking for?"

**Moderated or unmoderated.**

| Type | Advantages | Limitations | When to use it |
|---|---|---|---|
| Moderated (in person or remote) | Allows probing and understanding why | More expensive and slower | New concepts and complex flows |
| Unmoderated (remote platform) | Fast, cheap, more participants | No follow-up questions, more noise | Clear tasks and comparing versions |

**Metrics.** Beyond qualitative insight, it is worth measuring:

- **Task success:** whether the task is completed without help.
- **Time on task.**
- **Errors.**
- **Perceived ease** after each task, with the Single Ease Question (1 to 7).
- **Overall perceived usability** at the end, with the SUS questionnaire.

**Preparation.**

- **A pilot session** to catch confusing tasks.
- **Consent** to record.
- **Observers** from the team taking notes in a shared template.
- **A short debrief** at the end of each day.

## Worked example

Inés reruns the "Repeat order" test with a different approach.

1. **Question.** Do they find and understand "Repeat order" without help, and do they trust what they will be charged?
2. **Participants.** Six customers who bought at least twice in the past month, recruited with a screener. None works at Cestia.
3. **Tasks.** "You want the same shopping as last week, but without the fish, for Saturday." No task mentions "My orders" or "Repeat."
4. **Moderation.** When a participant asks "Does this add to the cart or buy straight away?", Inés replies "What would you expect?" The answer reveals the problem: they fear the order will be charged without review.
5. **Metrics.** Only 2 of 6 complete the task without help. Average perceived ease is 3.2 out of 7. Four people look for the feature in the cart, not in "My orders."
6. **Round two.** "Repeat a previous order" is added to the empty cart, and the copy clarifies "It will be added to your cart for you to review." Five new participants: 5 of 5 complete the task, with an average ease of 6.1.

After the relaunch, usage rises from 8 % to 27 % of returning customers.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Testing with colleagues | They know the product | Participants like real users |
| Tasks with steps or labels | They show where to tap | Goal and context, no interface words |
| Helping or explaining during the task | Hides the problems | Turn the question back and tolerate silence |
| Validating with "great" | Biases behavior | Stay neutral |
| One big round | Everything is spent before fixing | Several small rounds |
| Only opinions at the end | Behavior is lost | Measure success, time and ease |

## Professional judgment

Researchers with judgment start from a clear question, recruit people who resemble real users and write tasks with a goal and context, without hints. They moderate neutrally, let hesitation surface and ask about what was observed. They choose between moderated and unmoderated tests according to what they need to learn, combine observation with metrics and iterate in small rounds.

## Checklist

- [ ] The test question is written down.
- [ ] Participants resemble real users.
- [ ] There is a screener.
- [ ] Tasks describe a goal and context.
- [ ] Tasks do not use interface words.
- [ ] A pilot session has been run.
- [ ] Success, time and perceived ease are measured.
- [ ] Several small rounds are planned.

:::callout[Key idea]{type="key"}
Test with people like your users, tasks with a goal and context, and neutral moderation. Five participants per round are enough to find the main problems if you iterate.
:::
