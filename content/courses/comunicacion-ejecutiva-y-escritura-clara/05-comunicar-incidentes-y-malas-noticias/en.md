---
title: Communicating incidents and bad news
slug: communicating-incidents-and-bad-news
objective: Write incident notices and bad news quickly and transparently, with a reliable update cadence for customers, leadership, and the team.
minutes: 50
---

## The real-world situation

Lorena is CTO at Nubeo, an invoicing SaaS for 3,000 companies. On a Tuesday at 9:40 a.m., a deployment corrupts the invoices issued over two hours by 180 customers. The team decides to "say nothing until we have all the data." By 1 p.m., customers are discussing it on social media and support has received 400 calls with no script. At 4 p.m., the CEO hears about it from a major customer. When a statement finally goes out, it mentions "an isolated incident with no relevant impact." The next day, three customers post screenshots of duplicated invoices. The technical error was fixed in four hours; trust will take months to return.

## The concept

**Speak early, even with incomplete data.** Silence fills up with rumors. A short, honest first notice ("we have detected a problem, here is what we know, next update at 11:00") builds more trust than a complete statement four hours late.

**The structure of each update.**

| Block | Content | Example |
|---|---|---|
| What is happening | An observable fact, without speculating on the cause | Some invoices issued between 9:40 and 11:50 have incorrect amounts |
| Who is affected | Known scope and what is still unknown | 180 customers identified; we are checking for more |
| What we are doing | Actions under way | We have paused invoicing and are correcting the amounts |
| What the customer should do | A concrete instruction, if any | Do not resend those invoices until we confirm |
| Next update | A specific time, and keep it | 12:30, even if there is no news |

**One source and one owner.** One person coordinates communication (often not the person fixing the technical side), a status page serves as the single source and support gets an up-to-date script.

**Different audiences.** Leadership needs business impact, risks and pending decisions; customers need what affects them and what to do; the team needs what is known and who does what. Same facts, different focus. Leadership must never hear it from a customer.

**Apologizing well.** A useful apology acknowledges the concrete impact, takes responsibility without blaming third parties or team members and explains what will change. Avoid euphemisms ("isolated incident") and promises that cannot be guaranteed ("it will never happen again").

**Legal obligations.** If personal data is affected, the GDPR requires notifying the supervisory authority within 72 hours of becoming aware of the breach, unless it is unlikely to pose a risk. The NIS2 directive requires covered entities to send an early warning within 24 hours for significant incidents. The legal team is involved from the start.

**Bad news upward.** For a delay or a failure of your own, the rule is "no surprises": raise it as soon as you know, with the impact, the known cause and two or three options with a recommendation.

**Afterward: a blameless review.** A postmortem explains the timeline, the cause, what worked and the actions with owners and dates, without hunting for individual culprits.

## Worked example

Two months later, another deployment fails. This time, Nubeo follows its plan:

- **9:55 (15 minutes after detection):** a status page notice and an email to affected customers: what is happening, that invoicing is paused, not to resend the invoices and that the next update will be at 10:30.
- **10:00:** a message to the CEO with estimated impact (120 customers, 2,400 invoices), reputational risk and the pending decision: compensate with a free month?
- **10:05:** a support script with the three most likely questions and their answers.
- **10:30 and 11:30:** updates on time, even though only one has news.
- **12:15:** resolution: invoices corrected, what each customer should do and a specific apology. Legal confirms no personal data was exposed.
- **One week later:** a blameless review shared with customers, with three actions: amount checks before deployment, gradual rollout and anomaly alerts.

Calls drop to 60, and two customers write in to thank the company for its transparency.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Waiting for all the data | The rumor arrives before your message | Speak early with what is known |
| Downplaying with euphemisms | When the truth comes out, trust is lost | Describe the real impact |
| Speculating about the cause | You have to correct yourself in public | Share facts and say what is being investigated |
| Giving no time for the next update | Customers call nonstop | Set a time and keep it |
| Leadership hearing it from a customer | Breaks internal trust | Inform leadership within the first minutes |
| Blaming a vendor or a person | It looks like dodging responsibility | Take responsibility as a company |
| Promising it will never happen again | Impossible to guarantee | Explain what changes to reduce the risk |

## Professional judgment

Someone who communicates well in a crisis knows that the way a problem is told can do more damage than the problem itself. They speak early, share facts rather than speculation and set an update cadence they keep even when there is no news. They adapt the message to each audience without changing the facts. They apologize concretely, without euphemisms or scapegoats, and involve legal as soon as personal data may be affected. With their own bad news they apply the same rule: no surprises, with options and a recommendation. And they close every incident with a blameless review, because what the organization learns is worth more than finding someone to point at.

## Checklist

- [ ] The first notice goes out within minutes, even with incomplete data.
- [ ] Each update says what is happening, who is affected, what we are doing, what the customer should do and when the next one is.
- [ ] One person owns communication, and there is a single source.
- [ ] Leadership and support are informed before the public.
- [ ] I do not speculate about the cause or use euphemisms.
- [ ] Legal checks for notification obligations (GDPR, NIS2).
- [ ] The apology acknowledges the impact and explains what will change.
- [ ] We publish a blameless review with actions and owners.

:::callout[Key idea]{type="key"}
In an incident, trust depends as much on communication as on the fix. Speak early with facts, set the time of the next update and keep it, adapt the focus to each audience and close with a specific apology and a blameless review.
:::
