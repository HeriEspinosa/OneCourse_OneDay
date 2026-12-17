---
title: Secure CI/CD with GitHub Actions
slug: secure-ci-cd-github-actions
objective: Design a GitHub Actions pipeline with least privilege, actions pinned by SHA and a protected deployment.
minutes: 50
---

## Continuous integration and delivery

- **CI (continuous integration):** every push or Pull Request automatically runs lint, types, tests and build. Nobody merges broken code.
- **CD (continuous delivery or deployment):** whatever reaches `main` and passes everything is released automatically and repeatably.

In GitHub Actions, a **workflow** is a YAML file in `.github/workflows/`. It has **triggers** (`on`), **jobs** that run on clean machines (`runs-on`) and **steps** that run commands or reusable **actions**.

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
      - uses: actions/checkout@<full-40-character-SHA> # vX.Y.Z
      - uses: pnpm/action-setup@<SHA> # vX.Y.Z
      - uses: actions/setup-node@<SHA> # vX.Y.Z
        with: { node-version: 24, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint && pnpm typecheck && pnpm test
```

## The pipeline is attack surface too

A workflow has access to your code, your secrets and your production environment. GitHub's official secure-use guidance insists on:

1. **Pin third-party actions by full SHA.** A tag such as `@v4` can be moved to another commit. In March 2025, the tags of the popular `tj-actions/changed-files` action were repointed to malicious code that dumped secrets into the logs of thousands of repositories. A SHA is immutable; **Dependabot** keeps it up to date.
2. **Least privilege for `GITHUB_TOKEN`.** Declare `permissions: contents: read` at workflow level and grant write access only to the job that needs it.
3. **Beware of `pull_request_target`.** It runs with the base repository's secrets; if it also checks out the code of a PR from a fork, a stranger runs their code with your secrets. For tests use `pull_request`, which does not receive secrets on forks.
4. **Protected deployment.** The deploy job uses an **environment** (`production`) with required reviewers and, for the cloud, **OIDC** instead of long-lived keys.

:::callout[Secrets are never printed]{type="warning"}
GitHub masks secrets in logs, but a transformation (base64, splitting them) reveals them. Never `echo` a secret or pass it to scripts you do not control.
:::
