---
title: Pods and Deployments
slug: pods-and-deployments
objective: Deploy an application with a declarative Deployment and update it with a rolling update without interrupting service.
minutes: 45
---

## What Kubernetes solves

Docker runs containers on one machine. Production needs more: spreading them across several machines, restarting them when they crash, scaling with demand and updating without downtime. **Kubernetes** is the orchestrator that does it. You **declare the desired state** ("I want 3 replicas of this image") and its controllers work nonstop so reality matches.

## The basic pieces

| Object | What it is |
|---|---|
| **Pod** | The smallest unit: one or more containers sharing network and storage. It is ephemeral: if it dies, it does not come back on its own |
| **ReplicaSet** | Keeps a fixed number of identical Pods |
| **Deployment** | Manages ReplicaSets and enables progressive updates and rollbacks |
| **Namespace** | Separates environments or teams inside the cluster |

You almost never create Pods by hand: you create a **Deployment**.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: registry.example.com/api:1.4.2
          ports:
            - containerPort: 3000
```

**Labels** (`app: api`) connect the pieces: the Deployment finds its Pods through the `selector`, and later a Service will find the same Pods the same way.

## Declarative and versioned

```bash
kubectl apply -f deployment.yaml      # creates or updates toward the desired state
kubectl get pods -l app=api           # Pods with that label
kubectl rollout status deployment/api # follows the update
kubectl rollout undo deployment/api   # goes back to the previous version
```

Manifests live in Git; applying them from CI (or with GitOps tools such as Argo CD or Flux) makes every change reviewable and reproducible.

## Rolling update

When you change the image to `api:1.4.3`, the Deployment creates new Pods **gradually** and removes the old ones only when the new ones are ready (`maxSurge` and `maxUnavailable` control the pace). If the new version fails, `rollout undo` goes back in seconds.

:::callout[Never use the latest tag]{type="warning"}
With `image: api:latest` you do not know which version each Pod runs, and a restart can bring different code without any deployment. Use immutable versions or the image *digest*.
:::
