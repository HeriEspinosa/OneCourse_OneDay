---
title: Sondas, recursos y diagnóstico
slug: sondas-recursos-y-diagnostico
objective: Configurar sondas de salud y recursos de un contenedor, y diagnosticar CrashLoopBackOff y OOMKilled con kubectl.
minutes: 50
---

## Situación real

Raúl está de guardia en una fintech cuando salta la alerta: tras el despliegue de las 16:00, el servicio de pagos tiene sus Pods en `CrashLoopBackOff`. Las réplicas antiguas siguen atendiendo, pero el rollout está atascado y nadie sabe por qué. Mientras investiga, otro equipo le escribe: su servicio de informes se reinicia solo cada tres o cuatro horas con el estado `OOMKilled`, y alguien propone «subir el límite de memoria a 4 GB y olvidarse».

Su primer impulso es borrar los Pods para ver si se arreglan solos. Pero sabe que borrar no es diagnosticar: el Pod nuevo heredará el mismo problema y la evidencia del anterior se perderá. Esta lección te da el método que Raúl aplica: qué le dicen las sondas a Kubernetes, cómo afectan los recursos a la planificación y a la estabilidad, y qué comandos revelan la causa en minutos.

## El concepto

**Sondas: tres preguntas distintas.** Kubernetes no sabe si tu aplicación funciona; tú se lo dices mediante sondas.

| Sonda | Pregunta | Si falla |
|---|---|---|
| **startupProbe** | ¿Terminó de arrancar? | Las demás sondas esperan; si agota sus intentos, se reinicia el contenedor |
| **readinessProbe** | ¿Puede recibir tráfico ahora? | El Pod sale de los EndpointSlices del Service; no se reinicia |
| **livenessProbe** | ¿Sigue vivo o se colgó? | Kubernetes **reinicia** el contenedor |

Cada sonda se ajusta con `periodSeconds`, `timeoutSeconds` y `failureThreshold`. La ventana de tolerancia es `periodSeconds × failureThreshold`: una startupProbe con `periodSeconds: 2` y `failureThreshold: 30` concede 60 segundos para arrancar sin retrasar la detección de cuelgues después. La liveness solo debe comprobar el propio proceso; si comprueba la base de datos, un corte de esta reinicia todos los Pods en bucle.

**Recursos: requests y limits.** Las **requests** son lo que el planificador reserva para colocar un Pod en un nodo; los **limits**, el máximo permitido. Si un contenedor supera su límite de **memoria**, el kernel lo mata (**OOMKilled**, código de salida 137); si supera el de **CPU**, se le frena (*throttling*), no se le mata. Según cómo los declares, el Pod recibe una clase de calidad de servicio: **Guaranteed** (requests igual a limits), **Burstable** o **BestEffort** (sin nada), que es la primera en ser desalojada cuando un nodo se queda sin memoria. Desde Kubernetes 1.35 puedes cambiar los recursos de un Pod en caliente sin recrearlo, y en 1.38 los recursos a nivel de Pod, compartidos entre sus contenedores, son estables.

**Diagnóstico en cuatro comandos:**

```bash
kubectl get pods                          # estado y número de reinicios
kubectl describe pod pagos-7d9f…          # eventos, último estado y código de salida
kubectl logs pagos-7d9f… --previous       # logs del contenedor que acaba de morir
kubectl get events --sort-by=.lastTimestamp
```

| Estado | Causa habitual | Dónde mirar |
|---|---|---|
| `CrashLoopBackOff` | El proceso termina al arrancar: configuración ausente, error de código | `logs --previous` |
| `OOMKilled` | Superó el límite de memoria: fuga o límite mal dimensionado | `describe` y métricas de memoria |
| `ImagePullBackOff` | Imagen inexistente o sin permiso para el registro | Eventos del Pod |
| `Pending` | Ningún nodo tiene las requests disponibles | Eventos del planificador |

