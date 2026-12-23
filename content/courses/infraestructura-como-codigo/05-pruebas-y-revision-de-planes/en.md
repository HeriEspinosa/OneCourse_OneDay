---
title: Infrastructure testing and automated plan review
slug: testing-and-plan-review
objective: Validate infrastructure with tofu test, checks, and automated plan review before applying changes to production.
minutes: 50
---

## The real-world situation

Mateo maintains the shared modules six teams use at the payments SaaS. The pipeline only runs `fmt` and `validate`, so it confirms the code is syntactically correct, not that it does what it should. A change to the `vpc` module to add a fourth zone miscalculated the CIDR ranges: in `staging`, two private subnets overlapped and the plan failed halfway through `apply`, leaving the network half-built for an hour.

A week later, another team updated the queues module, and the production plan included, among 140 lines, the replacement of a bucket holding 2 TB of invoices. Nobody saw it in review. The data team stopped it after receiving the policy change alert. Mateo needs errors to surface in the PR, automatically, and no dangerous plan to depend on someone carefully reading 140 lines.

## The concept

Infrastructure as code is tested in layers, from cheapest to most expensive:

| Layer | What it checks | Tool | Cost |
|---|---|---|---|
| Static | Formatting, syntax, known bad practices | `fmt`, `validate`, TFLint, Trivy | Seconds |
| Module unit tests | That the logic produces the expected resources | `tofu test` / `terraform test` with `command = plan` and mocked providers | Seconds, no cloud |
| Integration tests | That resources are really created and work | `tofu test` with `command = apply` in a test account | Minutes and some cost |
| Plan review | That the specific change is safe | Policies on `tfplan.json` and an automatic summary | Seconds per PR |
| Continuous checks | That infrastructure stays healthy after applying | `check` blocks and `postcondition` | On every plan |

Native tests live in `.tftest.hcl` files next to the module. Each `run` block executes a `plan` or `apply` with specific variables and evaluates assertions; **mocked providers** (`mock_provider`) let you test the logic without credentials or real resources:

```hcl
mock_provider "aws" {}

run "four_private_subnets" {
  command = plan
  variables {
    cidr_block = "10.20.0.0/16"
    zones      = ["a", "b", "c", "d"]
  }
  assert {
    condition     = length(aws_subnet.private) == 4
    error_message = "There must be one private subnet per zone."
  }
}
```

**Automated plan review** reads the JSON produced by `tofu show -json` and classifies each `resource_changes` entry by its actions: `["create"]` is an addition, `["update"]` a change, `["delete"]` a deletion, and `["delete","create"]` or `["create","delete"]` a **replacement**. Replacing a database or volume amounts to losing its data, so the review must block it unless explicitly approved. Finally, `check` blocks express conditions that must always hold (for example, that a certificate does not expire within 30 days) and warn on every plan without blocking it.

## Worked example

Mateo starts with the `vpc` module. A test file gets three cases: three zones, four zones, and an invalid input with a `/28` CIDR, too small, which must fail validation. An assertion checks that no subnet range overlaps another. The four-zone test fails immediately and reproduces the `staging` error in 4 seconds, without touching AWS. After fixing the calculation with `cidrsubnet`, the test passes.

Next comes an integration test that runs every night in a test account: it creates the VPC with `command = apply`, checks that route tables reach the NAT gateway, and destroys everything at the end. It takes about 6 minutes and costs a few cents a day.

Finally, an automatic plan reviewer joins the pipeline. For every PR it posts a summary such as `3 to add, 1 to change, 0 to destroy, 0 to replace` and blocks the PR on any deletion or replacement of the protected types: `aws_db_instance`, `aws_s3_bucket` and `aws_ebs_volume`. When the queues team again proposes a change that replaces the invoices bucket, the PR fails with `protected_replace: aws_s3_bucket.invoices`, and the team discovers the bucket name had been changed, an attribute that forces replacement.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Treating `validate` as a test | It only checks syntax, not behavior | Tests with `tofu test` and assertions |
| Testing modules only by applying them in `staging` | Errors show up late and leave half-built resources | Unit tests with mocked providers on every PR |
| Integration tests in the production account | Risk of affecting real resources | An isolated test account with automatic teardown |
| Reviewing long plans by eye | A critical replacement goes unnoticed | An automatic summary and blocking of protected types |
| Treating a replacement as a normal change | Data loss on databases or volumes | Classify `delete`+`create` as a replacement and require approval |
| Leaving test resources behind | Accumulating costs and messy accounts | Automatic cleanup at the end of every run |

## Professional judgment

Test modules like any other shared software: every rule you care about should be written as an assertion, and every bug found in an environment should become a test that would have caught it. Tests with mocked providers are fast and free, so there is no excuse not to run them on every PR.

Save integration tests for what only the cloud can verify, such as permissions, routing or connectivity, and run them in isolated accounts with guaranteed cleanup.

Above all, do not let production safety depend on human attention. People are good at judging a change's intent; machines are better at counting deletions across 140 lines. Combine both: the automatic summary guides the review, and blocking protected types ensures the irreversible never passes without an explicit decision.

## Checklist

- [ ] Every shared module has `.tftest.hcl` tests that run on every PR.
- [ ] Unit tests use mocked providers and need no credentials.
- [ ] Integration tests run in an isolated account and destroy what they create.
- [ ] The pipeline posts a plan summary with additions, changes, deletions and replacements.
- [ ] Deletions and replacements of data resources are blocked unless explicitly approved.

:::callout[Key idea]{type="key"}
Test infrastructure in layers: static analysis, `tofu test` with mocked providers, integration in an isolated account, and automated plan review. A replacement is a deletion: block it on resources that hold data.
:::
