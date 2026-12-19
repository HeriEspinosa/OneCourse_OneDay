---
title: Mapeo de supuestos críticos y las cinco categorías de riesgo
slug: mapeo-de-supuestos
objective: Descomponer una idea de producto en supuestos falsables por categoría de riesgo y priorizarlos según impacto y evidencia.
minutes: 45
---

## Por qué probar supuestos en lugar de ideas completas

Validar una funcionalidad completa obliga a diseñar flujos, resolver casos borde y escribir código durante semanas antes de saber si el valor existe. Cuando el trío descompone las soluciones candidatas del árbol de oportunidades en los **supuestos subyacentes** que deben cumplirse para que cada idea funcione, puede refutar o ajustar en días lo que de otro modo consumiría un trimestre entero.

Para evitar listas abstractas que omiten riesgos operativos, conviene empezar con un **story map ligero**: trazar paso a paso qué hacen el usuario y el sistema desde el disparador hasta el resultado final. Al examinar cada paso concreto —«el usuario sube su archivo», «el sistema clasifica partidas», «el equipo aprueba y exporta»— emergen los supuestos específicos de cada eslabón.

## Las cinco categorías de supuestos

Marty Cagan popularizó cuatro riesgos fundamentales de producto (valor, usabilidad, factibilidad y viabilidad). Teresa Torres extiende este marco para el descubrimiento continuo incorporando una quinta dimensión imprescindible en software moderno con automatización, datos personales e inteligencia artificial: los **supuestos éticos**.

| Categoría | Pregunta central | Ejemplo concreto |
|---|---|---|
| **Deseabilidad** | ¿El usuario quiere esto y le aporta más valor que su alternativa actual? | Los responsables financieros prefieren alertas preventivas antes que revisar hojas de cálculo al cierre |
| **Usabilidad** | ¿Puede entenderlo y completar la tarea sin ayuda externa ni errores graves? | El usuario interpreta los niveles de severidad sin consultar la documentación |
| **Factibilidad** | ¿Podemos construirlo y operarlo dentro de nuestra arquitectura, latencia y datos? | El ERP del cliente expone los recibos vía API en menos de 3 segundos en el percentil 95 |
| **Viabilidad** | ¿Sostiene márgenes, modelo comercial, soporte y cumplimiento legal? | El coste mensual de inferencia no supera el 8 % del ingreso medio por cuenta |
| **Ética** | ¿Evita sesgos, exposición indebida de datos, daño al usuario o incentivos perversos? | El modelo de priorización no penaliza indirectamente a solicitantes por código postal |

## Redactar supuestos falsables y priorizarlos

Un supuesto mal redactado vuelve imposible diseñar una prueba clara. Formúlalo siempre en **positivo, concreto y observable**, describiendo qué debe ser verdad para que la solución tenga éxito:

- ✗ **Vago e infalsable:** «A los clientes les encantará el asistente de conciliación».
- ✗ **Negación ambigua:** «La sincronización bancaria no fallará con bancos locales».
- ✓ **Falsable y medible:** «Al menos 6 de cada 10 administradores conectan su cuenta bancaria principal en los primeros cinco días y la sincronización completa los últimos 90 días de movimientos sin intervención manual».

Una vez listados los supuestos de las soluciones candidatas, el trío los ordena en la **matriz de riesgo frente a evidencia** (popularizada por David Bland y Teresa Torres): el eje vertical mide cuánto daño causa si el supuesto resulta falso; el eje horizontal mide cuánta **evidencia empírica real** existe hoy (no cuánta confianza u opinión interna tiene el equipo).

- **Alto riesgo + poca o nula evidencia (*leap of faith* / acto de fe):** se prueba **primero**, antes de escribir código de producción.
- **Alto riesgo + evidencia fuerte:** se documenta y monitorea, sin volver a invertir días en revalidarlo.
- **Bajo riesgo + poca evidencia:** se posterga o se aprende tras el lanzamiento.

:::callout[Cuidado con probar lo más cómodo]{type="warning"}
Por sesgo de confirmación, muchos equipos prueban primero la usabilidad de un botón o hacen encuestas complacientes mientras dejan intacto el supuesto más peligroso de deseabilidad, viabilidad o ética. La opinión unánime de dirección sin datos conductuales cuenta como evidencia débil, nunca como evidencia fuerte.
:::
