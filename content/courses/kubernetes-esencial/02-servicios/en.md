---
title: Services, Gateway API and configuration
slug: services-gateway-api-and-configuration
objective: Configure Services and Gateway API to expose an application, and separate its settings into ConfigMaps and Secrets.
minutes: 50
---

## The real-world situation

Inés joins the booking platform team when it already has six microservices on Kubernetes. In the first week, three problems turn up. The notifications service calls the API using a Pod IP copied by hand, and every deployment breaks it. Public ingress depends on the community Ingress NGINX controller, retired in March 2026, which no longer receives security patches. And the database password sits in a ConfigMap any developer can read, while the payment provider URL is baked into the image, so changing it means rebuilding and redeploying.

The security team gives Inés a month to move ingress to a maintained alternative, and product wants to test new versions with a small share of traffic. Three layers need sorting out: how services find each other inside the cluster, how traffic enters from outside, and where configuration lives.

## The concept

**Services: a stable address.** Pods are born and die with different IPs. A **Service** provides a stable virtual IP and DNS name (`api`, or `api.reservas.svc.cluster.local` from another namespace) and spreads traffic across the Pods matching its `selector`. Kubernetes keeps the actual list of destinations in **EndpointSlice** objects and only includes Pods whose readiness is green.

| Service type | Reach | Typical use |
|---|---|---|
| `ClusterIP` (default) | Inside the cluster only | Service-to-service communication |
| `NodePort` | A port on every node | Testing or specific integrations |
| `LoadBalancer` | Provider load balancer with an external IP | Exposing one specific TCP service |
| Headless (`clusterIP: None`) | DNS that returns the Pod IPs | Databases with a StatefulSet |

**Gateway API: HTTP ingress.** The Ingress resource is frozen and its most popular community controller is retired. The current standard is **Gateway API**, which splits responsibilities across three objects: the **GatewayClass** (which implementation the cluster uses), the **Gateway** (ports, domains and TLS certificates, owned by platform) and **HTTPRoute** objects (routes, headers and traffic splitting, owned by each product team). It natively supports weighted splits for canaries, redirects and rewrites that in Ingress depended on proprietary annotations.

**Configuration outside the image.** The same image must serve testing and production. **ConfigMaps** hold non-sensitive settings and **Secrets** hold credentials. A Secret is stored in **base64, which is not encryption**: you must enable encryption at rest for the cluster, restrict with RBAC who can read Secrets and, in production, sync them from an external manager (for example with External Secrets Operator). Injected as environment variables, changes apply only when the Pod restarts; mounted as files, they update live, although the application must reread them.

## Worked example

Inés starts with the inside: a `ClusterIP` Service for the API, and the notifications service switched to `http://api.reservas`. Deployments stop breaking it.

Next comes the ingress migration. The platform team installs a maintained Gateway API implementation and creates a `Gateway` with the `api.reservas.com` certificate. Each team defines its own route:

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs: [{ name: public-gateway }]
  hostnames: ["api.reservas.com"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /v1 } }]
      backendRefs:
        - { name: api-stable, port: 80, weight: 90 }
        - { name: api-canary, port: 80, weight: 10 }
```

For two days both controllers coexist and DNS is switched gradually. The 90/10 split lets product test the new version: with 20,000 requests per hour, about 2,000 reach the canary, enough to compare errors and latency before raising the weight.

Finally, the password moves to an external secrets manager synced as a Secret, reading it is restricted to the API's ServiceAccount, and the payments URL leaves the image for a ConfigMap. Switching payment providers becomes a ConfigMap change in Git followed by a progressive restart with `kubectl rollout restart`.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Pointing at Pod IPs | Every deployment breaks the integration | The Service DNS name |
| Staying on Ingress NGINX after its retirement | Unpatched vulnerabilities at the front door | Migrate to Gateway API or another maintained controller |
| One `LoadBalancer` per microservice | Multiplied cost and attack surface | One shared Gateway and per-service routes |
| Passwords in ConfigMaps | Anyone with read access to the namespace sees them | Secrets with encryption at rest and RBAC, or an external manager |
| Believing base64 protects a Secret | Decoding it is trivial | Encryption at rest and minimal access |
| Configuration baked into the image | Changing a value requires rebuilding and redeploying | ConfigMaps and Secrets injected at runtime |

## Professional judgment

Always separate identity from location: services find each other by name, never by IP. That is what lets Kubernetes move Pods freely without anyone noticing.

At the edge, choose maintained technology with a clear ownership model. Gateway API lets platform control certificates and ports while each team manages its own routes without special permissions. Plan migrations with temporary coexistence and a gradual DNS switch, never with a hard cutover.

Treat configuration as code, but treat secrets separately: configuration can live in Git in plain text; secrets belong in a dedicated manager with auditing and rotation. Always ask who can read each Secret and whether that access is the minimum necessary.

## Checklist

- [ ] Services talk to each other through Service DNS names, not IPs.
- [ ] Public ingress uses Gateway API or a maintained controller.
- [ ] I can split traffic by weight to test new versions.
- [ ] Credentials live in Secrets encrypted at rest with minimal access.
- [ ] No environment configuration is baked into the image.

:::callout[Key idea]{type="key"}
Services give stable identity inside the cluster, Gateway API controls ingress with clear roles and traffic splitting, and ConfigMaps and Secrets keep configuration out of the image. Remember that base64 is not encryption.
:::
