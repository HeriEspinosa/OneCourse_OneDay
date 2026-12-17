---
title: Evaluación y monitorización
slug: evaluacion-y-monitorizacion
objective: Diseñar la evaluación antes de publicar y la monitorización después, detectando la deriva de datos y de concepto.
minutes: 45
---

## Un modelo no termina al desplegarse

En el software tradicional, si el código no cambia, el comportamiento tampoco. En IA, el mundo cambia por debajo del modelo: los clientes, los productos, los fraudes y el lenguaje evolucionan. Por eso un sistema de IA necesita **evaluación antes** de cada cambio y **monitorización después** de cada despliegue.

## Evaluación offline

- **Conjunto de evaluación fijo** (*golden set*): casos reales representativos con la respuesta esperada, incluidos los casos difíciles, los raros y los ataques conocidos. Se versiona como el código.
- **Métricas de la tarea:** precisión y recall para un clasificador; para un LLM, exactitud de hechos, fidelidad a las fuentes, formato correcto, rechazos indebidos.
- **LLM como juez:** otro modelo puntúa las respuestas con una rúbrica. Escala bien, pero tiene sesgos (prefiere respuestas largas, la primera opción o su propio estilo): calibra sus notas contra una muestra revisada por personas.
- **Puerta de calidad:** ningún cambio de modelo, prompt o datos llega a producción si empeora el conjunto de evaluación.

## Monitorización online

| Qué vigilar | Ejemplos |
|---|---|
| Operación | Latencia, errores, tokens y coste por petición |
| Calidad | Tasa de éxito de la tarea, valoraciones de usuarios, escalados a una persona |
| Entradas | Distribución de las variables o de los temas de las preguntas |
| Seguridad | Intentos de inyección, fugas de datos personales, rechazos |

## Deriva: cuando el mundo cambia

- **Deriva de datos:** cambian las entradas. Ejemplo: llega una campaña con clientes de un país nuevo y la distribución de edades e importes ya no se parece a la del entrenamiento.
- **Deriva de concepto:** cambia la relación entre entradas y resultado. Ejemplo: los estafadores adoptan una técnica nueva; las mismas variables ya no significan lo mismo.

La deriva de datos se detecta comparando distribuciones; la de concepto, midiendo el rendimiento real cuando llegan las etiquetas, que a menudo tardan semanas. Ambas pueden disparar un **reentrenamiento** o una revisión del sistema.

:::callout[Las pruebas A/B miden el impacto real]{type="tip"}
Una mejora en el conjunto de evaluación es una hipótesis. Exponer el cambio a una fracción del tráfico y medir la métrica de negocio confirma si mejora de verdad.
:::
