---
title: Pods and Deployments
slug: pods-and-deployments
objective: Deploy an application with a declarative Deployment and update it with a rolling update without interrupting service.
minutes: 50
---

## The real-world situation

Martín is the only platform engineer at a restaurant booking startup. The API runs on a virtual machine with `docker compose`, and every deployment means logging in over SSH, pulling the new image and restarting the container. During those 40 seconds, bookings fail. Twice this quarter the machine rebooted overnight because of a provider update, and the API did not come back until someone woke up.

The company has just signed a chain of 300 restaurants and cannot afford outages at peak time. Martín decides to move to managed Kubernetes. The goal for the first week is modest but demanding: three replicas that recover on their own if a machine goes down, zero-downtime deployments, and a rollback in seconds if a release goes wrong.

## The concept

Docker runs containers on one machine. **Kubernetes** orchestrates them across a cluster: it spreads them over nodes, restarts them when they fail, scales with demand and updates without downtime. Its central idea is the **desired state**: you declare in a manifest what you want ("3 replicas of this image"), and **controllers** constantly compare that state with reality and act to correct any difference. That cycle is called **reconciliation**.

| Object | What it is | Important detail |
|---|---|---|
| **Pod** | The smallest unit: one or more containers sharing network and volumes | It is ephemeral: if it dies or its node fails, nothing recreates it unless a controller is behind it |
| **ReplicaSet** | Keeps a fixed number of identical Pods | Almost never created by hand |
| **Deployment** | Manages ReplicaSets, progressive updates and rollbacks | The usual object for stateless applications |
| **Namespace** | Groups the resources of an environment or team | The basis for permissions, quotas and network policies |

**Labels** (`app: api`) are what connects everything: the Deployment finds its Pods through its `selector`, and a Service or network policy will later use the same labels.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 4
  revisionHistoryLimit: 5
  strategy:
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }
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

In a **rolling update**, when the image changes, the Deployment creates a new ReplicaSet and replaces Pods gradually. `maxSurge` sets how many extra Pods may exist above `replicas`, and `maxUnavailable` how many may be missing. A new Pod only counts as available once its **readinessProbe** succeeds, so without probes Kubernetes has no way of knowing whether the new version works. Every change stores a revision, and `kubectl rollout undo` returns to the previous one.

For helper processes (a log agent, a proxy), Kubernetes offers **native sidecar containers**, stable since version 1.33: they are declared as `initContainers` with `restartPolicy: Always`, start before the application and stop after it.

## Worked example

Martín pushes the manifests to a Git repository and applies the Deployment above from CI:

```bash
kubectl apply -f k8s/deployment.yaml
kubectl rollout status deployment/api
kubectl get pods -l app=api -o wide
```

With `replicas: 4`, `maxSurge: 1` and `maxUnavailable: 0`, an update never has fewer than 4 available Pods and has at most 5. Each new Pod takes about 20 seconds to pass readiness, so the full rollout lasts about 4 × 20 = 80 seconds without losing capacity.

To test resilience, Martín deletes a Pod by hand: the ReplicaSet creates a new one within seconds. Next comes draining a node with `kubectl drain`, and the Pods reschedule onto the other nodes.

A week later, version `1.4.3` starts returning `500` errors on the availability endpoint. Since the error only appears under real traffic, readiness passes and the rollout completes. Martín runs `kubectl rollout undo deployment/api`, and in under a minute the `1.4.2` Pods, which the Deployment kept in its history, are running again. Then the manifest is fixed in Git, so the repository once again reflects what actually runs, and a check of the failing endpoint is added to readiness.

## Common mistakes and anti-patterns

| Anti-pattern | Consequence | Professional alternative |
|---|---|---|
| Creating standalone Pods with `kubectl run` | If the Pod or its node fails, nothing recreates it | A Deployment, even for a single replica |
| `image: api:latest` | You do not know which version runs, and a restart can bring different code | Immutable tags or the image *digest* |
| Editing live resources with `kubectl edit` | The cluster drifts from Git, and the next `apply` undoes the change | Change the manifest and apply it from CI or GitOps |
| Rolling update without a readinessProbe | "Available" Pods that cannot serve traffic yet | Readiness that reflects the application is ready |
| High `maxUnavailable` with few replicas | The update leaves the service without capacity | `maxUnavailable: 0` and `maxSurge: 1` for critical services |
| A single replica in production | Any restart or node drain cuts the service | At least 2–3 replicas spread across nodes |

## Professional judgment

Always think in terms of desired state. If fixing something requires logging into the cluster and running commands by hand, the fix is not done until it is reflected in the versioned manifest. Git is the source of truth and the cluster is its reflection.

Design every Deployment assuming any Pod can die at any moment: because of a deployment, a node drain or a hardware failure. That means several replicas, fast startups, no state on the container's local disk, and probes that tell the truth.

Match the update strategy to how critical the service is. For a customer-facing API, prioritize keeping capacity (`maxUnavailable: 0`) even if the rollout takes longer. For tolerant internal processes, you can go faster. And practice the rollback before you need it.

## Checklist

- [ ] My applications deploy with Deployments, never with standalone Pods.
- [ ] Images use immutable tags or digests.
- [ ] Manifests live in Git and are applied from CI or a GitOps tool.
- [ ] The rolling update strategy is tuned and a readinessProbe exists.
- [ ] I can run and verify a `rollout undo` in under a minute.

:::callout[Key idea]{type="key"}
In Kubernetes you do not run containers: you declare a desired state and controllers maintain it. A Deployment with several replicas, immutable images and reliable readiness gives you automatic recovery, zero-downtime updates and rollbacks in seconds.
:::
