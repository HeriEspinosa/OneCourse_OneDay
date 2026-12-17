---
title: Cómo se entrena un LLM
slug: como-se-entrena-un-llm
objective: Ordenar las etapas de entrenamiento de un LLM y elegir entre prompting, RAG y ajuste fino según el problema.
minutes: 40
---

## Etapa 1: preentrenamiento

El modelo aprende a **predecir el siguiente token** sobre una cantidad enorme de texto y código. No se le enseñan hechos uno a uno: al intentar predecir bien, sus pesos terminan codificando gramática, conocimiento del mundo y patrones de razonamiento. Es la fase más cara (semanas en miles de aceleradores) y produce un **modelo base**: completa texto, pero no sigue instrucciones de forma fiable.

## Etapa 2: ajuste por instrucciones

Con ejemplos de alta calidad de pregunta y respuesta escritos o revisados por personas (*supervised fine-tuning*), el modelo aprende el formato de un asistente: seguir instrucciones, responder con la estructura pedida, usar herramientas.

## Etapa 3: alineación con preferencias

Se comparan respuestas y se indica cuál es mejor (más útil, más honesta, más segura). Con técnicas como **RLHF** (aprendizaje por refuerzo con retroalimentación humana), la optimización directa de preferencias o la retroalimentación guiada por principios escritos, el modelo aprende a preferir las respuestas buenas y a rechazar las peticiones dañinas. Cada laboratorio combina estas técnicas a su manera.

## Etapa 4: evaluación y pruebas adversarias

Antes de publicarse, el modelo se mide en conjuntos de evaluación (razonamiento, código, idiomas) y se somete a **red teaming**: personas y sistemas que intentan provocar comportamientos peligrosos para corregirlos.

## Inferencia: el modelo en uso

- **Cuantización:** representar los pesos con menos bits (8 o 4) para que el modelo ocupe menos memoria y responda más rápido, con una pérdida de calidad pequeña.
- **Destilación:** entrenar un modelo pequeño para imitar a uno grande.
- **Modelos de pesos abiertos frente a cerrados:** los primeros se pueden ejecutar en tu infraestructura; los segundos se usan por API.

## ¿Prompting, RAG o ajuste fino?

| Necesitas… | Usa |
|---|---|
| Cambiar el tono, el formato o dar ejemplos | **Prompting** (instrucciones y ejemplos en el prompt) |
| Responder con tus documentos actualizados y citarlos | **RAG** |
| Un comportamiento muy específico y repetido que el prompt no consigue, con cientos o miles de ejemplos | **Ajuste fino** |

Empieza siempre por lo más barato. El ajuste fino **no** es una buena forma de enseñar datos que cambian: queda obsoleto en cuanto cambian y no cita fuentes.

:::callout[El conocimiento tiene fecha]{type="warning"}
Todo lo que el modelo «sabe» procede de datos hasta una fecha de corte. Para lo posterior o lo privado necesitas darle el contexto: RAG o herramientas.
:::
