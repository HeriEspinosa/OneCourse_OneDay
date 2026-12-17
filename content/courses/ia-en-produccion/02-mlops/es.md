---
title: MLOps y LLMOps
slug: mlops-y-llmops
objective: Planificar el ciclo de vida de un modelo con versionado, registro, puertas de evaluación, despliegue gradual y vuelta atrás.
minutes: 45
---

## DevOps más datos y modelos

En una aplicación normal se versiona el código. En un sistema de IA el comportamiento depende de **cuatro** cosas, y todas deben versionarse juntas:

| Artefacto | Por qué versionarlo |
|---|---|
| **Código** | Preprocesado, entrenamiento, servicio |
| **Datos** | El mismo código con otros datos da otro modelo |
| **Modelo** | Pesos entrenados o la versión exacta del modelo de un proveedor |
| **Prompts y configuración** | En un LLM, cambiar una frase cambia las respuestas |

Si no puedes decir «la versión en producción es el modelo 14, entrenado con los datos del 2026-11-30 con el commit a1b2c3 y el prompt v7», no puedes reproducir ni depurar un problema.

## El ciclo

1. **Seguimiento de experimentos:** cada entrenamiento registra parámetros, datos, métricas y artefactos (herramientas como MLflow).
2. **Registro de modelos:** el modelo candidato se guarda con su versión, sus métricas y su estado (en pruebas, en producción, retirado).
3. **Pipeline reproducible:** entrenamiento y evaluación automatizados, no un cuaderno ejecutado a mano.
4. **Puerta de evaluación en la CI:** el candidato debe superar al modelo actual en el conjunto de evaluación y no empeorar en seguridad ni en equidad.
5. **Despliegue gradual:**
   - **Sombra (*shadow*):** el modelo nuevo recibe tráfico real, pero sus respuestas no se muestran; solo se comparan.
   - **Canario:** un pequeño porcentaje de usuarios lo recibe y se vigilan las métricas.
   - **A/B:** se comparan ambas versiones con una métrica de negocio.
6. **Vuelta atrás inmediata** si algo empeora, igual que con cualquier despliegue.
7. **Reentrenamiento** programado o disparado por la deriva detectada en la monitorización.

## Particularidades de LLMOps

- Fija la **versión exacta** del modelo del proveedor; los alias «latest» pueden cambiar el comportamiento sin aviso.
- Versiona los **prompts** como código, con revisión y evaluación.
- Vigila el **coste** por tarea, no solo la calidad.
- Prepara un **modelo alternativo** por si el proveedor falla o retira una versión.

:::callout[Un cuaderno no es un sistema]{type="warning"}
Un modelo entrenado a mano en un cuaderno, sin datos versionados ni pipeline, no se puede reproducir, auditar ni reentrenar con seguridad. Es deuda técnica desde el primer día.
:::
