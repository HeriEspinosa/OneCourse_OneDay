---
title: Artefactos y compromisos
slug: artefactos-y-compromisos
objective: Proteger el Objetivo del Sprint y la Definición de Terminado ante presiones reales usando los artefactos de Scrum y sus compromisos.
minutes: 50
---

## Situación real

A mitad de sprint, el equipo de una aplicación de facturación recibe dos presiones a la vez. El director comercial pide añadir «solo un pequeño cambio» para un cliente importante, aunque no tiene nada que ver con el Objetivo del Sprint. Y, el último día, una funcionalidad está «casi terminada»: funciona, pero no tiene pruebas automatizadas ni ha pasado la revisión de código. El director quiere enseñarla en la Sprint Review y liberarla esa misma tarde. Si el equipo cede en las dos cosas, el sprint pierde su foco y el producto acumula deuda técnica que nadie ve.

## El concepto

Los artefactos de Scrum representan trabajo o valor y están diseñados para dar **transparencia**. La Guía 2020 asocia a cada uno un **compromiso** que lo vuelve medible:

| Artefacto | Qué es | Compromiso |
|---|---|---|
| **Product Backlog** | Lista emergente y ordenada de lo que se necesita para mejorar el producto. Única fuente de trabajo del Scrum Team. | **Objetivo del Producto:** el estado futuro del producto, a largo plazo. |
| **Sprint Backlog** | El Objetivo del Sprint, los elementos elegidos y el plan para entregarlos. Lo crean los Developers y lo actualizan durante el sprint. | **Objetivo del Sprint:** el único objetivo del sprint; da foco y flexibilidad sobre el trabajo exacto. |
| **Incremento** | Un paso concreto hacia el Objetivo del Producto. Se suma a los anteriores y debe ser **utilizable**. | **Definición de Terminado:** la descripción formal del estado que debe tener el trabajo para formar parte del Incremento. |

**El Objetivo del Sprint da foco.** Se define en el Sprint Planning y **no cambia** durante el sprint. Lo que sí puede ajustarse es el **trabajo** para lograrlo: si algo resulta más complejo, los Developers lo hablan con el Product Owner y renegocian el alcance sin abandonar el objetivo. Si llega algo nuevo y urgente, va al Product Backlog; solo si vuelve obsoleto el Objetivo del Sprint, el Product Owner puede cancelar el sprint.

**La Definición de Terminado no se negocia.** En cuanto un elemento cumple la Definición de Terminado, nace un Incremento. **Si no la cumple, no se libera ni se presenta en la Sprint Review**: vuelve al Product Backlog. Una Definición de Terminado típica incluye código revisado, pruebas automatizadas pasando, criterios de aceptación cumplidos, documentación actualizada y despliegue en el entorno de pruebas. Si la organización tiene una como estándar, todos los Scrum Teams la siguen como mínimo.

## Ejemplo trabajado

El Scrum Master ayuda al equipo a responder a cada presión con los compromisos:

1. **El «pequeño cambio» del director.** No tiene relación con el Objetivo del Sprint («que los clientes puedan pagar facturas con transferencia inmediata»). El Scrum Master invita al director a hablar con el Product Owner, que lo añade al Product Backlog y lo ordena en primer lugar para el siguiente sprint, que empieza en ocho días. El director acepta: sabe exactamente cuándo llegará.
2. **La funcionalidad «casi terminada».** No cumple la Definición de Terminado: faltan pruebas y revisión. No se presenta como terminada. En la Sprint Review, el equipo explica qué se completó, qué quedó pendiente y por qué; el Product Owner devuelve el elemento al Product Backlog y lo ordena para el siguiente sprint.
3. **En la retrospectiva**, el equipo detecta que las pruebas se dejan para el final y decide escribirlas a la vez que el código.

El cliente importante recibe su cambio una semana después, sin errores. La credibilidad del equipo sube porque lo que dice terminado está terminado.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Aceptar trabajo nuevo a mitad de sprint sin relación con el objetivo | Se pierde el foco y el objetivo peligra | Llevarlo al Product Backlog a través del Product Owner |
| Cambiar el Objetivo del Sprint cuando surge algo | El objetivo deja de servir de guía | Mantenerlo y renegociar solo el alcance |
| Presentar trabajo «casi terminado» | Los interesados deciden sobre algo que no existe | Mostrar solo lo que cumple la Definición de Terminado |
| Rebajar la Definición de Terminado por prisa | Crece una deuda técnica invisible | Mantenerla y ajustar el alcance |
| Sprint Backlog que nadie actualiza | El plan deja de reflejar la realidad | Que los Developers lo actualicen cada día |
| Product Backlog sin Objetivo del Producto | Los elementos no tienen dirección común | Definir y comunicar el Objetivo del Producto |

## Criterio profesional

Un Scrum Team con criterio usa los compromisos como herramientas de negociación, no como excusas. Ante una petición urgente, explica cuándo podrá entrar y por qué, en lugar de decir simplemente que no. Protege el Objetivo del Sprint sin rigidez: ajusta el trabajo cuando aprende, pero no abandona el objetivo. Defiende la Definición de Terminado porque es lo que hace transparente el estado real del producto. Y mejora la Definición de Terminado con el tiempo, añadiendo criterios de calidad a medida que el equipo madura.

## Checklist

- [ ] Existe un Objetivo del Producto conocido por todo el equipo.
- [ ] Cada sprint tiene un Objetivo del Sprint claro que no cambia durante el sprint.
- [ ] Las peticiones nuevas llegan al Product Backlog a través del Product Owner.
- [ ] El Sprint Backlog se actualiza cada día y refleja el plan real.
- [ ] Tenemos una Definición de Terminado escrita y conocida por todos.
- [ ] Solo presentamos y liberamos lo que la cumple.
- [ ] Revisamos y mejoramos la Definición de Terminado en las retrospectivas.

:::callout[Idea clave]{type="key"}
Cada artefacto tiene un compromiso que da transparencia: Objetivo del Producto, Objetivo del Sprint y Definición de Terminado. Protege el foco del sprint llevando lo nuevo al Product Backlog y no presentes como terminado nada que no cumpla la Definición de Terminado.
:::
