---
title: Remote state, native locking and encryption
slug: remote-state-and-locking
objective: Configure an S3 backend with native state locking and client-side encryption to operate declarative infrastructure safely as a team.
minutes: 45
---

## Declarative model and dependency graph

With imperative scripts you describe **how** to run each step and hand-code idempotency. With **Terraform** and **OpenTofu** you declare the **desired end state** in HCL. Using references between resources, the engine builds a **Directed Acyclic Graph (DAG)** that orders creation automatically and parallelizes independent work. Reserve `depends_on` strictly for hidden side effects that cloud APIs do not model (such as an IAM policy that must exist before another resource assumes it).

Before changing anything in the cloud, the engine reconciles three sources: your HCL configuration, the **state** file (`terraform.tfstate`), and live AWS API responses. That diff produces a deterministic execution plan (`create`, `update in-place`, `replace`, or `destroy`).

## Why state is a critical security asset

The state file maps each HCL address (such as `aws_db_instance.orders`) to its real AWS resource ID and caches attribute metadata for faster diffing. Crucially, it stores sensitive values (initial passwords, private keys, connection strings) as **plaintext JSON**, even when variables are marked `sensitive = true`.

Local state breaks team workflows: two engineers running `apply` concurrently create duplicate infrastructure and corrupt the inventory. Never commit `.tfstate` to Git.

## S3 backend with native locking (`use_lockfile = true`)

Since **Terraform 1.10+** and **OpenTofu 1.10+**, the `s3` backend provides native locking via Amazon S3 conditional writes (`If-None-Match` against a `.tflock` file alongside the state object). You **no longer need a DynamoDB table** for locking, removing extra cost, IAM permissions, and bootstrap overhead. Pair it with S3 Bucket Versioning, Block Public Access, and server-side encryption (SSE-KMS).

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

## Client-side encryption in OpenTofu (`encryption {}`)

Server-side S3 encryption (`encrypt = true`) protects disks at rest, but any identity with `s3:GetObject` and KMS decrypt permission reads plaintext JSON, and saved `.tfplan` files stay unencrypted locally. **OpenTofu v1.7+** solves this with native **client-side encryption** for both state and plans before they leave the CLI:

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

## Key decisions and antipatterns

| Concern | Antipattern (`✗`) | Modern standard (`✓`) |
|---|---|---|
| Storage | `terraform.tfstate` in Git or on a laptop | Private versioned S3 bucket with least-privilege IAM |
| Concurrency lock | Legacy DynamoDB lock table on greenfield stacks | `use_lockfile = true` (native S3 locking in 1.10+) |
| Secret protection | Relying solely on `sensitive = true` | Client-side `encryption {}` in OpenTofu plus ephemeral/write-only secrets |
| Ordering | Sprinkling `depends_on` everywhere | Implicit attribute references for maximum DAG parallelism |

:::callout[Never run force-unlock blindly]{type="warning"}
A lock error usually means a CI runner or teammate is actively applying changes. Verify in CI and cloud logs that no run is still in progress before calling `force-unlock`; breaking a live lock causes concurrent writes and state corruption.
:::
