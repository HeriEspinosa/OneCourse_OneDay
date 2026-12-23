---
title: Multi-account governance, tagging and cost in IaC
slug: governance-and-cost
objective: Structure infrastructure as code for many teams with separate accounts, guardrails, mandatory tagging, and cost control.
minutes: 50
---

## The real-world situation

Elisa runs the platform at the payments SaaS, which has grown in one year from one product team to twelve. Everything lives in a single AWS account. Each team copies whichever modules look useful, some create resources in regions nobody approved and, last month, one team's load test exhausted the connection limit of a shared database and affected real payments.

The cloud bill has grown 40% in two quarters, and finance asks who owns each line item. Elisa finds that 35% of the spend sits in untagged resources and that nobody sees a change's cost impact until the bill arrives. Teams need to be able to create their own infrastructure autonomously, but within limits nobody can bypass and with cost visible before applying.

## The concept

**Accounts as a boundary.** In AWS, the strongest isolation boundary is the account. With **AWS Organizations**, each team and environment gets its own account, grouped into organizational units (for example `workloads/prod`, `workloads/nonprod`, `sandbox`). A failure, a quota overrun or a compromised credential stays contained in one account. Account creation is automated with an IaC module (*account vending*) that delivers each account with networking, roles, audit logging and a budget already configured.

**Guardrails nobody can bypass.** **Service Control Policies** (SCPs) limit what any identity in an account can do, even with administrator permissions: deny unapproved regions, prevent disabling CloudTrail or leaving the organization, or require encryption. Unlike pipeline policies, they also protect against changes made from the console.

**Mandatory tagging.** Without tags there is no cost attribution and no ownership. The AWS provider's `default_tags` block applies common tags to every resource in the root module, and organization *tag policies* plus plan policies reject resources missing `owner`, `cost-center` or `environment`.

```hcl
provider "aws" {
  region = "eu-west-1"
  default_tags {
    tags = {
      owner       = "team-checkout"
      cost-center = "cc-1042"
      environment = "prod"
      managed-by  = "opentofu"
    }
  }
}
```

**Cost visible before applying.** Tools such as Infracost compute the monthly cost difference of the plan on every PR. Combined with per-account **budgets** and alerts, they turn cost into one more review input, just like security.

**Modules as a product.** An internal registry of modules versioned with SemVer, owners defined in `CODEOWNERS`, and a catalog of "golden paths" (an API with its database, a queue with its worker) let teams serve themselves without reinventing or copying. The choice between Terraform (BSL license, from HashiCorp, now part of IBM) and OpenTofu (MPL 2.0, under the Linux Foundation) is made at the organization level and documented.

| Need | Mechanism | Where it acts |
|---|---|---|
| Isolate failures and permissions | One account per team and environment | AWS Organizations |
| Inviolable limits | SCPs | The AWS API, including from the console |
| Attribute cost and ownership | `default_tags`, *tag policies* and plan policies | Code, organization and PR |
| See cost before applying | Cost estimation on the PR and budgets | PR and account |
| Autonomy without copies | Module registry and golden paths | Repositories and catalog |

## Worked example

Elisa starts with the structure. The organizational units are created along with an *account vending* module: each team requests its account with a five-line PR and, within 20 minutes, receives `dev` and `prod` accounts with a VPC, OIDC roles for its pipeline, centralized CloudTrail and a budget with alerts at 80% and 100%. Within three weeks all twelve teams are migrated; the shared database is split, and one team's load test can no longer affect another.

Next come three SCPs: only `eu-west-1` and `eu-central-1` are allowed, and nobody can disable CloudTrail or leave the organization. `default_tags` goes into the root module template, along with a plan policy that rejects resources without `owner` or `cost-center`. Within two months, untagged spend drops from 35% to 3%.

Finally, cost estimation is integrated into PRs. In the first week, a team proposes a `db.r6g.4xlarge` database for a new service: the PR shows `+1840 USD/month`. After reviewing metrics from the test version, the team chooses an instance two sizes smaller at `+460 USD/month`, enough for the expected traffic, and schedules a sizing review in three months.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| A single account for every team and environment | One failure or credential affects everything | One account per team and environment |
| Relying only on pipeline policies | Console changes bypass them | SCPs as an inviolable limit |
| Optional tags | Unattributed spend and resources with no owner | `default_tags` and rejection of untagged resources |
| Discovering cost on the bill | Expensive decisions without review | Cost estimation on every PR and budgets |
| Every team copies and edits modules | Drift, repeated vulnerabilities and duplicated work | A registry of versioned modules with owners |
| Creating accounts by hand | Inconsistent configuration and unaudited accounts | Automated *account vending* with IaC |

## Professional judgment

Scaling infrastructure as code is above all a governance problem: giving teams autonomy without losing control. The key is placing limits where they do not depend on goodwill. SCPs and account structure define what can never happen; modules and golden paths make the right thing the easiest; plan policies catch what slips through.

Make cost a review criterion, not a surprise. A number on the PR changes conversations: teams choose sizes with data, and finance can attribute each line item to an owner.

Treat shared modules as a product with internal users: semantic versions, change notes, deprecation warnings and a support channel. A module with no owner ends up copied in twelve different places.

## Checklist

- [ ] Every team and environment has its own account created with an IaC module.
- [ ] SCPs limit regions and protect auditing across the organization.
- [ ] Every resource carries owner, cost center and environment tags.
- [ ] Every PR shows the monthly cost difference, and every account has a budget and alerts.
- [ ] Shared modules are published with versions and defined owners.

:::callout[Key idea]{type="key"}
To scale IaC across many teams, isolate with accounts, set inviolable limits with SCPs, require tags to attribute cost, show cost on every PR, and offer versioned modules as an internal product.
:::
