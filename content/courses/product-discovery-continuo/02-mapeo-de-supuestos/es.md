---
title: Mapeo de supuestos críticos y las cinco categorías de riesgo
slug: mapeo-de-supuestos
objective: Descomponer una idea de producto en supuestos falsables por categoría de riesgo y priorizarlos según impacto y evidencia.
minutes: 50
---

## Situación real

El trío de Facturia ya tiene tres soluciones para la oportunidad «me da miedo enviar una factura con errores». La favorita del equipo es una revisión automática que avisa de errores antes de enviar, y el equipo de ingeniería calcula seis semanas para construirla. El director comercial dice que «es obvio que los clientes la quieren». Marta, la product manager, sabe que la última funcionalidad «obvia» la usa el 4 % de las cuentas. Necesita saber qué tiene que ser verdad para que la revisión funcione y qué comprobar primero.

## El concepto

**Probar supuestos, no ideas completas.** Validar una funcionalidad entera exige diseñar, resolver casos límite y programar durante semanas antes de saber si aporta valor. Si el trío descompone cada solución en los **supuestos** que deben cumplirse para que funcione, puede refutarlos o ajustarlos en días.

**Hacer visibles los supuestos con un story map.** Una forma práctica de encontrarlos es trazar paso a paso lo que hacen el usuario y el sistema, desde el disparador hasta el resultado. Por ejemplo: «el usuario crea la factura», «el sistema revisa los datos», «el usuario ve los avisos», «el usuario corrige y envía». En cada paso aparecen supuestos concretos.

**Las cinco categorías.** Marty Cagan popularizó cuatro riesgos de producto: valor, usabilidad, factibilidad y viabilidad. Teresa Torres trabaja con cinco tipos de supuestos, añadiendo los **éticos**:

| Categoría | Pregunta central | Ejemplo |
|---|---|---|
| Deseabilidad | ¿Lo quieren y es mejor que su alternativa actual? | Los usuarios prefieren avisos antes de enviar a revisar después |
| Usabilidad | ¿Pueden usarlo sin ayuda ni errores graves? | Entienden qué significa cada aviso sin leer la ayuda |
| Factibilidad | ¿Podemos construirlo y operarlo? Incluye lo técnico, lo legal y la seguridad | La revisión responde en menos de un segundo con las reglas fiscales actuales |
| Viabilidad | ¿Tiene sentido para el negocio? | Reduce los tickets de soporte lo suficiente para compensar su coste |
| Ética | ¿Puede causar daño? | Un aviso equivocado no lleva a nadie a emitir una factura fiscalmente incorrecta |

La deseabilidad rara vez es un único supuesto. Además de «quieren la solución», suele haber otros: «se dan cuenta de que existe», «la prefieren a su método actual», «confían en ella».

**Redactar supuestos falsables.** Un supuesto mal escrito no se puede probar. Debe ser positivo, concreto y observable:

- Mal: «A los clientes les encantará la revisión automática».
- Mal: «La revisión no dará falsos avisos».
- Bien: «Al menos 6 de cada 10 usuarios nuevos que reciben un aviso corrigen el dato antes de enviar».

**Priorizar: importancia frente a evidencia.** David Bland, en *Testing Business Ideas* (2019), propone el **mapa de supuestos** con dos ejes:

- **Importancia:** cuánto fallaría la solución si el supuesto fuera falso.
- **Evidencia:** cuántos datos reales lo respaldan hoy. La confianza del equipo y la opinión de la dirección no cuentan como evidencia.

| Cuadrante | Qué hacer |
|---|---|
| Importante y con poca evidencia | **Probarlo primero:** es un acto de fe |
| Importante y con evidencia sólida | Documentarlo y vigilarlo |
| Poco importante y con poca evidencia | Aplazarlo o aprenderlo tras el lanzamiento |
| Poco importante y con evidencia sólida | Ignorarlo |

**Comparar entre soluciones.** Hacer este ejercicio con las tres soluciones a la vez permite ver cuáles comparten supuestos. Un supuesto común se prueba una sola vez y sirve para decidir entre varias opciones.

## Ejemplo trabajado

El trío mapea la revisión automática.

1. **Story map.** Crear factura, revisión del sistema, ver avisos, corregir y enviar.
2. **Supuestos por categoría.**
   - **Deseabilidad:** los usuarios leen los avisos en lugar de cerrarlos.
   - **Usabilidad:** entienden cómo corregir el IVA desde el aviso.
   - **Factibilidad:** las reglas fiscales se pueden mantener al día sin un experto a tiempo completo.
   - **Viabilidad:** bajan los tickets sobre facturas rectificativas.
   - **Ética:** un aviso no lleva a emitir algo fiscalmente incorrecto.
3. **Redacción.** El supuesto de deseabilidad queda así: «Al menos 6 de cada 10 usuarios que reciben un aviso lo abren y corrigen el dato antes de enviar».
4. **Mapa.** Ese supuesto es muy importante y no tiene evidencia: hasta ahora solo hay opiniones. El de factibilidad es importante, pero ya hay evidencia: el equipo mantiene reglas parecidas en otro módulo. El de viabilidad tiene datos parciales de soporte.
5. **Decisión.** Primero se prueba el supuesto de deseabilidad. Además, se comparte con la solución de «vista previa»: si los usuarios no miran los avisos, tampoco mirarán una vista previa.

En lugar de seis semanas de desarrollo, el trío tiene una pregunta concreta que puede responder en días.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Probar la idea completa | Semanas antes de aprender | Descomponerla en supuestos |
| Solo pensar en deseabilidad | Se escapan riesgos legales, de negocio o éticos | Revisar las cinco categorías |
| Supuestos vagos | No se pueden refutar | Concretos, positivos y observables |
| Confundir confianza con evidencia | Se salta el supuesto más peligroso | Valorar solo datos reales |
| Probar primero lo cómodo | Se aprende poco | Empezar por el acto de fe |
| Mapear una sola solución | Se pierde la comparación | Mapear las tres a la vez |

## Criterio profesional

Un buen trío no discute si una idea es buena; descubre qué tendría que ser verdad para que lo fuera. Saca a la luz los supuestos con un story map, revisa las cinco categorías y los redacta para poder refutarlos. Prioriza por importancia y por la evidencia real que existe, no por la confianza del equipo. Y empieza siempre por el supuesto que, si es falso, hunde la solución.

## Checklist

- [ ] Hay un story map de la solución.
- [ ] Hay supuestos de las cinco categorías.
- [ ] La deseabilidad tiene varios supuestos, no uno.
- [ ] Cada supuesto es concreto y observable.
- [ ] La evidencia se basa en datos, no en opiniones.
- [ ] Los supuestos están en el mapa de importancia y evidencia.
- [ ] Se prueba primero el acto de fe.
- [ ] Se identifican los supuestos compartidos entre soluciones.

:::callout[Idea clave]{type="key"}
No pruebes ideas, prueba supuestos. Descubre en las cinco categorías qué tiene que ser verdad y empieza por el supuesto más importante y con menos evidencia.
:::
