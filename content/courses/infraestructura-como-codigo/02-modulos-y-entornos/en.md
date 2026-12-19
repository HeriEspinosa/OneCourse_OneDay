---
title: Composable modules and environment isolation
slug: modules-and-environments
objective: Design reusable modules with input validations, pinned versions and isolated per-environment states to limit blast radius.
minutes: 45
---

## Clean contracts: root module versus child module

A **root module** is the entry directory where you run `init`, `plan`, and `apply`: it owns the `backend`, declares `provider` blocks, and composes services for a specific environment. A **child module** is a reusable building block (`modules/rds-postgres`, `modules/vpc`) with a narrow, stable contract: `variables.tf` (inputs), `outputs.tf` (exported values), and `versions.tf` (`required_providers` constraints only—never `provider` or `backend` blocks).

Group resources that share a **lifecycle**: an RDS database with its subnet group, parameter group, and KMS key forms a cohesive unit. Avoid thin 1:1 wrappers that merely mirror thirty resource arguments, as well as monolith modules that tangle networking, databases, and application workloads together.

## Early validation and version pinning

Misconfigurations should fail during `plan`, never halfway through an `apply`. Prefer explicit `object` types with `optional` attributes over `any`, and add `validation` blocks (since OpenTofu 1.9+ and Terraform 1.9+, conditions can reference other variables and locals) plus `precondition` checks inside `lifecycle`.

```hcl
variable "environment" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "environment must be dev, staging, or prod."
  }
}

variable "backup_retention_days" {
  type    = number
  default = 7
  validation {
    condition     = var.environment != "prod" || var.backup_retention_days >= 14
    error_message = "Production requires at least 14 days of backup retention."
  }
}
```

Pin dependencies at two layers:
- **Providers:** constrain compatible ranges in `required_providers` (`~> 5.80`) and **always commit `.terraform.lock.hcl`** in the root module. On mixed teams (macOS ARM laptops plus Linux x86 CI), record checksums for both targets via `tofu providers lock -platform=linux_amd64 -platform=darwin_arm64`.
- **External modules:** pin an immutable registry version or Git commit SHA (`?ref=<sha>`), never a moving branch like `?ref=main`.

## Separate states versus shared workspaces

Isolating environments through **separate root directories and state files** (`envs/dev`, `envs/staging`, `envs/prod`) outperforms CLI workspaces (`workspace select`) for production fleets:

| Criterion | Separate directories and states | Shared CLI workspaces |
|---|---|---|
| Blast radius | Scoped to one environment and layer | Shared backend and root codebase |
| AWS account / IAM boundary | Distinct account and role per environment | Shared `backend` block and baseline credentials |
| Progressive version rollout | Test `v1.4.0` in `dev` before promoting `prod` | All environments track the same code immediately |
| Operator error risk | Explicit directory path and branch | Easy to apply against the wrong active workspace |
| Recommended use | `dev`, `staging`, `prod` and stateful tiers | Short-lived identical preview environments in one non-prod account |

## Common antipatterns

- `✗` Declaring `provider "aws" {}` inside a child module → `✓` Pass providers explicitly from the root via `providers = { aws = aws.replica }`, preserving `for_each` and multi-region composability.
- `✗` Ignoring `.terraform.lock.hcl` in `.gitignore` → `✓` Commit the lock file so every runner verifies identical SHA-256 provider binaries.
- `✗` Keeping VPC, RDS, and microservices in one giant state → `✓` Split by rate of change (`network/`, `data/`, `app/`).

:::callout[Split by layers to shrink blast radius]{type="key"}
Separating slow-moving foundational tiers (networking and databases) from fast-moving application stacks ensures routine deploys never lock or endanger production data state.
:::
