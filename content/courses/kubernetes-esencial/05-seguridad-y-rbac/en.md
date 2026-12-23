---
title: Cluster security with RBAC, Pod Security and network policies
slug: security-and-rbac
objective: Apply least privilege in Kubernetes with RBAC, ServiceAccounts, Pod Security Standards, and NetworkPolicies.
minutes: 50
---

## The real-world situation

Beatriz has just joined a clinic software company as head of security. Ahead of the certification audit, a review of the Kubernetes cluster reveals a worrying picture. All 42 developers have the `cluster-admin` role, and so does the token CI uses. A third of the Pods run as `root`, and two have `privileged: true` "because otherwise it didn't work". There is not a single NetworkPolicy, so any Pod can talk to any other, including the medical records database. And every Pod automatically mounts its ServiceAccount token, even though almost none of them call the Kubernetes API.

A penetration test confirms the risk: exploiting a vulnerability in the image processing service, the attacking team gets a shell in the Pod, reads the mounted token and, with it, lists every Secret in the cluster. Beatriz has six weeks to close that path without paralyzing the product teams.

## The concept

Cluster security is built in layers, and each layer answers a different question.

**Who can do what? RBAC.** Role-based access control combines **Roles** (permissions within a namespace) or **ClusterRoles** (cluster-wide permissions) with **RoleBindings** or **ClusterRoleBindings**, which grant them to users, groups or ServiceAccounts. Permissions are expressed as verbs (`get`, `list`, `create`, `delete`…) on resources. With `kubectl auth can-i --list --as=<identity>` you check what each identity can actually do. Keep in mind that `list` on Secrets already lets you read their contents.

**Which identity do Pods run as? ServiceAccounts.** Every Pod has a ServiceAccount. If the application does not need the Kubernetes API, disable token mounting with `automountServiceAccountToken: false`; if it does, create a dedicated ServiceAccount with minimal permissions. Current tokens are projected, short-lived and bound to the Pod.

**What can a container do on its node? Pod Security.** **Pod Security** admission applies the **Pod Security Standards** per namespace through labels, at three levels: `privileged` (unrestricted), `baseline` (blocks known escalations) and `restricted` (enforces hardening best practices). Each level can run in `enforce`, `audit` or `warn` mode, so you can measure before you block.

```yaml
securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  readOnlyRootFilesystem: true
  capabilities: { drop: ["ALL"] }
  seccompProfile: { type: RuntimeDefault }
```

**Who can talk to whom? NetworkPolicies.** By default, the whole cluster network is open. A **NetworkPolicy** that selects every Pod in a namespace with no ingress rules establishes a default deny; then only the required flows are allowed. It requires a network plugin that enforces it.

**The organization's own rules.** **ValidatingAdmissionPolicy** (stable since 1.30) and **MutatingAdmissionPolicy** (stable since 1.36) let you require or fix rules with CEL expressions without deploying webhooks; tools such as Kyverno cover more advanced cases, such as verifying image signatures.

## Worked example

Beatriz starts with identities. `cluster-admin` is reduced to three platform engineers with audited break-glass access. Each team gets the `edit` ClusterRole through a RoleBinding in its own namespace and `view` elsewhere. CI moves to one ServiceAccount per namespace with permissions only on Deployments, Services and ConfigMaps. After the change, `kubectl auth can-i list secrets --as=system:serviceaccount:clinica:ci` answers `no`.

Next come the Pods. Application namespaces are labeled with `pod-security.kubernetes.io/warn: restricted` and `audit: restricted` for two weeks. The warnings show that 17 of 60 Deployments break the level: most only need `runAsNonRoot` and dropped capabilities; the two privileged ones turn out to need nothing more than a writable volume at `/tmp`. Once fixed, the labels switch to `enforce: restricted`. In addition, `automountServiceAccountToken: false` is added to the 54 Deployments that do not use the API.

Finally, a default-deny policy goes into the `clinica` namespace, allowing only the documented flows: gateway → API on port 3000 and API → PostgreSQL on 5432. In the follow-up penetration test, the attacker gets into the image Pod again, but finds no mounted token, cannot escalate privileges on the node, and connections to the database time out with no answer.

## Common mistakes and anti-patterns

| Anti-pattern | Risk | Professional alternative |
|---|---|---|
| `cluster-admin` for developers and CI | One stolen credential controls the whole cluster | Per-namespace roles and audited break-glass access |
| Granting `list` on Secrets "just to see names" | `list` also returns the contents | Leave Secrets out of roles that do not need them |
| Mounting the ServiceAccount token in every Pod | A compromised Pod can talk to the cluster API | `automountServiceAccountToken: false` by default |
| Containers as root or `privileged: true` | Escalation to the node after an intrusion | The `restricted` level and a hardened `securityContext` |
| Flat network with no NetworkPolicies | Free lateral movement toward sensitive data | Default deny and explicit flows |
| Switching on `enforce` without measuring first | Blocked deployments in production | `warn` and `audit` modes before `enforce` |

## Professional judgment

Least privilege in Kubernetes is not a one-off setting but a habit: every identity, Pod and network flow must have exactly the permission its function needs and nothing more. Design assuming some container will be compromised, and ask how far the attacker can get from there.

Roll out controls progressively so teams are not slowed down: measure with `warn` and `audit`, fix with their help, and only then block. Turn exceptions into documented decisions with a review date, never into permanent permissions.

Keep the platform current as well: only the three most recent Kubernetes minor versions receive security patches. A cluster with perfect RBAC but an unsupported version is still vulnerable.

## Checklist

- [ ] Nobody uses `cluster-admin` day to day, and CI has per-namespace permissions.
- [ ] I review permissions regularly with `kubectl auth can-i --list`.
- [ ] Pods that do not use the API do not mount the ServiceAccount token.
- [ ] Application namespaces enforce the `restricted` Pod Security level.
- [ ] Every namespace has a default network deny and explicit flows.

:::callout[Key idea]{type="key"}
Limit in layers what an attacker can do inside the cluster: minimal RBAC for people and CI, ServiceAccounts without unnecessary tokens, Pods at the `restricted` level, and a network that denies by default.
:::
