---
title: SLI, SLO y presupuestos de error
slug: sli-slo-y-error-budgets
objective: Calcular SLIs, presupuestos de error en 30 días y tasas de quemado para decidir políticas de lanzamiento en SRE.
minutes: 50
---

## Por qué 100 % es el objetivo equivocado

El 100 % de disponibilidad casi nunca es el objetivo correcto. Cada «nueve» adicional multiplica la complejidad arquitectónica, el coste en infraestructura y la fricción para entregar producto; además, el propio dispositivo o la red del usuario ya fallan con más frecuencia que un 99,999 %. En **Site Reliability Engineering (SRE)** la fiabilidad no es un ideal absoluto, sino un **presupuesto compartido** entre producto e ingeniería.

## SLI, SLO y SLA: tres niveles distintos

Confundir estos tres conceptos genera alertas inútiles o promesas comerciales imposibles de sostener:

| Concepto | Qué define | Ejemplo concreto | Audiencia |
|---|---|---|---|
| **SLI** (*Indicator*) | Medición cuantitativa de la experiencia del usuario | `peticiones 2xx/3xx/4xx ÷ peticiones válidas × 100` | Equipos de ingeniería |
| **SLO** (*Objective*) | Objetivo interno sobre un SLI en una ventana móvil | «≥ 99,9 % de peticiones sin error 5xx en 30 días» | Ingeniería y producto |
| **SLA** (*Agreement*) | Contrato legal con penalizaciones o créditos | «≥ 99,5 % mensual o 10 % de crédito en factura» | Clientes y legal |

El **SLO siempre debe ser más estricto que el SLA** para detectar degradaciones y reaccionar mucho antes de incumplir el contrato. Además, un buen SLI excluye tráfico inválido (como errores 401/404 esperados del cliente) cuando mide salud del servidor, o evalúa latencia (`peticiones < 250 ms ÷ peticiones válidas`) para captar degradación sin caídas totales.

## Presupuesto de error y tasa de quemado (burn rate)

El **error budget** es la cantidad de fallo aceptable durante la ventana del SLO: `Error Budget = 1 − SLO`. En una ventana de **30 días** (43 200 minutos o 720 horas), el margen se traduce directamente a minutos de indisponibilidad equivalente:

| SLO (30 días) | Error budget (%) | Minutos permitidos en 30 días |
|---|---|---|
| 99,0 % | 1,0 % | 432 min (7 h 12 min) |
| 99,5 % | 0,5 % | 216 min (3 h 36 min) |
| 99,9 % | 0,1 % | 43,2 min |
| 99,95 % | 0,05 % | 21,6 min |
| 99,99 % | 0,01 % | 4,32 min |

La **tasa de quemado (*burn rate*)** mide a qué velocidad consumes ese presupuesto respecto a la tasa sostenible:

```text
burn_rate = tasa_de_error_observada / (1 - SLO)
horas_hasta_agotar_presupuesto = 720 / burn_rate   (ventana de 30 días)
```

Un *burn rate* de **1** agota el 100 % del presupuesto exactamente al día 30. Un *burn rate* de **14,4** consume el **2 % del presupuesto mensual en una sola hora** (y lo agotaría por completo en 50 horas). Si tu SLO es 99,9 % (presupuesto 0,1 %) y sufres 1 % de errores 5xx, estás quemando a **10×**.

## Política de error budget y relación con DORA

Un presupuesto sin reglas acordadas de antemano es solo un número decorativo. La **Error Budget Policy** pactada entre producto y SRE fija acciones objetivas cuando el presupuesto restante cae a cero (o un solo incidente quema más del 20 %): se pausan lanzamientos de nuevas funcionalidades —manteniendo parches críticos de seguridad y P0— y el equipo dedica el sprint a resiliencia, pruebas y despliegues progresivos.

Esto conecta directamente con las **cinco métricas DORA** (*Deployment Frequency*, *Lead Time for Changes*, *Failed Deployment Recovery Time*, *Change Fail Rate* y *Deployment Rework Rate*): quemar el presupuesto por despliegues defectuosos o retrabajos no planificados indica que falta automatización de verificación, no que haya que renunciar a entregar rápido.

## Antipatrones frecuentes

- ✗ Usar «CPU < 70 %» como SLI principal → ✓ Medir eventos centrados en el usuario (éxito de checkout, latencia p95).
- ✗ Igualar el SLO interno al SLA del contrato → ✓ Reservar colchón (p. ej. SLO 99,95 % para un SLA de 99,9 %).
- ✗ Negociar la política en medio de un incidente → ✓ Firmar la *Error Budget Policy* antes de entrar en producción.

:::callout[Prefiere SLIs basados en eventos]{type="key"}
Calcula el SLI como proporción de eventos (`buenos / válidos`) antes que en minutos «arriba o abajo»: cinco minutos caído en hora pico dañan a cien veces más usuarios que cinco minutos de madrugada.
:::
