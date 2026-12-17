---
title: Pods y Deployments
slug: pods-y-deployments
objective: Desplegar una aplicación con un Deployment declarativo y actualizarla con un rolling update sin cortar el servicio.
minutes: 45
---

## Qué resuelve Kubernetes

Docker ejecuta contenedores en una máquina. En producción necesitas más: repartirlos entre varias máquinas, reiniciarlos si caen, escalar con la demanda y actualizar sin cortes. **Kubernetes** es el orquestador que lo hace. Tú **declaras el estado deseado** («quiero 3 réplicas de esta imagen») y sus controladores trabajan sin parar para que la realidad coincida.

## Las piezas básicas

| Objeto | Qué es |
|---|---|
| **Pod** | La unidad mínima: uno o varios contenedores que comparten red y almacenamiento. Es efímero: si muere, no resucita solo |
| **ReplicaSet** | Mantiene un número fijo de Pods idénticos |
| **Deployment** | Gestiona ReplicaSets y permite actualizaciones progresivas y vuelta atrás |
| **Namespace** | Separa entornos o equipos dentro del clúster |

Casi nunca se crean Pods a mano: se crea un **Deployment**.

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

Las **etiquetas** (`app: api`) conectan las piezas: el Deployment encuentra sus Pods por el `selector`, y más adelante un Service encontrará los mismos Pods igual.

## Declarativo y versionado

```bash
kubectl apply -f deployment.yaml      # crea o actualiza hacia el estado deseado
kubectl get pods -l app=api           # Pods con esa etiqueta
kubectl rollout status deployment/api # sigue la actualización
kubectl rollout undo deployment/api   # vuelve a la versión anterior
```

Los manifiestos viven en Git; aplicarlos desde la CI (o con herramientas GitOps como Argo CD o Flux) hace cada cambio revisable y reproducible.

## Rolling update

Al cambiar la imagen a `api:1.4.3`, el Deployment crea Pods nuevos **poco a poco** y retira los viejos solo cuando los nuevos están listos (`maxSurge` y `maxUnavailable` controlan el ritmo). Si la versión nueva falla, `rollout undo` vuelve atrás en segundos.

:::callout[Nunca uses la etiqueta latest]{type="warning"}
Con `image: api:latest` no sabes qué versión corre en cada Pod y un reinicio puede traer código distinto sin ningún despliegue. Usa versiones inmutables o el *digest* de la imagen.
:::
