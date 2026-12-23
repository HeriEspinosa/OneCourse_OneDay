---
title: Safe refactors with moved, import and removed
slug: safe-refactors-and-recovery
objective: Refactor critical production resources using moved, import and removed blocks without destroying data or causing downtime.
minutes: 50
---

## The real-world situation

Lorena reviews a seemingly harmless PR: a colleague has moved the orders database, `aws_db_instance.orders[0]`, into a new module and switched from `count` to `for_each` to support several databases. The code is cleaner and the formatting checks pass. But the plan summary reads `1 to add, 0 to change, 1 to destroy`. Had someone approved in a hurry, OpenTofu would have deleted the production database holding 600 GB of orders to create an empty one.

On top of that, the data team created a read replica from the console months ago that is not in the code, and management wants the databases split into their own state so daily application deployments no longer share a lock with the data. Lorena needs to perform three delicate operations on production without touching a single byte of data.

## The concept

Terraform and OpenTofu identify each resource by its **address in the state**. If you change that address (renaming the block, moving it into a module or switching from `count` to `for_each`), the engine does not guess your intent: it sees one resource disappear from the code and a new one appear, and plans to **destroy one and create the other**. This used to be handled with imperative commands (`state mv`, `state rm`, `import`) run by hand, with no review and no repeatability across environments. Today state surgery is **declarative**, reviewable in a PR and verifiable in the plan.

| Block | Purpose | Effect on AWS | Expected plan summary | Replaces |
|---|---|---|---|---|
| `moved` | Rename, modularize or switch from `count` to `for_each` | None | `has moved to` and `0 to destroy` | `state mv` |
| `import` | Bring an existing resource into the state | Read-only if the HCL matches | `1 to import, 0 to destroy` | CLI `import` |
| `removed` | Take a resource out of the state without deleting it | None with `destroy = false` | `will be forgotten` and `0 to destroy` | `state rm` |

```hcl
moved {
  from = aws_db_instance.orders[0]
  to   = module.database.aws_db_instance.this["orders"]
}

import {
  to = module.database.aws_db_instance.replica["orders-ro"]
  id = "orders-prod-ro-01"
}

removed {
  from = aws_db_instance.legacy_orders
  lifecycle {
    destroy = false
  }
}
```

`moved` only works within a single state. To **move a resource between states**, combine `removed` in the source and `import` in the destination, in that order and with checks in between. As a safety net, resources holding data carry `lifecycle { prevent_destroy = true }`, which fails any plan that tries to delete them; in OpenTofu 1.12 that value can be dynamic, for example enabled only in production. For stateless resources whose replacement is unavoidable, `create_before_destroy` prevents outages.

## Worked example

Lorena starts with the module refactor. The `moved` block from `aws_db_instance.orders[0]` to `module.database.aws_db_instance.this["orders"]` is added, and the plan runs in `dev`, `staging` and `prod`. All three show `has moved to` and `0 to destroy`. Only then is the PR approved.

Next comes adopting the console-created replica. Its HCL goes into the module along with an `import` block holding the real identifier. The first plan shows `# forces replacement` because the code declares an instance class different from the real one. The attribute is aligned with what exists in AWS, the plan runs again and shows `1 to import, 0 to add, 0 to change, 0 to destroy`.

Finally, the data is split into a `data/` state in four steps:

1. **Safety nets:** check the latest RDS snapshot, state bucket versioning, and `prevent_destroy = true` on both databases.
2. **Dry-run destination:** write the HCL and `import` blocks in `data/`, and run only `plan` until it shows `2 to import, 0 to destroy`.
3. **Detach the source:** in `app/`, delete the `resource` blocks and add `removed` with `destroy = false`; the plan shows `will be forgotten`, and it is applied.
4. **Adopt in the destination:** apply the `import` in `data/` and, once every environment is reconciled, remove the temporary blocks in a cleanup PR.

Throughout the process, the database keeps serving orders normally. From then on, application deployments no longer wait on the data state's lock.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Renaming or modularizing without `moved` | The plan destroys and recreates the resource | One `moved` block per address change |
| `state mv` and `state rm` from a laptop | Unreviewed changes with no repeatability across environments | Declarative blocks reviewed in a PR |
| `removed` without `destroy = false` | The resource is actually deleted in the cloud | Always declare the intent in `lifecycle` |
| Importing without aligning immutable attributes | The plan forces a replacement | Adjust the HCL until `0 to destroy` |
| Two states managing the same resource | Conflicting changes and possible deletion | Detach from the source before adopting in the destination |
| Approving without reading the summary line | An unexpected `destroy` goes unnoticed | A policy that blocks deletion of data resources |

## Professional judgment

In a pure refactor, the only acceptable plan result is that nothing changes in the cloud. If the summary shows any `destroy` or `replace` on a resource with data, the refactor is not done, however clean the code looks.

Order operations so each step stays reversible until the last moment: safety nets first, then a dry-run check, then detach without deleting, and finally adopt. And let automatic policies be the last line of defense: a deletion block on databases and volumes is worth more than any warning in a document.

Finally, clean up. `moved`, `import` and `removed` blocks have done their job once applied in every environment; keeping them forever confuses whoever comes next.

## Checklist

- [ ] Every change to a resource's address comes with its `moved` block.
- [ ] Resources created outside the code are adopted with `import` until `0 to destroy`.
- [ ] `removed` always declares `destroy = false` when the resource must keep existing.
- [ ] Data resources have `prevent_destroy` and a verified snapshot before refactoring.
- [ ] I read the plan summary line in every environment before approving.

:::callout[Key idea]{type="key"}
A state refactor must not touch the cloud: `moved` changes addresses, `import` adopts what exists, and `removed` with `destroy = false` detaches without deleting. If the plan shows a `destroy` on data, stop the PR.
:::
