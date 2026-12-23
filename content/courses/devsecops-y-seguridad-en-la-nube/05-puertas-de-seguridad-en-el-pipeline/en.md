---
title: Security gates in the pipeline
slug: security-gates-in-the-pipeline
objective: Design CI security gates that combine SAST, SCA, secrets, IaC and DAST, blocking only new findings and using expiring exceptions.
minutes: 50
---

## The real-world situation

Patricia leads DevSecOps at a fintech with nine development teams. A year ago, the company bought static, dependency, secret, infrastructure-as-code and dynamic analysis tools and wired them all into the *pipeline* with a simple rule: any finding breaks the build. On day one, 2,140 inherited findings appeared. 38% of *pull requests* failed for problems nobody on that team had introduced, and within three months six teams had disabled the security steps "temporarily".

Leadership asks why, with so many tools, the latest pentest again found a new SQL injection and a key in a repository. Patricia knows the problem is not the tools, but how they decide what blocks and what does not.

## The concept

**What each tool analyzes and where it runs.**

| Analysis | What it detects | Usual moment |
|---|---|---|
| **Secrets** | Keys and tokens in the code | *Pre-commit*, push and PR |
| **SAST** | Insecure patterns in your own code | PR |
| **SCA** | Dependencies with vulnerabilities or problematic licenses | PR and daily over what is deployed |
| **IaC** | Insecure configuration in Terraform, Kubernetes or Dockerfile | PR |
| **Containers** | Vulnerabilities in images | Build and registry |
| **DAST** | Flaws visible with the application running | Test environment, before production |

The earlier a problem is detected, the cheaper it is to fix, but each step adds time and noise. That is why fast checks go in the PR and slow ones, like DAST, in later stages or on a schedule.

**Block what is new, manage what is inherited.** The most important rule of a useful gate is to distinguish findings that **this change introduces** from those that already existed. The PR is blocked by new findings above the threshold; inherited debt is managed with its own plan, with owners and deadlines. That way nobody pays in their PR for someone else's debt, and the debt stops growing.

**What always blocks.** Some categories accept no threshold:

- **Secrets:** an exposed secret is revoked and rotated; it is not accepted as a risk.
- **Vulnerabilities in KEV:** they are already being exploited.
- **New critical or high findings**, according to the team policy.

**Expiring exceptions.** Sometimes a finding is a false positive or has no fix yet. A valid exception has an approver, a justification and an **expiry date**; once it expires, the finding counts again. Exceptions without expiry turn into invisible debt.

**Policy as code.** Gate rules are versioned as code (for example, with OPA/Conftest or Kyverno for infrastructure), reviewed in PRs and applied the same way across every repository.

## Worked example

Patricia redefines the gate in three parts. First, the policy: block secrets, any vulnerability in KEV and new findings of critical or high severity. Everything else is posted as a warning on the PR, without blocking.

Second, the baseline. Patricia takes a snapshot of the 2,140 inherited findings, cross-references them with KEV and EPSS and assigns to each team the 46 that really matter, with a 30-day deadline. The rest goes into the regular maintenance cycle.

Third, exceptions: they are recorded in a versioned file with the finding identifier, the approver and a maximum expiry of 90 days. Secrets are excluded: they cannot be excepted. Every Monday, a report lists expired exceptions.

To test it, Patricia simulates a PR that adds a SQL injection (critical, new) and touches a file with an inherited high-severity vulnerable dependency: the gate blocks on the injection and only warns about the dependency. Another PR with an exception approved until January for a KEV dependency passes, and a third with an exception that expired in December blocks again.

Three months later, only 4% of PRs fail on security, almost always for something the change itself introduced. The six teams have re-enabled the steps, inherited debt has halved and the next pentest finds no new secrets or injections.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Blocking on any finding | Teams disable security | Block new findings above the threshold |
| Tools that only report | Reports nobody reads | A gate with clear rules |
| Exceptions with no expiry or owner | Invisible, permanent debt | Approval, justification and expiry date |
| Accepting a secret as a risk | A valid credential in anyone's hands | Always revoke and rotate |
| Full DAST on every PR | Slow, abandoned pipelines | Slow tests in later or scheduled stages |

## Professional judgment

A security gate is a product for developers. If it is slow, noisy or unfair, they will route around it; if it is fast, precise and explains how to fix things, they will adopt it. Measure its health: share of blocked PRs, false positive rate and time to fix.

Separate prevention from debt. The PR keeps new problems out; a plan with priorities and deadlines reduces the existing ones. Mixing both in the same block paralyzes everyone without improving anything.

Treat exceptions as risk decisions with a name and a date. Allowing exceptions does not weaken the gate; what weakens it is exceptions that are anonymous or eternal.

## Checklist

- [ ] Each analysis type runs at the stage that suits its speed.
- [ ] The gate distinguishes new findings from inherited ones.
- [ ] Secrets, KEV and new critical or high findings always block.
- [ ] Exceptions have an approver, a justification and an expiry.
- [ ] The gate policy is versioned and reviewed as code.

:::callout[Key idea]{type="key"}
A useful gate blocks only what matters and what the change introduces: secrets, KEV vulnerabilities and serious new findings; it manages inherited debt with a separate plan and treats every exception as a decision with an owner and an expiry date.
:::
