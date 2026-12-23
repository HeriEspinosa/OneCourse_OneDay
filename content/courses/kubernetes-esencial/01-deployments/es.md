---
title: Pods y Deployments
slug: pods-y-deployments
objective: Desplegar una aplicación con un Deployment declarativo y actualizarla con un rolling update sin cortar el servicio.
minutes: 50
---

## Situación real

Martín es el único ingeniero de plataforma de una startup de reservas para restaurantes. La API corre en una máquina virtual con `docker compose` y cada despliegue consiste en entrar por SSH, descargar la imagen nueva y reiniciar el contenedor. Durante esos 40 segundos, las reservas fallan. Dos veces este trimestre la máquina se reinició de madrugada por una actualización del proveedor y la API no volvió a levantarse hasta que alguien se despertó.

La empresa acaba de firmar con una cadena de 300 restaurantes y no puede permitirse cortes en hora punta. Martín decide pasar a un Kubernetes gestionado. Su objetivo para la primera semana es modesto pero exigente: tres réplicas que se recuperen solas si una máquina cae, despliegues sin cortes y una vuelta atrás en segundos si una versión sale mal.

## El concepto

Docker ejecuta contenedores en una máquina. **Kubernetes** los orquesta en un clúster: los reparte entre nodos, los reinicia si caen, escala con la demanda y actualiza sin cortes. Su idea central es el **estado deseado**: tú declaras en un manifiesto qué quieres («3 réplicas de esta imagen») y los **controladores** comparan sin parar ese estado con la realidad y actúan para corregir cualquier diferencia. A ese ciclo se le llama **reconciliación**.

| Objeto | Qué es | Detalle importante |
|---|---|---|
| **Pod** | Unidad mínima: uno o varios contenedores que comparten red y volúmenes | Es efímero: si muere o su nodo cae, nadie lo recrea si no hay un controlador detrás |
| **ReplicaSet** | Mantiene un número fijo de Pods idénticos | Casi nunca se crea a mano |
| **Deployment** | Gestiona ReplicaSets, actualizaciones progresivas y vuelta atrás | El objeto habitual para aplicaciones sin estado |
| **Namespace** | Agrupa recursos de un entorno o equipo | Base para permisos, cuotas y políticas de red |

Las **etiquetas** (`app: api`) son la pieza que conecta todo: el Deployment encuentra sus Pods mediante su `selector`, y un Service o una política de red usarán las mismas etiquetas más adelante.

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

En un **rolling update**, al cambiar la imagen, el Deployment crea un ReplicaSet nuevo y va sustituyendo Pods poco a poco. `maxSurge` indica cuántos Pods extra puede haber por encima de `replicas` y `maxUnavailable` cuántos pueden faltar. Un Pod nuevo solo cuenta como disponible cuando su **readinessProbe** responde bien, así que sin sondas Kubernetes no tiene forma de saber si la versión nueva funciona. Cada cambio guarda una revisión, y `kubectl rollout undo` vuelve a la anterior.

Para procesos auxiliares (un agente de logs, un proxy), Kubernetes ofrece **contenedores sidecar nativos**, estables desde la versión 1.33: se declaran como `initContainers` con `restartPolicy: Always`, arrancan antes que la aplicación y se detienen después de ella.

## Ejemplo trabajado

Martín sube los manifiestos a un repositorio Git y aplica el Deployment anterior desde la CI:

```bash
kubectl apply -f k8s/deployment.yaml
kubectl rollout status deployment/api
kubectl get pods -l app=api -o wide
```

Con `replicas: 4`, `maxSurge: 1` y `maxUnavailable: 0`, durante una actualización nunca hay menos de 4 Pods disponibles y como mucho hay 5. Cada Pod nuevo tarda unos 20 segundos en pasar la readiness, así que el rollout completo dura unos 4 × 20 = 80 segundos sin perder capacidad.

Para comprobar la resiliencia, borra un Pod a mano: el ReplicaSet crea uno nuevo en segundos. Después drena un nodo con `kubectl drain` y ve cómo los Pods se reprograman en los demás nodos.

Una semana después, la versión `1.4.3` empieza a devolver errores `500` en el endpoint de disponibilidad. Como el error solo aparece con tráfico real, la readiness pasa y el rollout termina. Martín ejecuta `kubectl rollout undo deployment/api` y en menos de un minuto vuelven a correr los Pods de `1.4.2`, que el Deployment conservaba en el historial. Después corrige el manifiesto en Git, para que el repositorio vuelva a reflejar lo que corre de verdad, y añade a la readiness una comprobación del endpoint que falló.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Crear Pods sueltos con `kubectl run` | Si el Pod o su nodo caen, nadie lo recrea | Un Deployment, incluso para una sola réplica |
| `image: api:latest` | No sabes qué versión corre y un reinicio puede traer código distinto | Etiquetas inmutables o *digest* de la imagen |
| Editar recursos en vivo con `kubectl edit` | El clúster deja de coincidir con Git y el siguiente `apply` deshace el cambio | Cambiar el manifiesto y aplicarlo desde la CI o GitOps |
| Rolling update sin readinessProbe | Pods «disponibles» que aún no pueden atender tráfico | Readiness que refleje que la aplicación está lista |
| `maxUnavailable` alto con pocas réplicas | La actualización deja el servicio sin capacidad | `maxUnavailable: 0` y `maxSurge: 1` en servicios críticos |
| Una sola réplica en producción | Cualquier reinicio o drenaje de nodo corta el servicio | Al menos 2–3 réplicas repartidas entre nodos |

## Criterio profesional

Piensa siempre en términos de estado deseado. Si para arreglar algo necesitas entrar al clúster y ejecutar comandos a mano, el arreglo no está terminado hasta que se refleja en el manifiesto versionado. Git es la fuente de verdad y el clúster su reflejo.

Diseña cada Deployment asumiendo que cualquier Pod puede morir en cualquier momento: por un despliegue, por el drenaje de un nodo o por un fallo de hardware. Eso implica varias réplicas, arranques rápidos, ningún estado en el disco local del contenedor y sondas que digan la verdad.

Ajusta la estrategia de actualización a la criticidad del servicio. Para una API que atiende clientes, prioriza no perder capacidad (`maxUnavailable: 0`) aunque el rollout tarde más. Para procesos internos tolerantes, puedes ir más rápido. Y practica la vuelta atrás antes de necesitarla.

## Checklist

- [ ] Mis aplicaciones se despliegan con Deployments, nunca con Pods sueltos.
- [ ] Las imágenes usan etiquetas inmutables o digest.
- [ ] Los manifiestos viven en Git y se aplican desde la CI o una herramienta GitOps.
- [ ] La estrategia de rolling update está ajustada y hay readinessProbe.
- [ ] Sé ejecutar y verificar un `rollout undo` en menos de un minuto.

:::callout[Idea clave]{type="key"}
En Kubernetes no ejecutas contenedores: declaras un estado deseado y los controladores lo mantienen. Un Deployment con varias réplicas, imágenes inmutables y readiness fiable te da recuperación automática, actualizaciones sin cortes y vuelta atrás en segundos.
:::
