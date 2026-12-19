---
title: CI/CD workflow, drift detection and Policy-as-Code
slug: ci-workflow-drift-and-policies
objective: Automate a secure PR-plan and protected-branch apply workflow using OIDC, drift detection and Policy-as-Code checks.
minutes: 45
---

## Plan on PR, apply on a protected branch

Production changes should never be applied from a developer laptop. The standard workflow splits **review** and **execution** into two distinct stages:

1. **Pull Request (`plan`):** CI runs `fmt -check` and `validate`, produces a plan (`tofu plan -out=tfplan.bin`), exports the plan JSON (`tofu show -json tfplan.bin > tfplan.json`), evaluates **Policy-as-Code** rules, and posts a human-readable diff summary onto the PR for peer review.
2. **Merge to `main` (`apply`):** after required approvals and branch/environment protection (`environment: production`), an isolated job applies changes with `concurrency: { group: iac-prod, cancel-in-progress: false }`. Setting `cancel-in-progress: false` is vital: killing a mid-flight `apply` leaves half-provisioned resources and stranded lock files.

## Short-lived OIDC credentials and role separation

Eliminate static `AWS_ACCESS_KEY_ID` keys from repository secrets. With **OIDC** (such as `id-token: write` in GitHub Actions exchanging a JWT via AWS STS `AssumeRoleWithWebIdentity`), each run receives short-lived credentials scoped strictly to the workflow context.

Always separate two IAM roles:
- **PR `plan` role:** read-only AWS permissions plus state bucket read/lock access. Never run this workflow on untrusted fork PRs via `pull_request_target`.
- **Production `apply` role:** scoped write permissions whose AWS trust policy pins the `sub` claim to `repo:org/infra:ref:refs/heads/main` (or `environment:production`). A compromised feature branch cannot assume the production deploy role.

```yaml
permissions:
  id-token: write
  contents: read
  pull-requests: write

concurrency:
  group: iac-prod-data
  cancel-in-progress: false
```

## Automated drift detection

**Drift** happens when live cloud infrastructure diverges from declared code or state—an emergency console hotfix, an out-of-band edit by a teammate, or a provider-side change.

Schedule a read-only CI cron job (daily or every few hours) running `tofu plan -detailed-exitcode`:
- Exit code `0`: no changes, zero drift.
- Exit code `1`: syntax, network, or authentication failure.
- Exit code `2`: **drift detected**; trigger an alert or open a tracking issue.

Never auto-apply on drift detection: a manual console tweak may be an active incident mitigation. Confirm with the team first, then either codify the change in Git or revert it through a reviewed PR.

## Policy-as-Code before apply

Combining static scanning with rules evaluated against the **plan JSON** blocks security and cost mistakes before AWS APIs are called:

| Control layer | Stage | Best at catching | Typical tooling |
|---|---|---|---|
| Static HCL scan | PR (pre-plan) | Obvious source-level misconfigurations | Trivy, Checkov |
| Plan-JSON Policy-as-Code | PR (post-plan) | Fully resolved module values, defaults, unexpected `delete` actions | OPA / Conftest (Rego) |
| Cloud guardrails | API call time | Hard boundaries even if CI is bypassed | AWS SCPs / Permission Boundaries |

Evaluating OPA/Conftest against `tfplan.json` lets you deny PRs that expose SSH to `0.0.0.0/0`, omit database encryption, or schedule a destructive change on `aws_db_instance` without explicit review.

:::callout[A saved plan file can hold secrets]{type="warning"}
Both `tfplan.bin` and `tfplan.json` can contain resolved sensitive values and internal provider metadata. Never dump raw plan JSON into PR comments or unencrypted artifacts; encrypt plans with OpenTofu (`encryption {}`) and keep retention minimal.
:::
