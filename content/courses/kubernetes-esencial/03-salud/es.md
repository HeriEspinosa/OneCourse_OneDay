---
title: Sondas, recursos y diagnóstico
slug: sondas-recursos-y-diagnostico
objective: Configurar sondas de salud y recursos de un contenedor, y diagnosticar CrashLoopBackOff y OOMKilled con kubectl.
minutes: 50
---

## Kubernetes necesita saber si tu aplicación está bien

| Sonda | Pregunta que responde | Si falla… |
|---|---|---|
| **readinessProbe** | ¿Puede recibir tráfico ahora? | El Pod sale del Service hasta que se recupere; no se reinicia |
| **livenessProbe** | ¿Sigue vivo o se colgó? | Kubernetes **reinicia** el contenedor |
| **startupProbe** | ¿Terminó de arrancar? | Las otras sondas esperan; útil para arranques lentos |

```yaml
readinessProbe:
  httpGet: { path: /health/ready, port: 3000 }
  periodSeconds: 5
livenessProbe:
  httpGet: { path: /health/live, port: 3000 }
  periodSeconds: 10
  failureThreshold: 3
```

Un error clásico: que la *liveness* compruebe la base de datos. Si la base de datos cae, Kubernetes reinicia **todos** tus Pods en bucle y no arregla nada. La liveness solo comprueba el propio proceso; las dependencias, como mucho, la readiness.

## Recursos: requests y limits

```yaml
resources:
  requests: { cpu: 250m, memory: 256Mi }
  limits:   { memory: 512Mi }
```

- **requests:** lo que el planificador reserva para colocar el Pod en un nodo.
- **limits:** el máximo. Si el contenedor supera el límite de **memoria**, el kernel lo mata (**OOMKilled**). Si supera el de **CPU**, se le frena (*throttling*), no se le mata.
- El **HorizontalPodAutoscaler** añade o quita réplicas según el uso de CPU, memoria u otras métricas, y necesita `requests` definidos para calcular porcentajes.

## Diagnóstico en cuatro comandos

```bash
kubectl get pods                       # estado: Running, Pending, CrashLoopBackOff…
kubectl describe pod api-7d9f…         # eventos: falta de recursos, imagen no encontrada, sondas fallidas
kubectl logs api-7d9f… --previous      # logs del contenedor que acaba de morir
kubectl get events --sort-by=.lastTimestamp
```

| Estado | Causa habitual |
|---|---|
| `CrashLoopBackOff` | El proceso termina al arrancar (configuración o secreto ausente, error de código); mira `logs --previous` |
| `OOMKilled` | Superó el límite de memoria: fuga o límite demasiado bajo |
| `ImagePullBackOff` | Imagen o etiqueta inexistente, o sin permiso para el registro |
| `Pending` | Ningún nodo tiene los recursos pedidos en `requests` |

:::callout[Reiniciar no es diagnosticar]{type="tip"}
Borrar el Pod puede hacer que el síntoma desaparezca unos minutos. Antes, guarda `describe` y `logs --previous`: ahí está la causa.
:::
