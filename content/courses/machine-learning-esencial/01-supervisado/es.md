---
title: Cómo aprende un modelo
slug: como-aprende-un-modelo
objective: Clasificar un problema de negocio como regresión, clasificación o agrupamiento e identificar sus variables y su etiqueta.
minutes: 40
---

## Programar reglas frente a aprender de ejemplos

En la programación clásica escribes las reglas: «si el importe supera 5 000 y el país es distinto, marca la operación». En **machine learning** das **ejemplos** con su resultado y un algoritmo encuentra las reglas por ti. Funciona cuando las reglas son demasiadas o cambian demasiado para escribirlas a mano: detectar fraude, estimar el precio de una vivienda, recomendar productos.

## Vocabulario mínimo

- **Variables (*features*):** los datos de entrada de cada ejemplo (importe, hora, país, antigüedad del cliente).
- **Etiqueta (*label*):** lo que queremos predecir (¿fue fraude?, ¿cuánto costó?).
- **Modelo:** la función aprendida que convierte variables en una predicción.
- **Entrenamiento:** el proceso de ajustar el modelo para equivocarse lo menos posible en los ejemplos.

## Los tres grandes tipos

| Tipo | Etiqueta | Ejemplo | Algoritmos típicos |
|---|---|---|---|
| **Regresión** | Un número | Precio de una vivienda, demanda de mañana | Regresión lineal, árboles potenciados (*gradient boosting*) |
| **Clasificación** | Una categoría | Fraude sí/no, tipo de incidencia | Regresión logística, *random forest*, *gradient boosting* |
| **No supervisado** | No hay | Agrupar clientes por comportamiento | *k-means*, reducción de dimensionalidad |

Regresión y clasificación son **aprendizaje supervisado**: necesitan ejemplos etiquetados. Para datos en tabla, los modelos de árboles potenciados (XGBoost, LightGBM, scikit-learn) siguen siendo una referencia muy difícil de batir.

## Generalizar es el objetivo

Un modelo no sirve por acertar en los datos con los que se entrenó, sino en datos **nuevos**. Por eso los datos se dividen:

- **Entrenamiento:** para ajustar el modelo.
- **Validación:** para comparar modelos y ajustar hiperparámetros.
- **Prueba (*test*):** se usa **una sola vez** al final, para estimar el rendimiento real.

Si el modelo acierta casi todo en entrenamiento y falla en validación, está **sobreajustado** (*overfitting*): memorizó en vez de aprender.

:::callout[Empieza por una línea base]{type="tip"}
Antes de entrenar nada, mide una solución trivial: predecir siempre la clase más frecuente o la media. Si tu modelo no la supera con claridad, no aporta valor.
:::
