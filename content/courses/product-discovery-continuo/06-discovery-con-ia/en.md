---
title: 'AI-assisted discovery: prototypes, synthesis, and synthetic users'
slug: ai-assisted-discovery
objective: Evaluate where AI speeds up discovery, such as prototyping and synthesis, and where it adds risk, such as synthetic users.
minutes: 50
---

## The real-world situation

Facturia's trio is exploring an assistant that uses AI to draft payment reminders. In one week, three proposals arrive. Someone has commissioned a "survey" of 200 AI-generated synthetic users: 85 % say they would use it. Someone else has built a working prototype in an afternoon with an AI tool and wants to ship it "because it already works." And the team is starting to ask an assistant to summarize interviews so nobody has to watch them. Marta, the product manager, sees that AI can speed up discovery a lot, but can also skip it entirely.

## The concept

AI changes the cost of several discovery activities. The question is not whether to use it, but **for what** and with what controls.

**Where it speeds things up.**

- **Prototypes.** AI prototyping tools generate in hours interfaces that used to take days. This makes it possible to compare several solutions with real users instead of betting on one.
- **Synthesis.** Transcribing, tagging and drafting a first version of the interview snapshot saves the trio hours.
- **Preparation.** Drafting interview guides, listing possible assumptions or generating message variants to test.

**Where it adds risk.**

- **Synthetic users.** These are AI-generated profiles that "answer" as if they were customers. The Nielsen Norman Group compared them with real studies: their answers are shallow, idealize behavior and repeat the most common answer, losing the variety of less frequent cases. They can help prepare a guide, never serve as evidence. NN/g sums it up: user research needs real users.
- **A prototype that "already works."** Being cheap to build does not mean anyone needs it. A high-fidelity prototype made with AI is still a test, not a product: it is not designed for security, maintenance or scale.
- **Unreviewed synthesis.** Automatic summaries can invent or distort quotes and smooth out nuance. If the trio stops attending interviews and only reads summaries, it loses the direct contact that gives the habit its value.
- **Privacy.** Recording and processing interviews requires consent. Customer data should not go into tools the company has not approved.

**Discovery for AI features.** When the solution is itself an AI feature, specific assumptions appear:

| Category | Typical assumption |
|---|---|
| Desirability | Users trust the output enough to use it |
| Usability | They understand when to review and how to correct |
| Feasibility | The model is accurate enough on real cases |
| Viability | The cost per use fits within the price |
| Ethical | Errors cause no harm and users do not over-rely on it |

Before training or integrating a model, a **Wizard of Oz** tests desirability with people behind the scenes. For feasibility, an **evaluation set** of real cases is built and model quality is measured before launch.

## Worked example

Marta sorts out the three proposals.

1. **Synthetic users.** The synthetic 85 % does not count as evidence. It is used only to inspire interview questions.
2. **AI prototype.** The one-afternoon prototype is tested with six real users. An unexpected assumption appears: users want to approve every message before it is sent, because they worry about the tone it might use with their customers. The design changes: a draft plus approval, not automatic sending.
3. **Wizard of Oz.** For two weeks, the support team writes the reminders "as if they came from the AI." 55 % are sent unchanged, above the agreed 50 %.
4. **Reviewed synthesis.** An assistant transcribes the interviews and drafts the snapshots. Álex, the designer, compares the quotes with the recordings: 2 of 18 were distorted. From then on, every quote is verified before going into the snapshot, and one member of the trio attends every interview.
5. **Feasibility and cost.** A set of 50 real overdue-invoice cases is built to evaluate the model's drafts. The cost per reminder is also calculated against the plan's price.

AI saves weeks on prototypes and synthesis, but decisions rest on the behavior of real customers.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Synthetic users as evidence | Shallow, idealized answers | Use them only for preparation |
| Shipping an AI prototype to production | Not built for security or scale | Treat it as a test |
| Trusting unreviewed summaries | Invented or distorted quotes | Verify against the source |
| Stopping attending interviews | Direct contact is lost | The trio keeps interviewing |
| Uploading data to unapproved tools | Privacy risk | Consent and approved tools |
| Integrating a model without evaluating it | Errors on real cases | Wizard of Oz and an evaluation set |

## Professional judgment

A good trio uses AI to make expensive things cheap, such as prototyping and synthesis, without ceasing to talk to real customers. It does not accept synthetic answers as evidence or confuse a prototype with a product. It verifies what AI summarizes, protects customer data and, when the solution is an AI feature, tests trust, quality and cost before launching it.

## Checklist

- [ ] AI is used to prototype and synthesize, not to replace customers.
- [ ] Synthetic users do not count as evidence.
- [ ] AI prototypes are treated as tests.
- [ ] Summarized quotes are verified against the source.
- [ ] The trio still attends interviews.
- [ ] There is consent and approved tooling.
- [ ] AI features are tested with a Wizard of Oz.
- [ ] There is an evaluation set of real cases.

:::callout[Key idea]{type="key"}
Use AI to make discovery faster, not to skip it: prototype and synthesize with AI, but decide based on the behavior of real customers.
:::
