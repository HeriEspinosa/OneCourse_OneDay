---
title: Voice of the customer, surveys, and churn interviews
slug: voice-of-the-customer-and-feedback
objective: Design a voice-of-the-customer program with NPS, CSAT, CES, and churn interviews that closes the loop and turns feedback into prioritized improvements.
minutes: 50
---

## The real-world situation

Lucas is head of customer experience at Aulify, a management platform for schools. Every quarter Aulify sends an NPS survey to all users: the score is +42, and leadership celebrates. But that same quarter, eleven schools cancel. Reviewing the data, Lucas sees that teachers answer enthusiastically while principals, who decide renewals, almost never respond. On top of that, nobody replied to the 300 open comments, and the product team has never seen them. The company measures satisfaction; it does not listen.

## The concept

**Three measures with different purposes.**

| Measure | Question | Calculation | What it is for |
|---|---|---|---|
| NPS (Net Promoter Score) | How likely are you to recommend us? (0–10) | % promoters (9–10) − % detractors (0–6), from −100 to +100 | Overall loyalty in the relationship |
| CSAT | How satisfied are you with this interaction? | % satisfied responses | Quality of a specific interaction (support, training) |
| CES (Customer Effort Score) | How easy was it to get this done? | Average or % easy responses | Friction in a process |

**Relational** surveys (periodic, about the relationship as a whole) are distinct from **transactional** ones (after an event: a closed ticket, the end of onboarding).

**The limits of surveys.** NPS alone predicts churn poorly in B2B: only those who want to respond do, users do not make the purchase decision and a score does not explain the cause. So responses are segmented by role (buyer, champion, user), cross-checked with usage and health data and weighted by ARR: a detractor who decides a €100,000 account weighs more than ten satisfied users of a small one.

**Churn and renewal interviews.** Cancellations are investigated with a 20–30 minute conversation with the decision-maker, ideally run by someone who did not manage the account. Ask about the timeline ("when did you start considering a switch?"), not general opinions. Customers who renew are interviewed too, to learn what they value.

**Closing the loop.**

- **Inner loop:** reply to each customer within a set time (for example, 48 hours for detractors), thank them, clarify and act on their case.
- **Outer loop:** group feedback by theme, quantify each theme by number of accounts and ARR affected, take it to product and operations and tell customers what has changed.

## Worked example

Lucas redesigns the program over one quarter:

1. **Surveys by role.** A half-yearly relational NPS for principals and heads of department; CSAT after every ticket and CES at the end of initial setup.
2. **Cross-checking with data.** Responses are joined with each school's ARR and health. Seven of the eleven schools that cancelled had a principal who was a detractor or did not respond, while their teachers were promoters.
3. **Inner loop.** Every detractor with decision-making power gets a call from their CSM within 48 hours.
4. **Churn interviews.** Someone from product interviews eight schools that cancelled. Five mention the same thing: reports for the education inspectorate require hours of manual work.
5. **Outer loop.** Inspectorate reports affect 140 schools with €1.9 million of ARR. Product prioritizes them and ships them in two months. Lucas sends schools a message: "You asked, we built it."

The following half-year, the principals' NPS rises from −8 to +21 and cancellations drop to four.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Celebrating an unsegmented overall NPS | Users do not decide the renewal | Segment by role and weight by ARR |
| Using NPS as the only churn predictor | Few respond and it does not explain causes | Cross-check with health and usage |
| Not replying to comments | Customers learn that giving feedback is pointless | An inner loop with a set response time |
| Over-surveying | Fatigues customers and lowers response rates | Few, well-chosen surveys |
| Having the account CSM run the churn interview | The customer softens the criticism | A neutral interviewer and timeline questions |
| Sending feedback to product unquantified | The loudest complaint wins | Themes with account counts and ARR |

## Professional judgment

Someone who runs the voice of the customer with good judgment knows a score is the start of a conversation, not a result. They pick the right measure for each question, listen to whoever decides the renewal as well as whoever uses the product and cross-check responses with usage and revenue data. They reply to every customer who takes the time to give feedback and turn recurring themes into quantified decisions for product. They investigate every cancellation with curiosity and without defensiveness. And they close the loop by sharing what has changed, because that is what keeps customers talking.

## Checklist

- [ ] I use NPS, CSAT and CES for different questions.
- [ ] I segment responses by role and weight them by ARR.
- [ ] I cross-check feedback with health and usage data.
- [ ] I reply to detractors with decision-making power within 48 hours.
- [ ] I run churn interviews with a neutral interviewer.
- [ ] I group feedback by theme with account counts and ARR.
- [ ] I tell customers what has changed thanks to their feedback.

:::callout[Key idea]{type="key"}
Measuring satisfaction is not listening. Ask the decision-makers, cross-check responses with usage and revenue, reply to every customer, investigate every churn and turn recurring themes into improvements you then announce.
:::
