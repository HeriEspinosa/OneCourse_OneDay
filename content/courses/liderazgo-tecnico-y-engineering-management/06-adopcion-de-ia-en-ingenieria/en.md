---
title: Leading AI adoption in an engineering team
slug: ai-adoption-in-engineering
objective: Plan the adoption of AI assistants in engineering with a clear policy, small batches, rigorous review, and metrics that measure real impact.
minutes: 50
---

## The real-world situation

Alberto is director of engineering at Segurline, a digital insurer with 45 engineers. Everyone uses whichever AI assistant they prefer, some with personal accounts, and nobody knows what code or customer data is being sent to external services. Leadership has read that AI "doubles productivity" and asks why it is not showing. Meanwhile, pull requests have grown a lot, reviews are piling up and the production failure rate has risen. Alberto has to turn messy usage into adoption that improves results.

## The concept

**AI as an amplifier.** The DORA 2025 report on AI-assisted software development, based on nearly 5,000 professionals, found that around 90% already use AI at work, and that AI **amplifies** what already exists: it strengthens organizations with good practices and worsens the problems of those without them. Without good foundations, writing code faster only creates more half-finished work.

**The foundations that matter.** DORA proposes a model of seven capabilities that multiply the benefit of AI. Among them:

- **A clear AI policy:** which tools are approved, which data can be used and for what.
- **A healthy data ecosystem** and internal data that assistants can access safely.
- **Strong version control**, with frequent commits and easy rollback.
- **Working in small batches**, because AI generates large blocks of code that are hard to review.
- **A user-centric focus**, so you do not produce more features without value.

**Risks to manage.**

| Risk | Example | Measure |
|---|---|---|
| Data leakage | Code or customer data in unapproved tools | Approved tools with data processing agreements |
| Quality | Plausible but wrong or insecure code | Mandatory tests and human review |
| Overloaded review | Huge pull requests | Size limits and small batches |
| Overconfidence | Accepting suggestions without understanding them | Whoever submits the change owns it |
| Agents with permissions | An agent takes unwanted actions | Least privilege and human approval |

**Measuring real impact.** The share of accepted suggestions or lines generated says nothing about value. Measure with the same things as before: DORA throughput and stability metrics, team experience surveys and user outcomes. The best way to know is a **pilot** with teams that use the tool and others that do not yet, comparing before and after.

**People.** Adoption changes the work: train people, share good practices and make sure less experienced people keep learning the fundamentals, not just how to ask for code.

## Worked example

Alberto organizes adoption in three phases:

1. **Policy.** Alberto approves a tool with an enterprise agreement that does not use the code to train models, bans personal accounts and defines which data is never sent. Agents can only open pull requests, not deploy.
2. **A six-week pilot** with two teams, compared with two others. Result: lead time falls 20%, but average pull request size rises 60% and change fail rate goes from 8% to 13%.
3. **Adjustments.** A pull request size limit, mandatory tests for generated code and a review guide. After another six weeks, change fail rate is back to 8% and lead time keeps an 18% improvement.

Alberto presents these figures to leadership instead of productivity promises, and extends adoption to the other teams with training and an internal community of practice.

## Common mistakes and anti-patterns

| Mistake | Why it fails | What to do instead |
|---|---|---|
| Letting everyone use whatever they like | Data leakage risk | A policy and approved tools |
| Measuring accepted suggestions | Says nothing about value | DORA, team experience and user outcomes |
| Giant pull requests | Overloaded review and more failures | Small batches and size limits |
| Trusting without reviewing | Bugs and vulnerabilities | Tests and human review |
| Agents with broad permissions | Unwanted actions | Least privilege and approval |
| Promising "double productivity" | Impossible expectations | A measured pilot and honest communication |

## Professional judgment

People who lead AI adoption with judgment start with the foundations: a clear policy, protected data, small batches and good review. They measure impact with the usual metrics and a comparative pilot, not with the hype of the moment. They manage quality and security risks and limit what agents can do. They make sure the team keeps learning. And they report real results to leadership, problems included, so that expectations stay reasonable.

## Checklist

- [ ] There is an AI policy with approved tools.
- [ ] It is clear which data is never sent.
- [ ] Agents have minimal permissions.
- [ ] There are limits on change size.
- [ ] Generated code goes through tests and human review.
- [ ] Impact is measured with DORA and team experience.
- [ ] There was a comparative pilot.
- [ ] There is training and a community of practice.

:::callout[Key idea]{type="key"}
AI amplifies what already exists: with weak foundations, it only produces more code to review and more failures. Policy, small batches and good review come first; then measure real impact with a pilot.
:::
