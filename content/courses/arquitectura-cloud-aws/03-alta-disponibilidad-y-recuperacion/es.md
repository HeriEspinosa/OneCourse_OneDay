---
title: Alta disponibilidad, SLA, RPO y recuperación ante desastres
slug: alta-disponibilidad-y-recuperacion
objective: Calcular disponibilidad en serie y paralelo, presupuesto de indisponibilidad por SLA y diseñar recuperación Multi-AZ o Multi-Región según RPO y RTO.
minutes: 50
---

## Disponibilidad compuesta: serie frente a paralelo

La **disponibilidad** mide el porcentaje de tiempo en que un sistema atiende tráfico correctamente. En arquitectura distribuida, combinar componentes cambia radicalmente el resultado según si dependen entre sí (**serie**) o se respaldan mutuamente (**paralelo**):

- **Componentes en serie:** la petición falla si **cualquiera** cae (por ejemplo, API que necesita síncronamente a la base de datos). Se multiplican sus disponibilidades expresadas entre 0 y 1:

> A_serie = A₁ × A₂ × … × Aₙ

Dos servicios de **99,9 %** (`0,999`) en serie bajan a `0,999 × 0,999 = 0,998001` (**99,80 %**). Cada dependencia síncrona obligatoria **reduce** la disponibilidad total.

- **Componentes en paralelo (redundancia activa):** el sistema solo cae si **todos** fallan a la vez (por ejemplo, dos nodos independientes en dos AZ detrás de un ALB). Se calcula restando a 1 la probabilidad de fallo simultáneo:

> A_paralelo = 1 − (1 − A₁) × (1 − A₂)

Con dos nodos idénticos de disponibilidad `a`: `1 − (1 − a)²`. Dos nodos de **99 %** (`0,99`) en paralelo suben a `1 − 0,01² = 0,9999` (**99,99 %**).

## Presupuesto de indisponibilidad por SLA

Un **SLA** (Service Level Agreement) compromete un porcentaje mínimo de disponibilidad. Para convertirlo en minutos reales de caída permitida, multiplica la fracción de indisponibilidad `(100 − SLA) ÷ 100` por los **43 200 minutos** de un mes de 30 días (o **525 600 minutos** en un año de 365 días):

| SLA | Caída máxima / mes (30 días) | Caída máxima / año |
|---|---|---|
| **99 %** (dos nueves) | 432 min (~7,2 h) | ~3,65 días |
| **99,9 %** (tres nueves) | 43,2 min | ~8,76 h |
| **99,95 %** | 21,6 min | ~4,38 h |
| **99,99 %** (cuatro nueves) | 4,32 min | ~52,6 min |
| **99,999 %** (cinco nueves) | ~26 s | ~5,26 min |

Cada nueve adicional multiplica el coste y la complejidad operativa; pacta el nivel que el negocio realmente necesita pagar.

:::callout[El SLA de AWS no garantiza el SLA de tu aplicación]{type="warning"}
AWS responde por su infraestructura subyacente, pero un despliegue defectuoso, una migración que bloquea tablas o desplegar en una sola AZ tumban tu servicio sin que AWS incumpla su SLA.
:::

## RPO, RTO y estrategias Multi-AZ frente a Multi-Región

Dos objetivos guían cualquier plan de recuperación ante desastres (DR):

- **RPO (Recovery Point Objective):** pérdida máxima tolerable de datos medida en tiempo (por ejemplo, «no perder más de 5 minutos de pedidos»). Dicta la frecuencia de copias o el tipo de replicación.
- **RTO (Recovery Time Objective):** tiempo máximo tolerable para volver a operar tras el incidente. Dicta cuánta infraestructura mantienes pre-aprovisionada.

**Multi-AZ** (varias Zonas de Disponibilidad en una misma Región) ofrece latencias de 1–2 ms, lo que habilita replicación **síncrona** (RDS Multi-AZ, Aurora en 3 AZ) con RPO cercano a cero frente a fallos de centro de datos. **Multi-Región** protege ante una caída regional completa o requisitos globales, pero la distancia física impone replicación **asíncrona** (Aurora Global Database, S3 CRR, DynamoDB Global Tables) y mayor coste:

| Estrategia DR | RTO típico | RPO típico | Coste continuo |
|---|---|---|---|
| **Backup & Restore** | Horas | Horas | Mínimo (solo copias remotas) |
| **Pilot Light** | Decenas de minutos | Minutos | Bajo (datos replicados, cómputo apagado) |
| **Warm Standby** | Minutos | Segundos a minutos | Medio (entorno reducido siempre activo) |
| **Multi-Site Active-Active** | Cercano a cero | Cercano a cero | Máximo (tráfico paralelo en ambas regiones) |

- `✗` Diseñar Multi-Site Active-Active cuando negocio tolera 2 horas de RTO y el presupuesto es limitado.
- `✓` Usar Multi-AZ como base obligatoria en producción y elegir la estrategia Multi-Región que cumpla exactamente el RPO y RTO acordados.
