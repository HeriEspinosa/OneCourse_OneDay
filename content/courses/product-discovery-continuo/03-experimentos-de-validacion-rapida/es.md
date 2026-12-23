---
title: Experimentos de validación rápida antes de programar
slug: experimentos-de-validacion-rapida
objective: Seleccionar y diseñar experimentos rápidos con criterios de éxito previos para validar supuestos críticos antes de escribir código.
minutes: 50
---

## Situación real

El trío de Facturia ya sabe qué supuesto probar primero: «al menos 6 de cada 10 usuarios que reciben un aviso lo abren y corrigen el dato antes de enviar». El ingeniero propone construir una versión mínima de la revisión automática en tres semanas «para tener datos reales». El diseñador prefiere una encuesta: «¿te ayudaría que te avisáramos de errores antes de enviar?». Marta, la product manager, intuye que ninguna de las dos opciones es la adecuada. Quiere una prueba que dé evidencia sólida en días, no en semanas.

## El concepto

**Máxima señal con el mínimo código.** Un experimento de discovery no construye software escalable: reduce la incertidumbre sobre un acto de fe en días. El criterio es elegir la prueba más barata que mida **comportamiento real** (clics, datos reales introducidos, compromisos, uso) y no opiniones sobre el futuro («¿usarías esto?»). Lo que las personas dicen que harán predice mal lo que hacen.

**Catálogo de pruebas.**

| Experimento | Cómo funciona | Qué valida mejor | Cuándo evitarlo |
|---|---|---|---|
| Entrevista sobre hechos pasados | Indagar episodios recientes y alternativas actuales | Que el problema existe y su contexto | Para estimar si pagarán en el futuro |
| Puerta falsa | Un botón o página anuncia algo que aún no existe y explica con honestidad que está en evaluación | Intención real de uso con tráfico existente | En flujos críticos como pagos o avisos legales |
| Conserje | El equipo entrega el resultado a mano, de forma transparente, a pocos clientes | Valor del resultado y reglas ocultas | Si la interacción en tiempo real es el núcleo del valor |
| Mago de Oz | Una interfaz que parece automática, pero con personas detrás | Deseabilidad y usabilidad antes de automatizar | Si no se pueden cumplir tiempos creíbles o la privacidad |
| Prototipo interactivo | Flujos clicables probados con tareas realistas | Usabilidad y comprensión | Como sustituto de pruebas de demanda |
| Spike técnico | Código desechable de uno o dos días | Factibilidad y costes | Si aún no hay evidencia de deseabilidad |

**Protocolo contra el autoengaño.** Sin reglas previas, cualquier resultado se puede racionalizar. Antes de empezar, el trío deja por escrito cinco elementos:

1. **Supuesto falsable,** tomado del mapa de supuestos.
2. **Métrica de comportamiento** observable.
3. **Umbral de decisión:** qué valor confirma el supuesto y cuál obliga a descartar o cambiar. Entre ambos queda una zona inconclusa.
4. **Ventana y muestra:** duración fija y número mínimo de observaciones.
5. **Salvaguarda ética:** consentimiento cuando se usan datos reales y comunicación transparente.

**Escalar la evidencia.** Las pruebas se encadenan de menos a más coste: primero una prueba de 48 horas (puerta falsa, conserje o Mago de Oz) y, solo si supera el umbral, un prototipo o un spike más caro. Cada paso compra el derecho a invertir en el siguiente.

**Ética.** Una puerta falsa mal hecha erosiona la confianza. Hay que limitarla a una parte pequeña del tráfico, no interrumpir tareas obligatorias, no cobrar por algo que no existe, explicar con honestidad que la función está en evaluación y apagarla al alcanzar la muestra.

## Ejemplo trabajado

Marta descarta las dos propuestas: la encuesta mide opiniones y la versión mínima tarda semanas. El trío diseña un **Mago de Oz**.

1. **Supuesto.** Al menos 6 de cada 10 usuarios que reciben un aviso lo abren y corrigen el dato antes de enviar.
2. **Prueba.** Durante dos semanas, en las cuentas nuevas que lo aceptan, una persona de soporte revisa cada borrador de primera factura. Si encuentra un error, envía un aviso dentro de la aplicación con el mismo diseño que tendría la versión automática.
3. **Umbrales previos.** El supuesto se confirma con un 60 % o más y se descarta por debajo del 30 %. Entre ambos valores, el resultado es inconcluso y se rediseña la prueba. Hacen falta al menos 25 usuarios con aviso.
4. **Resultado.** De 40 cuentas, 31 reciben al menos un aviso y 21 corrigen el dato antes de enviar: un 68 %. Supera el umbral.
5. **Aprendizaje inesperado.** El 70 % de los errores son del mismo tipo: el IVA de servicios a clientes de otros países. Esto cambia el alcance: la primera versión solo necesita cubrir ese caso.
6. **Siguiente paso.** Un prototipo para comprobar que los usuarios entienden cómo corregir ese IVA y un spike de dos días sobre las reglas fiscales.

En dos semanas, el trío tiene evidencia de comportamiento real y un alcance cinco veces menor que el previsto.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Encuestas de intención | Miden opiniones, no comportamiento | Observar lo que hacen |
| Construir para «tener datos» | Semanas antes de aprender | La prueba más barata que mida comportamiento |
| Mover la portería | Se racionaliza un mal resultado | Umbrales escritos antes de empezar |
| Pruebas eternas | No se llega a decidir | Ventana y muestra fijadas |
| Spike antes de saber si lo quieren | Se resuelve el riesgo equivocado | Primero el acto de fe |
| Puertas falsas sin límites | Se pierde la confianza | Poco tráfico, transparencia y fin claro |

## Criterio profesional

Un buen trío elige la prueba por el supuesto que quiere refutar y por su coste, no por costumbre. Mide comportamiento, no opiniones. Escribe los umbrales antes de ver los datos y los respeta, incluso cuando el resultado no gusta. Escala la inversión solo cuando la evidencia lo justifica, cuida la confianza de los usuarios y está atento a lo que aprende sin haberlo buscado.

## Checklist

- [ ] El experimento prueba un supuesto concreto del mapa.
- [ ] Mide comportamiento real.
- [ ] Es la prueba más barata capaz de responder.
- [ ] Los umbrales de éxito y descarte están escritos antes.
- [ ] Hay una ventana y una muestra mínima.
- [ ] Hay consentimiento y transparencia.
- [ ] La inversión se escala solo si se supera el umbral.
- [ ] Se registran los aprendizajes inesperados.

:::callout[Idea clave]{type="key"}
Elige la prueba más barata que mida comportamiento real, escribe los umbrales antes de empezar y escala la inversión solo cuando la evidencia lo justifique.
:::