## Ejemplo trabajado

Raúl empieza por el servicio de pagos. `kubectl describe` muestra `Last State: Terminated, Exit Code: 1` y cinco reinicios. `kubectl logs --previous` da la causa en una línea: `invalid configuration: PAYMENTS_WEBHOOK_SECRET`. El despliegue añadió una variable nueva que nadie creó en el Secret de producción. Crea el Secret desde el gestor de secretos, el rollout continúa solo y, como el Deployment usaba `maxUnavailable: 0`, ningún cliente notó el fallo.

Después pasa al servicio de informes, un proceso Node.js con límite de 512 MiB. Las métricas muestran que la memoria del contenedor sube de 300 a 512 MiB en unas cuatro horas y entonces llega el `OOMKilled`. Detecta dos problemas. Primero, el heap de V8 no estaba limitado, así que el proceso no sabía que debía recolectar basura antes de llegar al límite del contenedor. Segundo, un perfil de memoria revela una caché en memoria sin tamaño máximo.

La corrección combina ambas cosas: limita la caché a 5000 entradas, fija `--max-old-space-size=384` para dejar margen a los búferes fuera del heap y ajusta los recursos a `requests: 512Mi` y `limits: 640Mi` según el uso medido. Una semana después, la memoria se estabiliza en 420 MiB y no hay reinicios. Subir el límite a 4 GB solo habría retrasado el fallo y reservado memoria que otros servicios necesitaban.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Liveness que consulta la base de datos | Un corte de la base de datos reinicia todos los Pods | Liveness solo del proceso; dependencias en readiness |
| Sin startupProbe en arranques lentos | La liveness mata el contenedor antes de que arranque | startupProbe con una ventana adecuada |
| Pods sin requests | El planificador sobrecarga nodos y el HPA no puede calcular porcentajes | Requests basadas en el uso medido |
| Subir límites de memoria sin investigar | La fuga sigue y se desperdicia capacidad | Perfil de memoria y límites dimensionados |
| Borrar el Pod como primera reacción | Se pierden los logs y eventos que explican la causa | `describe` y `logs --previous` antes de actuar |
| Límite de memoria del contenedor sin ajustar el runtime | El proceso no sabe que tiene un tope y muere por OOM | Ajustar heap o runtime por debajo del límite |

## Criterio profesional

Las sondas son un contrato: cada una debe responder solo su pregunta y decir la verdad. Una readiness que siempre devuelve `200` y una liveness que depende de servicios externos son igual de peligrosas, porque engañan a Kubernetes en direcciones opuestas.

Dimensiona recursos con datos, no con intuición. Mide el uso real durante una semana, fija requests cerca del percentil habitual y deja margen en los límites de memoria. Muchos equipos prefieren no poner límite de CPU en servicios sensibles a la latencia para evitar el throttling, pero mantienen siempre la request y el límite de memoria.

Ante un incidente, recoge la evidencia antes de actuar: estado, eventos, código de salida y logs del contenedor anterior. Con esos cuatro datos resuelves la mayoría de los casos en minutos, y lo que aprendas se convierte en una alerta o una prueba para la próxima vez.

## Checklist

- [ ] Cada contenedor tiene readiness, liveness y, si arranca lento, startupProbe.
- [ ] La liveness no depende de bases de datos ni servicios externos.
- [ ] Todos los contenedores declaran requests y límite de memoria basados en datos.
- [ ] El runtime (heap, workers) está ajustado al límite del contenedor.
- [ ] Antes de borrar un Pod, guardo `describe` y `logs --previous`.

:::callout[Idea clave]{type="key"}
Las sondas le dicen a Kubernetes cuándo enviar tráfico y cuándo reiniciar; los recursos, dónde colocar cada Pod y cuánto puede consumir. Ante un fallo, `describe` y `logs --previous` te dan la causa antes de que borrar el Pod la haga desaparecer.
:::
