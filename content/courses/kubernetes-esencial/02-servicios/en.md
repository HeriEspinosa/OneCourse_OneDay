---
title: Services, Gateway API and configuration
slug: services-gateway-api-and-configuration
objective: Configure Services and Gateway API to expose an application, and separate its settings into ConfigMaps and Secrets.
minutes: 45
---

## The problem: Pods change IPs

Each Pod has its own IP, but Pods are created and destroyed constantly. Nobody can point at them directly. A **Service** provides a **stable** address and a DNS name that spreads traffic across the Pods matching its selector:

```yaml
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 80
      targetPort: 3000
```

Inside the cluster, another application reaches the API at `http://api` (or `api.<namespace>.svc.cluster.local`).

| Service type | Reach |
|---|---|
| `ClusterIP` (default) | Only inside the cluster |
| `NodePort` | A port on every node; useful for testing |
| `LoadBalancer` | A cloud provider load balancer with a public IP |

## HTTP traffic from outside: Gateway API

To publish several services under one domain with routes and TLS, Kubernetes had the **Ingress** resource, whose API is frozen. The most used community controller, **ingress-nginx**, was retired in March 2026: it no longer gets releases or security patches. The official recommendation is to migrate to **Gateway API** (or another maintained controller):

```yaml
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: api
spec:
  parentRefs: [{ name: public-gateway }]
  hostnames: ["api.bookings.com"]
  rules:
    - matches: [{ path: { type: PathPrefix, value: /v1 } }]
      backendRefs: [{ name: api, port: 80 }]
```

Gateway API separates roles: the platform team manages the `Gateway` (ports, certificates) and each product team its `HTTPRoute`s.

## Configuration outside the image

- **ConfigMap:** non-sensitive configuration (service URLs, log levels).
- **Secret:** credentials. Careful: by default they are stored in **base64, which is not encryption**. Enable the cluster's encryption at rest, limit who can read them with RBAC or use an external secrets manager.

Both are injected as environment variables or files, so the same image serves testing and production.

:::callout[Least privilege inside the cluster too]{type="tip"}
Use one Namespace per environment or team, RBAC to limit who can do what and *NetworkPolicies* to decide which Pods may talk to each other.
:::
