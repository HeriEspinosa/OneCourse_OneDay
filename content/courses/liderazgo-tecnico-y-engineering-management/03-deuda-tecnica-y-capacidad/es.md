---
title: Gestión de deuda técnica y negociación de capacidad sostenible
slug: deuda-tecnica-y-capacidad
objective: Traducir deuda técnica y Deployment Rework Rate a impacto económico para negociar capacidad sostenible con Producto y Dirección.
minutes: 50
---

## Situación real

Hugo es director de ingeniería en Facturalia, un software de facturación para empresas. Casi un tercio de los despliegues son correcciones urgentes, el módulo de cobros falla cada vez que se toca y el servicio principal sigue en Node.js 20, sin soporte desde abril de 2026. Cuando Hugo pidió a la dirección «un trimestre para refactorizar», le respondieron que el plan comercial no lo permitía. El equipo, frustrado, propone parar todo durante tres meses y reescribir desde cero. Hugo sabe que ninguna de las dos posturas funcionará.

## El concepto

**Deuda técnica como decisión financiera.** Ward Cunningham acuñó la metáfora: un atajo consciente permite entregar antes (el **principal**), pero mantenerlo sin pagar cobra **intereses** en cada cambio futuro. Martin Fowler distinguió en su cuadrante entre deuda **deliberada y prudente** («salimos con un diseño simple y lo mejoramos cuando validemos la demanda») y la deuda imprudente o accidental. No todo código que no gusta es deuda.

**Los puntos calientes.** Un módulo feo pero estable que nadie toca desde hace dos años apenas cobra intereses. La deuda peligrosa está donde coinciden **cambios frecuentes**, **alta complejidad** y **mucho retrabajo en producción**. Cruzar el historial de cambios del repositorio con los incidentes permite encontrar esos puntos calientes.

**Traducir a lenguaje de negocio.** «Hay que refactorizar el módulo de cobros porque está acoplado» no se puede comparar con ingresos comprometidos. Hay que traducir los síntomas a coste de oportunidad, riesgo de ingresos y previsibilidad:

| Señal técnica | Evidencia | Impacto de negocio |
|---|---|---|
| Módulos acoplados y pruebas frágiles | Tasa de retrabajo del 29 %, tasa de fallo del 19 % | Casi uno de cada tres despliegues es un parche urgente |
| Integración continua lenta y despliegues acoplados | Tiempo de entrega de 1,5 a 8 días | Retrasos en compromisos con grandes clientes |
| Plataforma sin soporte (Node.js 20, fin de soporte en abril de 2026) | Vulnerabilidades sin parche oficial | Riesgo en auditorías de seguridad y renovaciones |
| Contención en tablas compartidas | Latencia alta e incidentes de bloqueo | Penalizaciones por niveles de servicio y clientes que se van |

**Modelos sostenibles de capacidad.** Las paradas totales de producto rara vez funcionan: frenan ingresos, destruyen la confianza de la dirección y suelen alargarse. Funcionan mejor tres mecanismos combinados:

1. **Presupuesto continuo de salud técnica:** entre el 15 % y el 25 % de la capacidad, reservado cada trimestre para los puntos calientes, con hitos visibles.
2. **Objetivos compartidos entre Ingeniería y Producto:** cada inversión técnica ligada a un resultado que el negocio entiende (por ejemplo, bajar la tasa de retrabajo del 12 % para poder cumplir la hoja de ruta).
3. **Coste real dentro de las funcionalidades:** si una funcionalidad toca un punto caliente, su estimación incluye el saneamiento necesario.

## Ejemplo trabajado

Hugo prepara la conversación con la dirección:

1. **Puntos calientes.** Cruza seis meses de cambios e incidentes: tres módulos concentran el 70 % del retrabajo. El generador de informes, antiguo pero estable, queda fuera.
2. **Coste.** Con 40 ingenieros y una tasa de retrabajo del 29 %, unos 1,5 meses-equipo por trimestre se van en correcciones. Además, dos grandes clientes han recibido entregas con retraso.
3. **Propuesta.** Un 20 % de capacidad durante dos trimestres, centrado en los tres módulos y en migrar a Node.js 24, con un objetivo compartido con Producto: tasa de retrabajo por debajo del 12 % y tiempo de entrega por debajo de 3 días.
4. **Visibilidad.** Revisión quincenal con Producto de cifras y avances.

La dirección aprueba porque ve el coste en dinero y un plan acotado. Al cabo de dos trimestres, la tasa de retrabajo baja al 11 % y el equipo recupera capacidad para la hoja de ruta.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Pedir tiempo con argumentos técnicos | El negocio no puede compararlo | Traducir a coste e ingresos |
| Parar todo para reescribir | Frena ingresos y suele alargarse | Presupuesto continuo del 15–25 % |
| Arreglar deuda «en ratos libres» | Nunca hay ratos libres | Capacidad reservada y visible |
| Reescribir código frío | No mueve ninguna métrica | Atacar los puntos calientes |
| Ocultar el coste en las estimaciones | El problema se vuelve invisible | Incluir el saneamiento en la estimación |
| Inversión sin objetivos medibles | Se pierde la confianza | Metas compartidas con Producto |

## Criterio profesional

Quien gestiona deuda técnica con criterio la trata como una decisión económica, no como una queja. Usa datos para encontrar los puntos calientes y deja en paz el código estable aunque no le guste. Traduce cada problema técnico a dinero, plazos y riesgos que el negocio entiende. Propone capacidad continua y acotada en lugar de grandes reescrituras. Y rinde cuentas con objetivos medibles compartidos con Producto, para que la inversión técnica gane credibilidad con cada trimestre.

## Checklist

- [ ] La deuda está identificada con datos de cambios e incidentes.
- [ ] Se priorizan los puntos calientes, no el código frío.
- [ ] Cada problema está traducido a impacto de negocio.
- [ ] Hay un presupuesto continuo de salud técnica.
- [ ] Las inversiones tienen objetivos compartidos con Producto.
- [ ] Las estimaciones incluyen el saneamiento necesario.
- [ ] Las plataformas sin soporte están en el plan.
- [ ] Hay revisiones periódicas con cifras.

:::callout[Idea clave]{type="key"}
La deuda técnica se negocia en el lenguaje del negocio: coste, ingresos en riesgo y previsibilidad. Ataca los puntos calientes con capacidad continua y objetivos medibles, no con grandes reescrituras.
:::
