---
title: Eliminating static secrets, least-privilege IAM and OIDC federation
slug: secrets-iam-and-oidc-federation
objective: Detect static secrets, dangerous wildcards and missing least-privilege conditions by auditing IAM policies and CI configs.
minutes: 50
---

## The real-world situation

Mónica joins a logistics company as a cloud security engineer. In the first week, a secret scanning tool finds 23 long-lived AWS access keys: fourteen stored as repository secrets to deploy from GitHub Actions, six in server environment variables and three in the Git history of old projects. The oldest is four years old and belongs to an IAM user with the `AdministratorAccess` policy.

Reviewing the policies reveals more: roles with `"Action": "*"` on `"Resource": "*"`, unrestricted `iam:PassRole` permissions and *workflows* with `permissions: write-all`. Anyone who obtains one of those keys, or manages to run code in CI, controls the whole account. Mónica needs to reduce that risk without blocking teams that deploy several times a day.

## The concept

**The problem with static secrets.** A long-lived key is valid until someone revokes it, which is often never. It gets copied, leaks into logs, ends up in a public repository or on the laptop of someone who leaves the company. The more keys and the longer they live, the larger the attack surface.

**OIDC federation.** Instead of storing keys, the CI provider proves its identity. GitHub Actions issues, for each run, a signed OIDC token with *claims* such as the repository, branch or environment. AWS (or Azure, or Google Cloud) validates that token against a configured identity provider and hands out **temporary credentials** that expire in an hour or less. There is nothing to store or rotate.

Security depends on the role **trust policy**. It must require the right audience (`aud` equal to `sts.amazonaws.com`) and restrict the `sub` claim to what should actually deploy:

| Allowed `sub` value | Who can assume the role |
|---|---|
| `repo:acme/payments:environment:production` | Only that repository's production environment |
| `repo:acme/payments:ref:refs/heads/main` | Any *workflow* of that repository on `main` |
| `repo:acme/*` | Any repository in the organization, including a brand-new one |
| `*` or no condition | Any GitHub repository in the world |

**Least privilege in IAM.** Each identity gets only the actions and resources it needs. Wildcards in actions or resources are a red flag, and some actions allow **privilege escalation** even if they look harmless: unrestricted `iam:PassRole`, `iam:AttachRolePolicy`, `iam:PutRolePolicy` or `sts:AssumeRole` let someone obtain more permissions than assigned. **Conditions** (for example, `iam:PassedToService`) and **permission boundaries** limit what can be done even with those actions.

**CI token permissions.** In GitHub Actions, `permissions` controls what the `GITHUB_TOKEN` can do. The safe choice is to declare the minimum in each *workflow*: `contents: read` and, when using OIDC, `id-token: write`. Leaving it undeclared or as `write-all` gives the *pipeline* code the ability to modify the repository.

**Detection and blocking.** Secret scanning with push protection blocks keys before they reach the repository, and secrets that must exist (for example, database passwords) live in a secrets manager with automatic rotation.

## Worked example

Mónica starts with the 14 CI keys. In AWS, Mónica sets up the GitHub OIDC provider and one role per service and environment. The trust policy of the payments deployment role requires `aud` equal to `sts.amazonaws.com` and `sub` equal to `repo:acme/payments:environment:production`, and the GitHub `production` environment requires approval. The *workflow* declares `permissions: { contents: read, id-token: write }`. After migrating each service, the old key is deactivated, watched for a week and deleted.

Next come the policies. `"Action": "*"` is replaced by the actions the deployment actually uses, obtained from the last 90 days of access analysis, and resources are limited to the service ARNs. `iam:PassRole` stays, but only for the service task role and with the condition `iam:PassedToService` equal to `ecs-tasks.amazonaws.com`.

To keep it from happening again, the audit is automated: a CI step reviews policies and *workflows* before merge and fails if it finds admin wildcards, unscoped escalation actions, broad token permissions, a weak `sub` or a key pattern in environment variables. Push protection for secrets is enabled across the organization. Three months later, zero long-lived keys remain in CI.

## Common mistakes and anti-patterns

| Mistake | Consequence | Alternative |
|---|---|---|
| Long-lived keys in CI secrets | One leak grants indefinite access | OIDC federation with temporary credentials |
| Wildcard `sub` or no condition | Any repository can assume the role | `sub` pinned to repository and environment |
| `"Action": "*"` on `"Resource": "*"` | Full control of the account | Specific actions and resources |
| `iam:PassRole` without conditions | Privilege escalation | Specific resource and `iam:PassedToService` |
| Undeclared `permissions` or `write-all` | CI code can modify the repository | Explicit minimum per *workflow* |

## Professional judgment

The best secret is the one that does not exist. Before asking how to store or rotate a key, ask whether you can replace it with a federated identity and temporary credentials. For the secrets that remain, a manager with automatic rotation and audited access.

Review trust as much as permissions. A role with minimal permissions that anyone can assume is as dangerous as one with excessive permissions. The condition on `sub` is the line between "my production pipeline" and "any repository".

Make least privilege automatic. Nobody maintains hundreds of policies by hand: access analysis to trim, auditing in CI to block regressions and documented exceptions with an expiry date.

## Checklist

- [ ] CI stores no long-lived keys: it uses OIDC federation.
- [ ] Trust policies require `aud` and restrict `sub` to repository and environment.
- [ ] No policy combines action and resource wildcards.
- [ ] Escalation actions are scoped by resource and condition.
- [ ] *Workflows* declare minimal `permissions` and push protection for secrets is on.

:::callout[Key idea]{type="key"}
Replace static keys with federated identities and temporary credentials, restrict in the trust policy who can assume each role, trim permissions to what is used and automate the audit so least privilege does not depend on anyone's memory.
:::
