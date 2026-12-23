---
title: Secure CI/CD with GitHub Actions
slug: secure-ci-cd-github-actions
objective: Design a GitHub Actions pipeline with least privilege, actions pinned by SHA and a protected deployment.
minutes: 50
---

## The real-world situation

A fintech's open source project receives Pull Requests from strangers and deploys to production from `main`. Its pipeline references third-party actions by tag, the workflow token has write permissions in every job, and the cloud is reached with an access key stored two years ago. After reading about several supply chain attacks on GitHub Actions, management asks you to harden the pipeline without slowing delivery.

## The concept

**Continuous integration and delivery.** **CI** automatically runs lint, types, tests, and build on every push or Pull Request, so nobody merges broken code. **CD** publishes automatically and repeatably whatever reaches `main` and passes everything.

In GitHub Actions, a **workflow** is a YAML file in `.github/workflows/`. It has **triggers** (`on`), **jobs** that run on clean machines (`runs-on`), and **steps** that run commands or reusable **actions**:

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<40-character-SHA> # vX.Y.Z
      - uses: actions/setup-node@<SHA> # vX.Y.Z
        with: { node-version: 24 }
      - run: npm ci
      - run: npm run lint && npm run typecheck && npm test
```

**The pipeline is also attack surface.** A workflow has access to your code, your secrets, and production. GitHub's security hardening guides stress five measures:

1. **Pin third-party actions by full SHA.** A tag like `@v4` can be moved to another commit. In March 2025, the tags of the `tj-actions/changed-files` action were repointed to malicious code that dumped secrets into the logs of thousands of repositories. The SHA is immutable, and Dependabot keeps it up to date. Organizations can **require** SHA pinning through their allowed actions policy.
2. **Lock transitive dependencies too.** A composite action can call others by tag. Since October 2026, the `.github/workflows/actions.lock` lockfile, generated with the `gh actions-lock` extension, pins direct and transitive dependencies by commit, and Dependabot updates it. The lockfile guarantees what runs, not that it is safe: every change gets reviewed.
3. **Least privilege for `GITHUB_TOKEN`.** Declare `permissions: contents: read` at the workflow level and grant write access only to the job that needs it.
4. **Beware of `pull_request_target`.** It runs with the base repository's secrets. If it also checks out the PR code from a fork, a stranger runs their code with your secrets. For tests, use `pull_request`, which gets no secrets on forks.
5. **Protected deployment.** The deployment job uses an **environment** (`production`) with required reviewers and, for the cloud, **OIDC** (`id-token: write`) instead of long-lived keys: the provider issues credentials that last minutes, limited to that repository, branch, and environment. A **provenance attestation** (`actions/attest-build-provenance`) lets you verify which commit and workflow produced each image.

## Worked example

**Step 1. Inventory.** The actions in use are listed: 14 third-party ones, 9 referenced by tag and 2 by branch.

**Step 2. Pin and lock.** All of them move to SHAs with a version comment. `actions.lock` is generated, its verification is added as a CI step, and Dependabot is enabled for github-actions.

**Step 3. Permissions.** The workflow declares `contents: read`, and only the release job gets `contents: write`.

**Step 4. Forks.** Tests use `pull_request` with mocked services. `pull_request_target` disappears from the repository.

**Step 5. Deployment.** The two-year-old key is revoked. The deployment job uses OIDC with a role limited to `main` and the `production` environment, which requires two people's approval, and each image is published with its attestation.

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Actions by tag or branch | `uses: org/action@v3` or `@main` | Full SHA, lockfile, and Dependabot |
| A token with global write permissions | No `permissions` block | `contents: read`, widened per job |
| `pull_request_target` with a PR checkout | Secrets within reach of forks | `pull_request` for tests |
| Long-lived cloud keys | Secrets that never expire | OIDC with scoped roles |
| `echo` of secrets or transformations | Secrets revealed in logs | Never print or transform them |
| Deployment without approval | Any push reaches production | An environment with reviewers |

## Professional judgment

- **Treat the pipeline like production.** It holds the same credentials and deserves the same care.
- **Immutable and up to date.** Pinning without updating freezes vulnerabilities; updating without pinning opens the door to attacks.
- **Ephemeral credentials.** What does not exist cannot be stolen.
- **Traceability.** You should be able to answer which commit and workflow produced what runs in production.

## Checklist

- [ ] Third-party actions are pinned by SHA, and the lockfile exists.
- [ ] Dependabot updates the actions and the lockfile.
- [ ] The workflow declares least privilege.
- [ ] Fork PRs are tested with `pull_request`, without secrets.
- [ ] Deployment uses an environment with reviewers and OIDC.
- [ ] Published images have a provenance attestation.

:::callout[Key idea]{type="key"}
A secure pipeline runs only immutable, reviewed code, with least privilege, without exposing secrets to external code, and with short-lived credentials to deploy. Speed comes from automation; trust comes from being able to verify every step.
:::
