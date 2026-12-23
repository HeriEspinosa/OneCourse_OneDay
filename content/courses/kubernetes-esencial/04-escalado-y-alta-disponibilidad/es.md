---
title: Escalado automático y alta disponibilidad
slug: escalado-y-alta-disponibilidad
objective: Calcular el escalado del HorizontalPodAutoscaler y aplicar PodDisruptionBudgets y reparto topológico para mantener la disponibilidad.
minutes: 50
---

## Situación real

Natalia es ingeniera de plataforma en una empresa de venta de entradas para conciertos. Cuando sale a la venta una gira importante, el tráfico se multiplica por diez en dos minutos. Hasta ahora, el equipo subía réplicas a mano la noche anterior y las bajaba al día siguiente; si el anuncio se adelantaba o alguien lo olvidaba, la web caía justo en el momento de más ingresos.

Un martes sin ventas especiales ocurre algo peor. El proveedor de nube actualiza los nodos del clúster y drena tres a la vez. Las tres réplicas de la API de pagos estaban en la misma zona y en esos nodos, así que durante cuatro minutos no queda ninguna disponible. Natalia necesita dos cosas distintas: que el clúster escale solo según la demanda y que ninguna operación de mantenimiento pueda dejar un servicio crítico sin réplicas.

## El concepto

**Escalado horizontal de Pods.** El **HorizontalPodAutoscaler** (HPA) ajusta el número de réplicas de un Deployment comparando una métrica con su objetivo. Con CPU, la métrica es el **porcentaje de uso respecto a las requests**, por eso sin requests el HPA no puede funcionar. La fórmula es:

`réplicas deseadas = ⌈ réplicas actuales × (utilización actual ÷ utilización objetivo) ⌉`

Para evitar oscilaciones, el HPA no actúa si la relación está dentro de una **tolerancia** del 10 %, y al reducir aplica una **ventana de estabilización** (300 s por defecto) para no quitar réplicas por un valle momentáneo. El resultado siempre se limita a `minReplicas` y `maxReplicas`. Para cargas guiadas por eventos (mensajes en una cola, peticiones pendientes), **KEDA** amplía el HPA con decenas de fuentes de métricas y permite escalar a cero.

**Escalado del clúster.** Si el HPA pide más Pods de los que caben, quedan en `Pending`. Herramientas como **Cluster Autoscaler** o **Karpenter** detectan esos Pods y añaden nodos en uno o dos minutos; cuando sobran, los consolidan. El **escalado vertical** (VPA) recomienda o ajusta las requests, y desde Kubernetes 1.35 puede hacerlo en caliente sin recrear el Pod.

**Disponibilidad ante interrupciones.** Kubernetes distingue entre interrupciones involuntarias (un nodo que falla) y **voluntarias** (drenajes, actualizaciones, consolidación). Para estas últimas existen los **PodDisruptionBudgets** (PDB): `minAvailable` o `maxUnavailable` indican cuántas réplicas deben seguir en pie, y `kubectl drain` espera antes de expulsar Pods que violarían el presupuesto. Para sobrevivir a la caída de una zona, las **topologySpreadConstraints** reparten las réplicas entre zonas y nodos.

| Mecanismo | Qué ajusta | Responde a |
|---|---|---|
| HPA | Número de réplicas | CPU, memoria o métricas personalizadas |
| KEDA | Réplicas, incluso a cero | Colas, eventos y métricas externas |
| VPA / redimensionado en caliente | Requests y límites | Uso real de cada contenedor |
| Cluster Autoscaler / Karpenter | Número de nodos | Pods `Pending` o nodos infrautilizados |
| PodDisruptionBudget | Réplicas mínimas durante interrupciones voluntarias | Drenajes y actualizaciones |
| topologySpreadConstraints | Ubicación de las réplicas | Fallos de nodo o de zona |

## Ejemplo trabajado

