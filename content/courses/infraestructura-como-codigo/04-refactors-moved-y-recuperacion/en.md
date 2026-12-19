---
title: Safe refactors with moved, import and removed
slug: safe-refactors-and-recovery
objective: Refactor critical production resources using moved, import and removed blocks without destroying data or causing downtime.
minutes: 50
---

## Why a naive refactor wipes production

Terraform and OpenTofu track every managed resource by its **state address** (such as `aws_db_instance.orders`). If you rename the block to `aws_db_instance.primary`, move it inside `module.database`, or migrate from `count` (`[0]`) to `for_each` (`["orders"]`), the engine does not guess your intent: it plans **two unrelated actions**—destroy the old resource and create a new one—wiping your production database.

Teams used to handle this with imperative CLI commands (`state mv`, `state rm`, `import`) run from a laptop without code review or repeatability across `dev`, `staging`, and `prod`. Today, state surgery is **fully declarative** in HCL, reviewable in Pull Requests, and verified during `plan`.

## The three declarative state blocks

| Block | Purpose | AWS API effect | Expected `plan` message | Replaces |
|---|---|---|---|---|
| `moved` | Rename, move into a module, or migrate `count` to `for_each` | None | `has moved to ...` (`0 to destroy`) | `state mv` |
| `import` | Bring an existing live AWS resource under IaC state | Read-only during import (when HCL matches) | `will be imported` (`1 to import, 0 to destroy`) | Imperative `import` |
| `removed` | Detach a resource from state without deleting it (`destroy = false`) | None when `lifecycle { destroy = false }` | `will be forgotten` (`0 to destroy`) | `state rm` |

```hcl
moved {
  from = aws_db_instance.orders[0]
  to   = module.database.aws_db_instance.this["orders"]
}

import {
  to = aws_db_instance.orders_ro
  id = "orders-prod-ro-01"
}

removed {
  from = aws_db_instance.legacy_orders
  lifecycle {
    destroy = false
  }
}
```

## Moving a resource across separate states

When splitting a monolithic state (`app/`) to isolate a database into its own state (`data/`), `moved` is not enough because it operates inside a single state file. Follow this exact sequence:

1. **Verify safety nets first:** confirm fresh RDS snapshots, S3 state bucket versioning, and `lifecycle { prevent_destroy = true }` on stateful resources so any accidental destroy fails the plan immediately.
2. **Dry-run the destination:** author the matching HCL and `import` block in `data/` and run `plan` (without applying) until it reports `1 to import, 0 to add, 0 to change, 0 to destroy`. If `# forces replacement` appears, align immutable attributes such as `identifier` or `engine_version` first.
3. **Detach the source without deleting:** in `app/`, delete the `resource` block and add `removed` with `lifecycle { destroy = false }` (supported in Terraform 1.7+ and OpenTofu 1.7+); confirm `will be forgotten` and apply.
4. **Adopt in the destination:** apply the `import` in `data/`, then remove the temporary `import` and `removed` blocks in a clean-up PR once reconciled across environments. Never leave two states actively managing the same live resource.

For stateless resources where replacement is genuinely required (TLS certificates, launch templates), add `lifecycle { create_before_destroy = true }` to prevent service interruption.

:::callout[Always read the plan summary line]{type="warning"}
During a pure state refactor, the plan summary must show **`0 to destroy`**. If you ever see `1 to add, 0 to change, 1 to destroy` on a database or volume, halt the PR immediately: you are missing a `moved` block, missing `destroy = false` in `removed`, or an immutable attribute disagrees with the live resource.
:::
