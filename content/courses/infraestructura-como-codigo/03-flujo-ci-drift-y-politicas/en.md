---
title: CI/CD workflow, drift detection and Policy-as-Code
slug: ci-workflow-drift-and-policies
objective: Automate a secure PR-plan and protected-branch apply workflow using OIDC, drift detection and Policy-as-Code checks.
minutes: 50
---

## The real-world situation

Samuel coordinates the payments SaaS infrastructure and reviews the last quarter with concern. The pipeline uses an AWS access key with administrator permissions, stored as a repository secret for three years. Any branch can run `apply`. During an incident, someone added a security group rule in the console to debug; two days later, a routine `apply` removed it without anyone noticing, and the incident came back.

The final blow comes in a review: a PR approved in a hurry opened port 22 to `0.0.0.0/0` on the production bastion, and it stayed that way for nine days. Samuel needs a workflow where no change reaches production without a reviewed plan, without permanent credentials, and without automatic rules that stop known mistakes before anyone approves them.

## The concept

**Plan in the PR, apply on a protected branch.** No production change is applied from a laptop. The standard workflow separates review and execution:

1. **Pull request (`plan`):** the pipeline runs `fmt -check`, `validate` and static analysis, generates the plan (`tofu plan -out=tfplan.bin`), exports it to JSON (`tofu show -json tfplan.bin`), evaluates policies and posts a readable summary on the PR.
2. **Merge into `main` (`apply`):** after mandatory approval and environment protections, an isolated job applies **the reviewed plan**. The concurrency group must have `cancel-in-progress: false`: cancelling an `apply` halfway leaves half-created resources and stuck locks.

**Ephemeral credentials with OIDC.** Instead of static keys, the workflow obtains an OIDC token (`id-token: write`) and exchanges it with AWS STS for temporary credentials valid for a few minutes. Two roles are separated: the **`plan`** role, read-only plus access to the state and lock, and the **`apply`** role, with scoped write access and a trust policy that limits the `sub` claim to `repo:org/infra:ref:refs/heads/main` or the `production` environment. A compromised branch can never assume the deployment role.

**Drift detection.** *Drift* appears when real infrastructure diverges from the code: an emergency change in the console, a modification outside Git, or a provider-managed update. A scheduled read-only job runs `tofu plan -detailed-exitcode`: `0` means no changes, `1` an error, and `2` drift detected, which opens an alert. It is never applied automatically, because the manual change may be an active mitigation.

**Policy-as-Code.** Rules are evaluated in layers:

| Layer | When | What it catches | Tools |
|---|---|---|---|
| Static HCL analysis | PR, before the plan | Bad practices visible in the code | Trivy, Checkov |
| Policies on `tfplan.json` | PR, after the plan | Resolved values, unexpected deletions | OPA/Conftest |
| Cloud guardrails | At the API | Limits nobody can bypass, even outside CI | SCPs, permission boundaries |

## Worked example

Samuel starts with credentials. An OIDC provider is created in each AWS account along with two roles per environment. The trust policy of the production `apply` role requires `sub = repo:acme/infra:environment:production`. Then the static key is removed from the repository and deactivated in IAM; its last recorded use confirms nobody else depended on it.

```yaml
permissions:
  id-token: write
  contents: read
  pull-requests: write

concurrency:
  group: iac-prod-data
  cancel-in-progress: false
```

The PR job takes about three minutes: validation, Trivy, plan, JSON conversion and Conftest. Samuel writes three initial Rego policies: block ingress from `0.0.0.0/0` to ports 22 and 3389, require encryption on databases and volumes, and block any deletion or replacement of `aws_db_instance` unless the PR carries the `approved-destroy` label. When someone proposes opening port 22 again, the PR fails with a clear message before it reaches the reviewer.

Finally, drift detection is scheduled every six hours. In the first week it finds four differences: two legitimate mitigations that are codified in Git through a PR, and two forgotten changes that are reverted. No `apply` ever silently deletes an emergency fix again.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| Static access keys in repository secrets | A leak grants permanent cloud access | OIDC with temporary credentials |
| A single role with write permissions for everything | A malicious PR can modify production | Separate `plan` and `apply` roles with scoped trust |
| `cancel-in-progress: true` on the `apply` job | Half-done resources and a locked state | Serialized concurrency without cancellation |
| Auto-applying when drift is detected | An active incident mitigation gets deleted | Alert, investigate and resolve through a PR |
| Posting the full plan JSON on the PR | Exposure of resolved sensitive values | A readable summary and encrypted artifacts with short retention |
| Relying only on human review | Known mistakes slip through under rush or fatigue | Automatic policies on the plan |

## Professional judgment

The goal of the workflow is to make the right thing also the easiest thing. If applying from a laptop is faster than opening a PR, people will do it at the worst moment. Invest in making the pipeline fast and its messages clear.

Design credentials around what happens if they leak: with OIDC and scoped roles, a leak is worth minutes and only for one specific context. Combine control layers: static analysis is cheap and early, plan policies see real values, and cloud guardrails protect even against someone who bypasses the pipeline.

Treat drift as information, not as an error to fix blindly. Every difference has a story, and the decision to codify or revert it must be recorded in a PR.

## Checklist

- [ ] No production change is applied outside the pipeline.
- [ ] The pipeline uses OIDC and separate roles for `plan` and `apply`.
- [ ] The `apply` job applies the reviewed plan and is never cancelled halfway.
- [ ] Scheduled drift detection alerts without applying changes.
- [ ] Plan policies block open ports, unencrypted data and unapproved deletions.

:::callout[Key idea]{type="key"}
A reviewed plan in the PR, a serialized apply on a protected branch, OIDC credentials that last minutes, automatic policies on the plan, and drift that is detected but never fixed blindly: that is how no change reaches production unchecked.
:::
