---
title: Remote state, native locking and encryption
slug: remote-state-and-locking
objective: Configure an S3 backend with native state locking and client-side encryption to operate declarative infrastructure safely as a team.
minutes: 50
---

## The real-world situation

Hugo works on the platform team of a payments SaaS. For two years, the AWS infrastructure was managed with Terraform from a single person's laptop, with the `terraform.tfstate` file on that disk. When the team grows to four engineers, the trouble starts. One Tuesday, two people run `apply` almost simultaneously from their machines: two duplicate security groups are created, and one of the states never records the new SQS queue.

The following week, an audit finds an old copy of the state in an internal repository. Opening it, the auditor sees in plain text the initial password of the payments database and the Redis connection string, even though both variables were marked `sensitive`. Hugo must put the state in a shared place, protected against concurrent writes and encrypted so that not even someone who can read the bucket can see the secrets.

## The concept

With imperative scripts you describe **how** to run each step. With **Terraform** and **OpenTofu** you declare the **desired end state** in HCL. From the references between resources, the engine builds a **directed acyclic graph** that resolves creation order and parallelizes everything independent. `depends_on` is reserved for hidden dependencies that references do not capture, such as an IAM policy that must exist before another resource assumes it.

Before touching the cloud, the engine compares three sources: the HCL configuration, the **state**, and the current response of the APIs. The plan comes from that difference: create, update in place, replace or destroy.

The **state** maps each HCL address (`aws_db_instance.orders`) to its real identifier in AWS. It is essential and, at the same time, dangerous: it stores attributes as **plain-text JSON**, including values marked `sensitive`, because that flag only hides them in console output. That is why state never goes into Git or lives on a laptop.

| Need | Current solution | Detail |
|---|---|---|
| Shared state | Remote `s3` backend | Private bucket, versioning, public access block and SSE-KMS |
| Prevent concurrent `apply` runs | `use_lockfile = true` | Native locking with S3 conditional writes (Terraform and OpenTofu 1.10+); DynamoDB is no longer needed |
| Hide secrets even from bucket readers | OpenTofu `encryption {}` | Client-side encryption of state and plans before they leave the process |
| Never store certain secrets at all | Ephemeral values and *write-only* arguments | Available in recent Terraform and OpenTofu releases |

```hcl
terraform {
  required_version = ">= 1.10"

  backend "s3" {
    bucket       = "acme-iac-state-prod-eu-west-1"
    key          = "payments/rds/terraform.tfstate"
    region       = "eu-west-1"
    encrypt      = true
    use_lockfile = true
  }
}
```

Server-side encryption (`encrypt = true`) protects AWS disks, but any identity with `s3:GetObject` and access to the KMS key reads the JSON in plain text. OpenTofu's **client-side encryption** closes that gap and also protects saved plan files:

```hcl
terraform {
  encryption {
    key_provider "aws_kms" "state_key" {
      kms_key_id = "alias/opentofu-state-prod"
      region     = "eu-west-1"
      key_spec   = "AES_256"
    }
    method "aes_gcm" "default" {
      keys = key_provider.aws_kms.state_key
    }
    state {
      method   = method.aes_gcm.default
      enforced = true
    }
    plan {
      method   = method.aes_gcm.default
      enforced = true
    }
  }
}
```

## Worked example

Hugo first creates the state bucket with a small bootstrap module: versioning on, public access blocked, SSE-KMS encryption, and a policy that only allows two roles, the `plan` role and the `apply` role. Then the `backend "s3"` block is added with `use_lockfile = true`, and `tofu init -migrate-state` uploads the local state to the bucket. Hugo checks that the laptop no longer keeps a copy and deletes the old copy from the internal repository, rotating the two credentials that appeared in it.

To validate locking, two colleagues run `tofu plan` at the same time: the second gets a lock error naming the run that holds it, instead of writing in parallel. The `.tflock` object appears next to the state and disappears when the run ends.

Finally, the `encryption {}` block is enabled with the KMS key `alias/opentofu-state-prod`. On the first run, OpenTofu rewrites the state encrypted. When downloading the object from S3 with a read-only role, the auditor only sees encrypted data; only roles with permission on the key can decrypt it during `plan` and `apply`. At the next security review, the finding is closed.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| `terraform.tfstate` in Git or on a laptop | Exposed secrets and diverging states | A private, versioned S3 backend with minimal IAM |
| Creating a DynamoDB lock table in new projects | Unnecessary cost, permissions and moving parts | `use_lockfile = true` |
| Relying on `sensitive = true` to protect state | The value stays in plain text inside the JSON | Client-side encryption and ephemeral or *write-only* values |
| Running `force-unlock` as soon as a lock appears | Two concurrent writes corrupt the state | First confirm no run is still active |
| `depends_on` on every resource | A slower graph that is harder to reason about | Implicit references between resources |
| A state bucket without versioning | A corrupted state cannot be recovered | Versioning and retention of old versions |

## Professional judgment

Treat state like a critical database: it has backups (versioning), strict access control, encryption and a single write path. If someone can write state from outside the agreed workflow, sooner or later they will.

Split state by domain and environment so each lock affects little: a network `apply` should not wait on an application-layer one. And choose the level of secret protection by risk: server-side encryption is the minimum, client-side encryption is what you want in production and, when the tool allows it, the best option is for the secret never to reach the state at all.

When a lock error appears, the first reaction is to investigate, not to force. A lock usually means another person or a pipeline is working at that very moment.

## Checklist

- [ ] State lives in a private, versioned and encrypted remote backend.
- [ ] Locking uses `use_lockfile = true`, and I have tested it with two simultaneous runs.
- [ ] Only the `plan` and `apply` roles can read and write the state.
- [ ] In OpenTofu, state and plans are encrypted client-side with `enforced = true`.
- [ ] I know what to do about a lock before thinking of `force-unlock`.

:::callout[Key idea]{type="key"}
State is the most sensitive asset of your infrastructure as code: keep it in a versioned remote backend, protect it from concurrent writes with native locking, and encrypt it client-side, because `sensitive` does not keep secrets out of plain text.
:::
