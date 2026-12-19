---
title: Gestión de deuda técnica y negociación de capacidad sostenible
slug: deuda-tecnica-y-capacidad
objective: Traducir deuda técnica y Deployment Rework Rate a impacto económico para negociar capacidad sostenible con Producto y Dirección.
minutes: 50
---

## Deuda técnica como decisión financiera, no como queja

Ward Cunningham acuñó la metáfora de la **deuda técnica** con precisión financiera: asumir un atajo consciente permite entregar valor antes (*principal*), pero mantener ese atajo sin amortizar cobra **intereses compuestos** en cada cambio futuro. Martin Fowler formalizó el **Cuadrante de Deuda Técnica** distinguiendo la deuda **deliberada y prudente** («salimos hoy con un esquema simple y pagamos el coste tras validar demanda») de la negligencia imprudente o el simple código que no coincide con las preferencias estéticas de un equipo.

No todo código antiguo es deuda prioritaria. Un módulo feo pero estable que nadie modifica en dos años cobra un interés cercano a cero. La deuda peligrosa vive en los **hotspots**: zonas donde coinciden **alta frecuencia de cambios** (*churn*), **alta complejidad** y **alto retrabajo en producción**.

## Traducir riesgo técnico a impacto de negocio

Pedir tiempo a Producto o a Dirección con argumentos técnicos abstractos («hay que refactorizar `billing` porque está muy acoplado») suele fracasar porque negocio no puede comparar «limpieza de código» contra ingresos comprometidos. El papel del Engineering Manager junto al Staff Engineer es traducir síntomas técnicos a **coste de oportunidad, riesgo de ingresos y previsibilidad**.

| Señal técnica | Evidencia medible | Impacto de negocio |
|---|---|---|
| Módulos acoplados y pruebas frágiles | Deployment Rework Rate al 29 % y CFR al 19 % | Casi 1 de cada 3 despliegues son parches urgentes; ~1,5 meses-squad perdidos por trimestre |
| Pipelines lentos y despliegues acoplados | Lead Time pasa de 1,5 días a 8 días | Retrasos repetidos en entregas *enterprise* y pérdida de acuerdos con plazos estrictos |
| Runtimes sin soporte (p. ej. Node.js 20 EOL desde abril de 2026) | Vulnerabilidades sin parche oficial | Bloqueo en auditorías SOC 2 y riesgo de no renovación en cuentas B2B |
| Contención en tablas compartidas | Latencia P99 degradada e incidentes de cierre | Créditos por incumplimiento de SLA, sobrecarga de soporte y riesgo de *churn* |

## Modelos sostenibles de reserva de capacidad

Las **congelaciones totales de producto** (*feature freezes* de 3 meses para reescribir desde cero) rara vez funcionan: frenan ingresos, destruyen la confianza ejecutiva y suelen alargarse sin resolver la disciplina diaria. En su lugar, combina tres mecanismos sostenibles:

1. **Presupuesto continuo de salud técnica (15 %–25 % de capacidad):** reservado de forma explícita cada trimestre para amortizar hotspots y actualizar plataformas críticas, siempre con hitos observables.
2. **OKRs compartidos entre Ingeniería y Producto:** vincula cada inversión técnica a resultados que negocio entiende (por ejemplo, bajar Deployment Rework Rate por debajo del 12 % y Lead Time a menos de 3 días para habilitar la hoja de ruta del próximo trimestre).
3. **Coste real integrado en funcionalidades:** cuando Producto prioriza una funcionalidad sobre un hotspot, incluye el saneamiento necesario en la estimación oficial en lugar de prometer «refactorizar los viernes si sobra tiempo».

- `✗` Pedir un mes de *feature freeze* opaco sin métricas o aceptar el 100 % del roadmap esperando arreglar deuda en ratos libres.
- `✓` Negociar un 20 % de capacidad explícita enfocada en hotspots con metas trimestrales de DORA y visibilidad quincenal a nivel de equipo.

:::callout[Ataca los hotspots, ignora el código frío]{type="tip"}
Prioriza siempre el cruce entre **frecuencia de cambio** y **tasa de retrabajo**. Reescribir una herramienta interna que nadie toca desde hace 18 meses consume credibilidad ejecutiva sin mover ni una sola métrica DORA ni un objetivo de negocio.
:::
