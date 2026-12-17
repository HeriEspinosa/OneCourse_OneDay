---
title: Métricas de clasificación
slug: metricas-de-clasificacion
objective: Calcular exactitud, precisión, recall y F1 a partir de la matriz de confusión y elegir la métrica según el coste de cada error.
minutes: 50
---

## La matriz de confusión

Un clasificador binario (¿es fraude?) puede acertar o fallar de dos maneras cada vez. Contarlas da la **matriz de confusión**:

| | Predice positivo | Predice negativo |
|---|---|---|
| **Es positivo** | Verdadero positivo (**VP**) | Falso negativo (**FN**) |
| **Es negativo** | Falso positivo (**FP**) | Verdadero negativo (**VN**) |

## Las cuatro métricas

```text
exactitud = (VP + VN) / total
precisión = VP / (VP + FP)     → de lo que marqué como positivo, ¿cuánto lo era?
recall    = VP / (VP + FN)     → de todos los positivos reales, ¿cuántos encontré?
F1        = 2 · precisión · recall / (precisión + recall)
```

Si un denominador es 0 (por ejemplo, el modelo nunca predice positivo), la métrica se define como 0.

## Por qué la exactitud engaña

Si el 1 % de las operaciones son fraude, un modelo que dice **siempre** «no es fraude» tiene un 99 % de exactitud y no detecta ni un solo fraude: su recall es 0. Con clases **desbalanceadas**, mira precisión, recall y F1, o el área bajo la curva precisión-recall.

## Elegir según el coste del error

- **Cribado médico:** un falso negativo (no detectar la enfermedad) es gravísimo → prioriza el **recall**.
- **Filtro de spam:** un falso positivo (mandar a spam el correo de un cliente) molesta mucho → prioriza la **precisión**.
- **F1** equilibra ambas cuando los dos errores importan parecido.

## El umbral también se decide

La mayoría de los modelos devuelven una **probabilidad** (0,73 de ser fraude) y tú eliges el **umbral** a partir del cual dices «positivo». Bajar el umbral sube el recall y baja la precisión; subirlo hace lo contrario. El umbral es una decisión de negocio, no un detalle técnico: se elige con el coste real de cada tipo de error.

:::callout[Siempre en el conjunto de validación]{type="warning"}
Unas métricas calculadas sobre los datos de entrenamiento son optimistas por definición. Calcúlalas sobre datos que el modelo no vio.
:::
