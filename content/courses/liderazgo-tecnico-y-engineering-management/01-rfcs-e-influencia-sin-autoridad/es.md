---
title: Doble vía de liderazgo técnico, RFCs e influencia sin autoridad
slug: rfcs-e-influencia-sin-autoridad
objective: Estructurar el reparto de responsabilidades entre Staff Engineer y Engineering Manager y conducir un RFC transversal sin autoridad jerárquica.
minutes: 45
---

## La doble vía de liderazgo técnico

Cuando una organización de ingeniería supera los 20 o 30 ingenieros, las decisiones dejan de caber en la cabeza de una sola persona. El crecimiento más allá del nivel Senior se divide en una **doble vía** equivalente en impacto y compensación: **Contribuidor Individual (Staff / Principal Engineer)** y **Gestión de Ingeniería (Engineering Manager, EM)**. Ninguno reporta conceptualmente «por debajo» del otro; operan como una alianza complementaria junto a Producto.

| Dimensión | Staff / Principal Engineer (IC) | Engineering Manager (EM) |
|---|---|---|
| **Responsabilidad primaria** | Dirección técnica transversal, estándares, arquitectura evolutiva y problemas de alta ambigüedad | Crecimiento de personas, contratación, desempeño, salud del equipo, capacidad y compromiso de entrega |
| **Papel en decisiones técnicas** | Propone soluciones, expone trade-offs y alinea criterios entre squads | Garantiza que exista un proceso claro, protege el tiempo de diseño y asume la rendición de cuentas del resultado |
| **Fuente de influencia** | Credibilidad técnica, contexto sistémico y escritura clara (sin reportes directos) | Autoridad organizativa sobre el equipo y alineación directa con negocio y dirección |
| **Fallo típico al invadir roles** | Reasignar prioridades o evaluar desempeño de pares sin mandato | Dictar detalles de implementación o convertirse en cuello de botella de revisiones de código |

Siguiendo la taxonomía de Will Larson, el rol Staff adopta distintos arquetipos según el contexto organizativo (**Tech Lead**, **Architect**, **Solver** o **Right Hand**), pero en todos ellos su palanca no es dar órdenes, sino reducir la incertidumbre y multiplicar el impacto de varios equipos.

## Proceso de RFC y Design Docs

Para decisiones que afectan a múltiples servicios o squads, las reuniones improvisadas escalan mal: premian a quien habla más fuerte y se olvidan en semanas. Un **RFC (Request for Comments)** o **Design Doc** traslada el debate a escritura asíncrona antes de invertir meses de desarrollo.

Un ciclo de RFC que evita parálisis cumple cuatro fases:

1. **Pre-socialización dirigida:** antes de publicar el borrador en canales masivos, conversa en sesiones 1:1 con los 2 o 3 referentes más afectados. Publicar un documento «sorpresa» activa reacciones defensivas y oculta restricciones críticas.
2. **Borrador conciso y evaluable:** incluye contexto con datos reales, objetivos, **no-objetivos explícitos** (para frenar la expansión de alcance), al menos dos alternativas viables más la opción de no actuar, trade-offs, plan de migración/rollback y preguntas abiertas concretas.
3. **Ventana de revisión acotada:** fija un plazo claro (habitualmente 3 a 5 días hábiles), separa comentarios bloqueantes de preferencias de estilo y calibra el rigor según reversibilidad (*two-way door* frente a *one-way door*).
4. **Cierre explícito con un único decisor:** consenso informado no equivale a unanimidad. Define desde el inicio el modelo **DACI** (*Driver*, *Approver*, *Contributors*, *Informed*). Al vencer el plazo, el *Approver* decide, documenta la resolución y el equipo aplica **disagree and commit**.

## Influencia sin autoridad en la práctica

Influir sin jerarquía exige demostrar cómo una propuesta mejora métricas compartidas (fiabilidad, tiempo de entrega, experiencia de desarrollo) y hacer del camino recomendado el camino más fácil mediante *golden paths* y plantillas listas para usar.

- `✗` Publicar un RFC de 15 páginas sin aviso previo, exigir unanimidad del 100 % y escalar al VP ante cualquier desacuerdo técnico.
- `✓` Pre-socializar restricciones con los squads afectados, acotar el RFC a 2–4 páginas con no-objetivos claros, cerrar con el *Approver* DACI y escalar a dirección solo cuando chocan prioridades estratégicas.

:::callout[RFC frente a ADR: dos artefactos complementarios]{type="key"}
Usa un **RFC** para deliberar, recoger objeciones y alinear a varios equipos *antes* de comprometer recursos. Cuando el *Approver* cierre el RFC, condensa el resultado final y sus umbrales de revisión en un **ADR** inmutable dentro del repositorio.
:::
