---
title: Experimentos de validación rápida antes de programar
slug: experimentos-de-validacion-rapida
objective: Seleccionar y diseñar experimentos rápidos con criterios de éxito previos para validar supuestos críticos antes de escribir código.
minutes: 50
---

## Máxima señal con el mínimo código

Un experimento de descubrimiento no busca construir software escalable, sino **reducir incertidumbre sobre un acto de fe en días** en lugar de descubrir el error tras meses de ingeniería. El criterio de selección es directo: elegir la prueba más barata capaz de medir **comportamiento real** (clics, tiempo invertido, archivos reales compartidos, compromiso comercial o uso efectivo) en vez de opiniones hipotéticas («¿usarías esto si existiera?»).

## Catálogo de pruebas rápidas y cuándo usar cada una

Cada técnica responde mejor a determinadas categorías de riesgo y nivel de madurez de la solución:

| Experimento | Cómo funciona | Qué valida mejor | Cuándo evitarlo |
|---|---|---|---|
| **Entrevista de hechos pasados** | Indagar episodios recientes y alternativas actuales del usuario | Existencia del dolor y contexto (deseabilidad temprana) | Para estimar disposición futura a pagar con preguntas hipotéticas |
| **Puerta falsa (*Fake Door*)** | Botón, enlace o *landing* que anuncia una función aún inexistente; al pulsar, informa con honestidad y ofrece lista de espera o entrevista | Intención real de uso sobre tráfico existente (**deseabilidad**) | En flujos críticos (pagos, alertas legales) o sin límite de tráfico |
| **Conserje (*Concierge*)** | El equipo entrega el resultado **manualmente y de forma transparente** a pocos clientes reales (hojas de cálculo, correo, llamadas) | **Deseabilidad**, valor real del resultado y reglas de negocio ocultas | Cuando la interfaz interactiva en tiempo real es el núcleo del valor |
| **Mago de Oz (*Wizard of Oz*)** | Interfaz aparentemente funcional respaldada por trabajo humano detrás del telón | **Deseabilidad y usabilidad** del flujo interactivo antes de automatizar o entrenar IA | Cuando no puedes cumplir tiempos de respuesta creíbles o violas acuerdos de privacidad |
| **Prototipo interactivo** | Flujos clicables de baja o media fidelidad evaluados con tareas realistas | **Usabilidad** y comprensión de conceptos | Como sustituto de pruebas de demanda o disposición a pagar |
| **Spike técnico (*PoC*)** | Código desechable acotado (1–2 días) para medir APIs, precisión o latencia | **Factibilidad** y costes unitarios (**viabilidad**) | Si el problema o la deseabilidad aún no tienen ninguna evidencia |

## Protocolo mínimo para evitar el autoengaño

Diseñar un experimento sin reglas previas invita a racionalizar cualquier resultado flojo. Antes de ejecutar la prueba, el trío debe dejar escritos cinco elementos:

1. **Supuesto falsable** exacto tomado de la matriz de riesgo frente a evidencia.
2. **Métrica conductual** observable (por ejemplo, porcentaje de cuentas que completan el flujo o suben datos reales).
3. **Umbral previo de decisión:** qué valor confirma el supuesto y qué valor obliga a pivotar o descartar (por ejemplo, «≥ 4 de 6 clientes corrigen al menos una incidencia real en el piloto Conserje»).
4. **Ventana y muestra acotadas:** duración fija y número mínimo de observaciones para cerrar la prueba sin eternizarla.
5. **Salvaguarda de confianza y ética:** consentimiento explícito cuando se procesan datos reales y plan de comunicación transparente.

- ✗ **Mover la portería:** fijar el listón después de ver resultados bajos («solo clicó el 2 %, pero eran usuarios clave»).
- ✗ **Construir sobre encuestas de intención:** convertir un «4,3/5 en interés» en ocho semanas de desarrollo sin observar comportamiento real.
- ✓ **Validación escalonada:** arrancar en 48 horas con puerta falsa o conserje; escalar a prototipo interactivo y *spike* técnico únicamente si el supuesto de mayor riesgo supera el umbral acordado.

:::callout[Ética en puertas falsas y Mago de Oz]{type="warning"}
Una puerta falsa mal ejecutada erosiona la confianza y dispara tickets de soporte. Limítala a una fracción pequeña del tráfico, nunca interrumpas una tarea obligatoria ni cobres por algo inexistente, explica con transparencia que la función está en evaluación y apágala en cuanto alcances tu muestra objetivo.
:::
