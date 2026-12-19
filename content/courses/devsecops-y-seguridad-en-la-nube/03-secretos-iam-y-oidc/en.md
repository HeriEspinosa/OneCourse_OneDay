---
title: Eliminating static secrets, least-privilege IAM and OIDC federation
slug: secrets-iam-and-oidc-federation
objective: Detect static secrets, dangerous wildcards and missing least-privilege conditions by auditing IAM policies and CI configs.
minutes: 45
---

## Why static cloud credentials fail

Storing long-lived IAM keys (`AKIA...`) inside CI secrets or `.env` files turns any single leak into persistent cloud account compromise. Those keys never expire on their own, spread across environments and erase accountability because multiple pipelines share the same machine user.

## Workload identity federation with OIDC in CI/CD

With **Workload Identity Federation (OIDC)**, your pipeline stores zero cloud credentials. When a job declares `permissions: id-token: write`, GitHub Actions issues a short-lived signed JWT carrying verifiable claims (`iss`, `aud` and `sub`). The cloud token service (AWS STS, GCP Workload Identity or Azure Federated Credentials) verifies the signature against the OIDC provider and returns temporary credentials lasting 15 to 60 minutes.

| Dimension | Static IAM key in CI | OIDC federation with temporary role |
|---|---|---|
| **Lifetime** | Indefinite until manual rotation | Minutes (15–60 min), automatic expiry |
| **Secret storage** | Requires storing private key in CI | Zero cloud secrets stored |
| **Deployment scope** | Any workflow accessing the secret | Locked to the `sub` claim (repo + branch or environment) |
| **Audit trail** | Generic machine user | Session bound to repository, commit and workflow |

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:acme/payments:environment:production"
        }
      }
    }
  ]
}
```

## Auditable least privilege in IAM policies

Least privilege must be verified as code on every Pull Request before deployment. Four patterns drive most cloud account takeovers:

- **Full wildcards (`Action: "*"` + `Resource: "*"` on `Allow`):** grant unrestricted administrative control across the account.
- **Unscoped privilege-escalation actions:** permissions such as `iam:*`, `iam:PassRole`, `iam:AttachRolePolicy`, `iam:PutRolePolicy` or `sts:AssumeRole` on `Resource: "*"` or without a `Condition` block let an attacker mint an admin role.
- **Confusing `Deny` guardrails with excessive grants:** an `Effect: "Deny"` statement with `Action: "*"` and a condition (such as enforcing TLS via `aws:SecureTransport: false`) is a defensive guardrail, not a flaw.
- **Inherited CI permissions:** omitting `permissions` or setting `write-all` gives `GITHUB_TOKEN` unnecessary write access across the repository.

## Layered defense against leaked secrets

Preventing leaks combines three layers: automated secret scanning (`AKIA...`, `ghp_`/`github_pat_` tokens, `PRIVATE KEY` headers) in pre-commit and CI, replacing static cloud credentials with OIDC federation, and centralizing third-party credentials that still lack OIDC in Secrets Manager or Vault with automatic rotation.

## Common antipatterns

- ✗ **Using `StringLike` with `sub: "repo:my-org/*"` in an OIDC trust policy** → ✓ Enforce `StringEquals` on a protected environment (`repo:org/app:environment:production`).
- ✗ **Granting `iam:PassRole` on `*` without `iam:PassedToService`** → ✓ Scope to the exact role ARN and require the target service condition.
- ✗ **Hardcoding tokens in workflow `env:` for quick debugging** → ✓ Inject only ephemeral OIDC sessions or managed secrets with push protection enabled.

:::callout[A wildcard in the sub claim opens your cloud to everyone]{type="warning"}
Omitting the `sub` condition in an OIDC trust policy lets any public GitHub repository assume your production role. Even `repo:my-org/*` authorizes experimental branches and unapproved Pull Requests.
:::
