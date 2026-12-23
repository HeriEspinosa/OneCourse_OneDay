---
title: GitOps, Helm and cluster operations
slug: gitops-and-operations
objective: Organize deployments with Helm or Kustomize and GitOps, and plan cluster upgrades without downtime.
minutes: 50
---

## The real-world situation

Gabriel inherits an insurer's platform with three clusters: development, staging and production. Nobody knows for sure what runs in each one. Deployments are done with `kubectl apply` from four people's laptops, manifests are copied and pasted between environments with small differences and, when something breaks in production, someone fixes it with `kubectl edit` and forgets to bring the change back to the repository.

On top of that, all three clusters are still on Kubernetes 1.34, which no longer receives security patches, and ingress depends on Ingress NGINX, retired in March 2026. Management wants a concrete plan: how to know at any moment what is deployed, how to promote changes between environments with review, and how to reach a supported version without interrupting policy sales.

## The concept

**Packaging configuration.** Copying manifests between environments multiplies accidental differences. There are two common ways to avoid it:

| Tool | Approach | When it fits |
|---|---|---|
| **Kustomize** | A shared base and per-environment *overlays* that patch only what changes | In-house applications with few variations |
| **Helm** | *Charts* with templates and per-environment values, versioned as packages | Third-party software or applications distributed to many teams |

**GitOps: Git as the source of truth.** Instead of a person or CI pushing changes into the cluster, an agent living inside the cluster (**Argo CD** or **Flux**) watches a repository and continuously **reconciles** the real state with the declared one. The consequences matter: every change goes through a reviewed *pull request*, Git history is the audit log, a rollback is a `git revert`, and any manual change in the cluster is detected as **drift** and corrected or flagged. Secrets are never stored in plain text in Git: they are referenced from an external manager or encrypted with tools such as SOPS.

**Upgrading the cluster.** Kubernetes ships three minor versions a year and only the three most recent receive patches, which gives each version a little over a year of support. Upgrades follow fixed rules:

1. **One minor version at a time**: going from 1.34 to 1.37 means passing through 1.35 and 1.36.
2. **Removed APIs first**: before each hop, look for manifests that use APIs removed in the target version.
3. **Control plane before nodes**: nodes may lag several versions behind the control plane, never ahead of it.
4. **Nodes progressively**: new node groups with *surge*, drains that respect PodDisruptionBudgets, and verification after each group.
5. **Compatible add-ons**: the network plugin, ingress controller, operators and autoscaler must support the target version.

## Worked example

Gabriel starts by bringing order. Each application's manifests are reorganized into a Kustomize base with three overlays (`dev`, `staging`, `prod`) that only change replicas, resources and domains. Argo CD is installed in each cluster with one `Application` per service and environment, and write access from laptops is removed. From then on, promoting a version to production is a pull request that changes the image tag in the `prod` overlay, reviewed by two people.

In the first week, Argo CD flags 11 production resources as drifted: changes made with `kubectl edit` that never reached Git. Gabriel reviews each one, brings the correct ones into the repository, and lets reconciliation revert the rest.

Next comes the upgrade plan. An analysis of the manifests finds 6 resources using removed API versions, which are migrated before the first hop. Each hop (1.34 → 1.35 → 1.36 → 1.37) follows the same script: staging first and a week of observation; then production, with the control plane first and then node groups with a surge of one, protected by the critical services' PDBs. In parallel, Ingress NGINX is replaced with a Gateway API implementation, with both controllers coexisting during the gradual DNS switch. Within seven weeks all three clusters are on 1.37, with no interruption visible to customers.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| `kubectl apply` from laptops | Nobody knows what is deployed or who changed it | GitOps with Argo CD or Flux and reviewed PRs |
| Hot fixes with `kubectl edit` | Drift between Git and the cluster that resurfaces on the next deployment | Fix in Git and let reconciliation apply it |
| Copying full manifests per environment | Accidental differences that are hard to spot | A shared base with overlays or Helm values |
| Plain-text secrets in the repository | Anyone with repository access can read them | An external secrets manager or SOPS encryption |
| Skipping several minor versions at once | The upgrade is unsupported and may break the cluster | One minor version at a time, staging first |
| Upgrading without checking removed APIs | Deployments that fail right after the hop | Detect and migrate APIs before each upgrade |

## Professional judgment

Operating Kubernetes well means nothing important depends on one person's memory. If a change is not in Git, it does not exist; if an upgrade has no repeatable script, it will go wrong at the worst moment. GitOps turns operations into code review, with its traceability and easy rollback.

Choose the simplest packaging tool that solves your case: Kustomize for small variations of in-house applications, Helm when you distribute or consume packaged software. Mixing both is fine as long as each repository has a clear convention.

Plan upgrades as a continuous process, not as a project every two years. With three releases a year, falling behind means chaining hops under pressure. Reserve capacity every quarter for upgrades, and retire components their community stops maintaining before they become a risk.

## Checklist

- [ ] Everything running in the cluster is declared in Git and applied by a GitOps agent.
- [ ] Differences between environments live in overlays or values, not in copies.
- [ ] Changes to production go through reviewed pull requests.
- [ ] Clusters run a supported version and there is an upgrade calendar.
- [ ] Before each hop I check removed APIs and add-on compatibility.

:::callout[Key idea]{type="key"}
With GitOps, Git is the source of truth and the cluster reconciles itself; Kustomize or Helm avoid copying manifests. Upgrade one minor version at a time, staging first, with APIs checked and PDBs protecting critical services.
:::
