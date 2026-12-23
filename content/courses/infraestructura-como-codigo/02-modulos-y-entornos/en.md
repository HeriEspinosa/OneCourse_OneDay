---
title: Composable modules and environment isolation
slug: modules-and-environments
objective: Design reusable modules with input validations, pinned versions and isolated per-environment states to limit blast radius.
minutes: 50
---

## The real-world situation

Irene inherits the payments SaaS infrastructure code. There are three nearly identical folders for `dev`, `staging` and `prod`, copied and edited by hand for two years: in one, the database keeps 7 days of backups; in another, 1; nobody knows which is right. On top of that, every environment points to the shared `vpc` module with `?ref=main`, so a change merged on a Thursday afternoon reached production without anyone planning it and changed the route tables.

To make matters worse, `.terraform.lock.hcl` is in `.gitignore`. One Monday, the CI pipeline downloads a new minor version of the AWS provider, and the production plan shows changes on 40 resources nobody has touched. Irene needs modules with clear contracts, pinned versions and truly isolated environments.

## The concept

**Root module and child module.** The **root module** is the directory where `init`, `plan` and `apply` run: it declares the backend, configures providers and composes an environment's services. A **child module** is a reusable unit (`modules/rds-postgres`, `modules/vpc`) with a minimal, stable interface: `variables.tf`, `outputs.tf` and `versions.tf` with `required_providers`, never with `provider` or `backend` blocks. Group resources that share a **lifecycle**: a database with its *subnet group*, *parameter group* and KMS key is a good abstraction; a single-resource wrapper with thirty variables is not.

**Early validation.** Errors must fail at `plan`, not halfway through an `apply`. Use explicit types (`object` with `optional` attributes) instead of `any`, `validation` blocks (which since 1.9 can refer to other variables), and `precondition`/`postcondition` in `lifecycle`. Terraform 1.15 also added a formal mechanism to mark variables and outputs as deprecated, useful for evolving modules without breaking their callers.

```hcl
variable "environment" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be dev, staging or prod."
  }
}

variable "backup_retention_days" {
  type    = number
  default = 7
  validation {
    condition     = var.environment != "prod" || var.backup_retention_days >= 14
    error_message = "In prod the minimum retention is 14 days."
  }
}
```

**Versions pinned at two levels.** For providers, constrain ranges in `required_providers` (for example `~> 6.0` for AWS) and always commit `.terraform.lock.hcl`, which stores the verified hashes of each binary; in teams with macOS ARM and Linux CI, record both platforms with `tofu providers lock -platform=linux_amd64 -platform=darwin_arm64`. For modules, point to a registry version or a commit SHA, never a moving branch.

**Isolated environments.** Separating environments by root directories and distinct states beats CLI *workspaces* in production:

| Criterion | Separate directories and states | CLI workspaces |
|---|---|---|
| Blast radius | Limited to the environment and layer | Shared root code and backend |
| AWS account and role | Different per environment | Same base credentials |
| Version promotion | `v1.4.0` in `dev` first, then `prod` | Everyone sees the same code at once |
| Human risk | Explicit by path | High if you forget the active workspace |

## Worked example

Irene starts by comparing the three folders and documenting the real differences: only instance size, backup retention, number of zones and domains vary. From that comes a `modules/rds-postgres` module with typed variables and validations, such as the minimum retention in production, published as `v1.0.0`.

The repository is reorganized into `envs/dev`, `envs/staging` and `envs/prod`, and each environment is split into three layers with different rates of change: `network`, `data` and `app`. That makes 3 × 3 = 9 states, each with its own key in the bucket and its own AWS role per account. An application-layer `apply` can no longer touch the production network.

Next, `.terraform.lock.hcl` is committed with hashes for the team's two platforms, and the AWS provider is pinned to `~> 6.0`. Plans become stable again: they only show what someone actually changed.

For the next network change, the `vpc` module is published as `v2.1.0`, applied in `dev`, observed for a week, promoted to `staging`, and finally a PR in `envs/prod` changes a single line: the module version. When the correct version is applied, the validation also reveals that `staging` had 1 day of retention and forces a fix.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| `provider` blocks inside child modules | Breaks `for_each` over modules and multi-region deployment | Pass providers with `providers = { aws = aws.replica }` |
| `.terraform.lock.hcl` in `.gitignore` | Different binaries across machines and unexpected plans | Commit the file with hashes for every platform |
| Modules with `?ref=main` | Unplanned changes reach production | Registry versions or commit SHAs |
| A single state for network, data and application | A small error can affect everything | States per layer and per environment |
| `any`-typed variables with no validation | Errors show up halfway through `apply` | Explicit types and `validation` blocks |
| Copying whole folders per environment | Accidental differences that are impossible to audit | One shared module and per-environment values |

## Professional judgment

A good module is designed like a public API: few well-typed inputs, useful outputs, validations that express business rules, and semantic versions that flag breaking changes. If you have to read its internals to use it, the interface is not well designed.

Environment isolation is a blast-radius decision. Ask what is the worst a mistaken `apply` can break in each state, and split until the answer is acceptable. Separating AWS accounts per environment adds a security boundary no code error can cross.

Promotion between environments should be boring: the same module version travels through `dev`, `staging` and `prod`, and the only thing that changes is one reviewed line in a PR.

## Checklist

- [ ] Child modules declare no `provider` or `backend`.
- [ ] Variables have explicit types and validations for critical rules.
- [ ] `.terraform.lock.hcl` is committed with hashes for every platform.
- [ ] External modules are referenced by version or SHA, never by branch.
- [ ] Each environment and layer has its own state and deployment role.

:::callout[Key idea]{type="key"}
Design modules like APIs with validated contracts and pinned versions, and isolate each environment and layer in its own state: a version then travels through `dev`, `staging` and `prod` in a controlled way, and an error never reaches further than necessary.
:::
