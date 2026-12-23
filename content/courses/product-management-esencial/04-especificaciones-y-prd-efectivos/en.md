---
title: Clear problem-first specifications and PRDs
slug: effective-specifications-and-prds
objective: Write and defend a concise PRD defining problem, evidence, success criteria, and non-goals against conflicting stakeholder requests.
minutes: 50
---

## The real-world situation

Agendo's trio is about to build reminders with rescheduling. The team's last PRD was forty pages long, specified every button before talking to design and was obsolete within a week. This time, two days after the draft circulates, requests arrive: the head of sales wants WhatsApp in the first version to close a large customer; marketing wants to use the messages for promotions; support asks what happens if a patient moves an appointment to a slot that is already taken. Paula, the product manager, needs a document that aligns the team and withstands pressure without breaking trust.

## The concept

**From encyclopedic PRD to living document.** A PRD (Product Requirements Document) that fixes every detail before talking to design and engineering freezes unvalidated assumptions. In today's teams, the process starts with a **one-pager** that aligns on the problem before discovery. It then evolves into a short, living PRD. Its job is not to micromanage pixels or code but to create **shared understanding**: which problem is solved, with what evidence, how success will be measured and what is out of scope.

**Minimum anatomy.** A good PRD fits in two or three pages and has six blocks:

| Block | What it answers | Quality signal |
|---|---|---|
| Problem and context | Who has the problem, when and why it matters now | Connected to strategy or an OKR |
| Evidence | What data proves the problem | Separates facts from hypotheses |
| Success criteria and guardrails | What must improve and what must not get worse | Baseline, target and measurement window |
| Scope and edge cases | What goes into the first version, errors, permissions and constraints | Describes behavior without dictating code |
| Out of scope | Which nearby requests will not be done now | Includes when they will be reconsidered |
| Risks and launch | Open questions, dependencies, rollout and rollback | Each risk has an owner |

**Guardrail metrics.** They prevent harmful wins. If reminders cut no-shows but trigger a wave of patient opt-outs or support tickets, the net result is bad. That is why the PRD also sets what must not get worse.

**Non-goals as a defense.** When a PRD does not say what is out, every stakeholder assumes their case is included. Agreeing **non-goals** in writing with design, engineering and business before development saves weeks of conflict.

**Negotiate with the same framework.** Facing a new request, there are two mistakes: accepting it in a hallway, which quietly inflates the timeline, or rejecting it by authority, which breaks trust. The alternative is to use the PRD as the framework: if something comes in without more capacity, make visible what goes out, which metric is put at risk or what evidence is missing.

**A document for conversation.** The PRD is written with design and engineering, not handed to them. Engineering contributes edge cases and technical alternatives; design, flows and error states. A reader should understand in five minutes what is being built and why.

## Worked example

Paula writes the PRD with the trio.

1. **Problem.** Clinics lose 12 % of their appointments to patients who do not show up. In interviews, patients say they do not cancel because doing so requires calling during office hours.
2. **Evidence.** No-show data from 1,200 clinics, eight interviews and the prototype test: five of six patients reschedule without help.
3. **Success.** Cut no-shows from 12 % to 8 % in pilot clinics within eight weeks. **Guardrails:** message opt-outs below 2 % and support tickets up no more than 10 %.
4. **First-version scope.** SMS and email, 24 hours before the appointment, with confirm, change and cancel buttons. Edge case raised by support: when changing an appointment, only slots free at that moment are offered, and they are held for two minutes while the patient chooses.
5. **Out of scope.** WhatsApp, to be reconsidered when the pilot hits its target; promotional messages, which require separate consent; and multi-language reminders.
6. **Launch.** Enabled with a feature flag for 10 % of clinics, weekly guardrail review and rollback if opt-outs exceed 2 %.
7. **Negotiation.** Paula shows the head of sales the cost: adding WhatsApp delays the first version by three weeks for every clinic. The offer is to include the large customer in the pilot and prioritize WhatsApp if the target is met. Marketing gets a clear answer: promotional messages need separate consent and are out of scope.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| A forty-page PRD | Freezes assumptions and goes stale | A short, living document |
| Specifying the solution without the problem | Nobody knows what it is for | Start with problem and evidence |
| No guardrail metrics | Harmful wins | Set what must not get worse |
| No non-goals | Everyone assumes their case is in | Write them down and agree on them |
| Quietly accepting additions | The timeline inflates | Make the cost visible |
| Rejecting by authority | Trust breaks | Negotiate with the same framework |

## Professional judgment

A product manager with judgment writes the PRD together with design and engineering and keeps it short and alive. It starts from the problem and evidence, sets measurable targets and guardrails and declares what is out. Facing each new request, the PM makes its cost visible with the same framework and offers alternatives, so scope is protected without losing the business's trust.

## Checklist

- [ ] The problem is connected to the strategy.
- [ ] The evidence separates facts from hypotheses.
- [ ] There is a baseline, target and measurement window.
- [ ] There are guardrail metrics.
- [ ] Scope includes edge cases.
- [ ] Non-goals are written and agreed.
- [ ] There is a rollout and rollback plan.
- [ ] New requests are negotiated by showing their cost.

:::callout[Key idea]{type="key"}
A good PRD is short and creates shared understanding: problem, evidence, success with guardrails and explicit non-goals. Non-goals are your best defense against scope creep.
:::
