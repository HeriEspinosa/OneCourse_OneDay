---
title: MLOps y LLMOps
slug: mlops-y-llmops
objective: Planificar el ciclo de vida de un modelo con versionado, registro, puertas de evaluación, despliegue gradual y vuelta atrás.
minutes: 50
---

## Situación real

Trabajas en una empresa de logística. Su modelo de **tiempo estimado de entrega** se entrenó hace un año en el cuaderno de una científica de datos que ya no está en la empresa. Nadie sabe con qué datos ni con qué versión del código. Además, el asistente con LLM que responde «¿dónde está mi pedido?» empezó a inventar fechas el martes: alguien editó el prompt directamente en producción y el proveedor cambió el modelo al que apunta el alias que usáis. Dirección quiere actualizar el modelo de entregas antes de la campaña de Navidad sin repetir el desastre. Te toca diseñar el ciclo de vida.

## El concepto

En una aplicación normal se versiona el código. En un sistema de IA el comportamiento depende de **cuatro** artefactos, y todos deben versionarse juntos:

| Artefacto | Por qué versionarlo |
|---|---|
| **Código** | Preprocesado, entrenamiento y servicio |
| **Datos** | El mismo código con otros datos produce otro modelo |
| **Modelo** | Pesos entrenados o la versión exacta (*snapshot*) del modelo de un proveedor |
| **Prompts y configuración** | En un LLM, cambiar una frase cambia las respuestas |

El ciclo de **MLOps** convierte un cuaderno en un sistema:

1. **Seguimiento de experimentos.** Cada entrenamiento registra parámetros, datos, métricas y artefactos, con herramientas como MLflow.
2. **Pipeline reproducible.** Extraer datos versionados, validar su esquema y su calidad, entrenar, evaluar y registrar, todo automatizado.
3. **Registro de modelos.** Cada versión se guarda con sus métricas y su linaje. Un **alias** como `champion` indica cuál está en producción y permite volver atrás en segundos.
4. **Puerta de evaluación en la CI.** El candidato debe igualar o superar al campeón en el conjunto de evaluación, también por segmentos, y cumplir los límites de latencia, seguridad y equidad.
5. **Despliegue gradual.** En **sombra**, el modelo nuevo recibe tráfico real pero sus respuestas no se muestran. En **canario**, un pequeño porcentaje de usuarios lo recibe. En **A/B**, se comparan ambas versiones con una métrica de negocio.
6. **Vuelta atrás automática** con criterios definidos antes del despliegue.
7. **Reentrenamiento** programado o disparado por la deriva, siempre pasando por la misma puerta.

**LLMOps** añade lo propio de los modelos de lenguaje: fijar el *snapshot* exacto del proveedor, versionar los prompts como código en un registro de prompts, tratar el conjunto de evaluación como una batería de regresión, vigilar el calendario de retirada de modelos del proveedor y pasar las llamadas por una **pasarela** que centraliza claves, cuotas, rutas y modelos alternativos.

Un fallo típico es el **desajuste entre entrenamiento y servicio**: las variables se calculan de una forma al entrenar y de otra en producción. Un *feature store* o una única librería de transformación compartida lo evita.

## Ejemplo trabajado

**Paso 1. Candidato registrado.** El pipeline entrena la versión 15 del modelo de entregas con los datos del 30 de noviembre, el commit `9f3e2a1` y la versión 4 de las variables. Su error medio absoluto (MAE) es de 6,1 minutos, frente a los 6,8 del campeón, la versión 14.

**Paso 2. Puerta de evaluación.** Las reglas son: MAE global no peor que el campeón, ninguna región más de un 5 % peor y latencia p95 por debajo de 40 ms. La versión 15 mejora en global, pero en zonas rurales empeora un 9 %. **La puerta la bloquea.** Se reentrena con más datos rurales y la versión 16 pasa todas las reglas.

**Paso 3. Sombra durante 7 días.** La versión 16 calcula estimaciones sobre el tráfico real sin mostrarlas. Cuando llegan las entregas reales, su MAE es de 6,0 minutos frente a 6,7 del campeón.

**Paso 4. Canario con vuelta atrás automática.** Del 5 % al 25 % y al 100 % del tráfico. La regla, escrita antes de empezar, dice que si el MAE de las últimas 24 horas supera en más de un 10 % al del campeón (6,7 × 1,1 = 7,37 minutos) o los errores pasan del 1 %, el tráfico vuelve a la versión 14.

**Paso 5. Promoción.** El alias `champion` pasa a la versión 16. La 15 queda registrada como rechazada, con el motivo.

**En paralelo, el asistente:** fijas el *snapshot* del modelo, el prompt pasa a un repositorio con revisión, cada cambio se evalúa contra 250 casos y, cuando el proveedor anuncia que retirará ese *snapshot* en 90 días, planificas la migración con la misma puerta.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Modelo entrenado a mano en un cuaderno | Nadie puede reproducirlo | Pipeline automatizado con datos versionados |
| Usar el alias «latest» del proveedor | Cambios de comportamiento sin desplegar nada | Fijar el *snapshot* y actualizar tras evaluar |
| Editar prompts en producción | Regresiones sin autor ni historial | Prompts en un registro con revisión y evaluación |
| Puerta solo con la métrica global | Un segmento empeora sin que nadie lo vea | Evaluar por segmentos con límites explícitos |
| Decidir la vuelta atrás sobre la marcha | Debates mientras los usuarios sufren | Criterios automáticos definidos antes |
| Transformaciones distintas al entrenar y al servir | Buen rendimiento offline, malo en producción | Código de variables compartido o *feature store* |

## Criterio profesional

- **Lo que no se puede reproducir no se puede depurar.** Si no puedes decir qué código, datos, modelo y prompt hay en producción, todavía no tienes un sistema.
- **La puerta de evaluación es innegociable.** Un reentrenamiento o un cambio de prompt es un despliegue más y pasa por las mismas reglas.
- **El riesgo se expone poco a poco.** Sombra, canario y A/B amplían el tráfico solo cuando la fase anterior salió bien.
- **El proveedor también cambia.** Retiradas de modelos, cambios de precio y caídas forman parte del plan: un modelo alternativo evaluado de antemano es parte del diseño.

## Checklist

- [ ] Código, datos, modelo y prompts están versionados y enlazados en el registro.
- [ ] El entrenamiento se ejecuta en un pipeline reproducible, no a mano.
- [ ] La puerta de evaluación compara con el campeón por segmentos.
- [ ] El despliegue pasa por sombra o canario antes del 100 %.
- [ ] Los criterios de vuelta atrás están escritos antes de desplegar y se aplican solos.
- [ ] El *snapshot* del proveedor está fijado y tengo un modelo alternativo evaluado.

:::callout[Idea clave]{type="key"}
Un modelo en producción es código, datos, pesos y prompts versionados juntos: cada cambio pasa por la misma puerta de evaluación, se despliega de forma gradual y puede revertirse en segundos.
:::
