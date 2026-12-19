---
title: 'ADRs y evolución arquitectónica: monolito modular frente a microservicios'
slug: adr-y-evolucion-arquitectonica
objective: Evaluar trade-offs entre monolito modular y microservicios y redactar un ADR defendible con contexto, alternativas y consecuencias.
minutes: 45
---

## Arquitectura como gestión de trade-offs

La Primera Ley de la Arquitectura de Software (Mark Richards y Neal Ford) resume el oficio: **todo en arquitectura es un trade-off**. Si crees haber encontrado una solución sin desventajas, todavía no has analizado sus costes ocultos.

El error organizativo más caro en equipos de producto es la **distribución prematura**: adoptar microservicios para arreglar una base de código mal modularizada. Si dos módulos no tienen fronteras claras en un mismo proceso, separarlos por red no elimina el acoplamiento; crea un **monolito distribuido** con latencia de red, fallos parciales, transacciones distribuidas y despliegues sincronizados.

## Monolito modular frente a microservicios

| Dimensión | Monolito modular | Microservicios |
|---|---|---|
| **Equipo (Ley de Conway)** | 1 a 3 equipos que comparten ciclo de entrega | Múltiples equipos autónomos con despliegues independientes |
| **Fronteras y datos** | Módulos estrictos en CI y esquemas separados por módulo | Bases de datos independientes y contratos versionados por red |
| **Consistencia** | Transacciones ACID locales cuando se requieren | Consistencia eventual, sagas y patrones *outbox* |
| **Coste de refactorización** | Bajo: mover código entre módulos ocurre en un mismo PR | Alto: exige contratos retrocompatibles y migraciones coordinadas |
| **Observabilidad** | Trazas en proceso sencillas | Exige OpenTelemetry y W3C Trace Context (`traceparent`) desde el día uno |

Mide el momento de evolucionar con datos objetivos, como las **5 métricas DORA**: *Deployment Frequency*, *Lead Time for Changes*, *Failed Deployment Recovery Time*, *Change Fail Rate* y **Deployment Rework Rate** (despliegues no planificados por incidentes). Extrae un servicio solo cuando un disparador concreto lo justifique: un perfil de escalado radicalmente distinto (por ejemplo, generación intensiva de PDFs), contención real de despliegues entre varios equipos o aislamiento estricto de cumplimiento. Cuando llegue ese punto, extrae el módulo de forma incremental con el patrón **Strangler Fig**, nunca con una reescritura total (*big bang*).

## Architecture Decision Records (ADRs)

Un **Architecture Decision Record (ADR)** es un documento breve en Markdown versionado junto al código (`docs/adr/0012-monolito-modular.md`) que captura **por qué** se tomó una decisión relevante bajo las restricciones de ese momento.

- **Estado:** `Proposed`, `Accepted`, `Deprecated` o `Superseded by ADR-XXXX`.
- **Contexto y drivers:** hechos medibles (tamaño de equipo, tráfico, deuda actual), nunca opiniones vagas.
- **Alternativas evaluadas:** al menos dos opciones reales con sus costes.
- **Decisión y consecuencias:** voz activa, beneficios esperados, trade-offs aceptados y **umbrales de revisión**.

Nunca sobrescribas un ADR aceptado para ocultar el pasado: cuando cambien las restricciones, redacta un ADR nuevo que lo reemplace (*supersedes*) y preserve el historial técnico.

## ADR débil frente a ADR defendible

- `✗` «Elegimos microservicios porque son modernos y escalan mejor.»
- `✓` «Con 10 ingenieros y 1 800 req/min mantenemos un monolito modular con esquemas PostgreSQL aislados y un worker separado para PDFs; revisaremos extraer `billing` si el equipo supera 3 squads o el tiempo de espera de despliegue excede 2 días.»

:::callout[Documenta los disparadores de reversión]{type="info"}
Incluir umbrales medibles que invalidarían el ADR elimina debates interminables en el equipo y define de antemano cuándo conviene evolucionar hacia otro estilo arquitectónico.
:::