Natalia configura un HPA para la API con objetivo del 60 % de CPU, `minReplicas: 4` y `maxReplicas: 40`. Cada Pod tiene `requests.cpu: 500m`.

Al abrir la venta, las 4 réplicas consumen de media 450 m, es decir, un 90 % de sus requests. La relación es 90 ÷ 60 = 1,5, fuera de la tolerancia, así que el HPA pide ⌈4 × 1,5⌉ = 6 réplicas. Un minuto después, con más tráfico, la utilización media de las 6 es del 95 % y pide ⌈6 × 95 ÷ 60⌉ = 10. Los Pods que no caben quedan en `Pending` y Karpenter añade dos nodos en unos 70 segundos. Cuando la utilización baja al 63 %, la relación es 1,05 y el HPA no hace nada: está dentro de la tolerancia.

Para el mantenimiento, crea un PDB y reparte las réplicas por zonas:

```yaml
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: pagos
spec:
  maxUnavailable: 1
  selector:
    matchLabels: { app: pagos }
---
# Fragmento del Deployment de pagos
topologySpreadConstraints:
  - maxSkew: 1
    topologyKey: topology.kubernetes.io/zone
    whenUnsatisfiable: DoNotSchedule
    labelSelector:
      matchLabels: { app: pagos }
```

Con 6 réplicas en 3 zonas (2 por zona) y `maxUnavailable: 1`, la siguiente actualización de nodos drena de uno en uno y espera a que cada Pod expulsado se reprograme antes de seguir. Incluso si una zona entera cae, quedan 4 réplicas atendiendo.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| HPA sin requests de CPU | No puede calcular la utilización y no escala | Requests basadas en el uso medido |
| `minReplicas: 1` en servicios críticos | Un solo fallo o drenaje deja el servicio caído | Mínimo de 2–3 réplicas repartidas |
| `maxReplicas` sin límite real | Un bucle o un ataque dispara el coste | Máximo calculado según capacidad y presupuesto |
| PDB con `minAvailable` igual al número de réplicas | Bloquea todos los drenajes y actualizaciones | Permitir al menos una interrupción a la vez |
| Todas las réplicas en la misma zona | La caída de la zona tumba el servicio | `topologySpreadConstraints` por zona |
| Escalar con CPU un servicio limitado por una cola | El HPA no ve la presión real | Métricas de cola con KEDA |

## Criterio profesional

El escalado automático no sustituye al dimensionamiento: si las requests no reflejan el uso real, el HPA escala tarde o demasiado pronto. Empieza midiendo, fija requests realistas y elige como métrica la que mejor represente la presión del servicio: CPU para APIs que calculan, longitud de cola para workers, latencia o peticiones por segundo cuando lo permita tu sistema de métricas.

Diseña los límites como un presupuesto. `maxReplicas` protege tu factura y a las dependencias que hay detrás, como la base de datos, que también tiene un máximo de conexiones. Para picos previsibles, combina el autoescalado con un escalado programado previo, porque los nodos nuevos tardan minutos en estar listos.

La disponibilidad se diseña antes del incidente: PDB para que el mantenimiento no te deje sin réplicas, reparto por zonas para sobrevivir a la caída de una, y pruebas periódicas drenando nodos en preproducción.

## Checklist

- [ ] Todos los Deployments con HPA tienen requests definidas.
- [ ] `minReplicas` y `maxReplicas` están justificados por disponibilidad y coste.
- [ ] Los servicios críticos tienen un PDB que permite drenar de uno en uno.
- [ ] Las réplicas se reparten entre zonas con `topologySpreadConstraints`.
- [ ] Los workers escalan según la longitud de su cola, no solo por CPU.

:::callout[Idea clave]{type="key"}
El HPA multiplica las réplicas por la relación entre uso y objetivo, con tolerancia y límites; el autoscaler del clúster pone los nodos. PodDisruptionBudgets y reparto por zonas garantizan que ni el mantenimiento ni la caída de una zona dejen tu servicio sin réplicas.
:::
