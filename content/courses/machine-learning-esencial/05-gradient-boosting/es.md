---
title: Árboles de decisión y gradient boosting
slug: arboles-y-gradient-boosting
objective: Configurar un modelo de gradient boosting para datos tabulares y controlar su sobreajuste con validación y parada temprana.
minutes: 55
---

## Situación real

Un marketplace de moda quiere predecir qué pedidos se devolverán para ajustar el stock y la logística inversa. Un compañero lleva dos semanas entrenando una red neuronal profunda sobre la tabla de pedidos (precio, talla, categoría, vendedor, historial del cliente) y ha llegado a un AUC de 0,71. Tu responsable te pide una segunda opinión antes de invertir más tiempo: ¿es el modelo adecuado para estos datos?

## El concepto

**Árbol de decisión.** Divide los datos con preguntas sobre las variables («¿precio > 80?», «¿categoría = calzado?») y elige en cada paso la división que más separa los resultados. Cada hoja da una predicción. Es fácil de interpretar, pero un árbol profundo memoriza los datos y **sobreajusta**.

**Combinar muchos árboles:**

- **Random forest** (*bagging*): entrena muchos árboles **en paralelo**, cada uno sobre una muestra con reemplazo y un subconjunto de variables, y promedia sus predicciones. Reduce la varianza de un solo árbol.
- **Gradient boosting:** añade árboles **en secuencia**. Cada árbol nuevo aprende los **errores** (el gradiente de la pérdida) del conjunto actual, y su aportación se multiplica por una **tasa de aprendizaje**. Muchos árboles pequeños corrigen poco a poco lo que los anteriores no capturaron.

Las implementaciones de referencia son XGBoost, LightGBM, CatBoost y el `HistGradientBoosting` de scikit-learn. Funcionan tan bien con **datos tabulares** porque mezclan variables numéricas y categóricas sin escalado, gestionan los nulos y capturan interacciones no lineales.

**Los hiperparámetros que importan:**

| Hiperparámetro | Efecto |
|---|---|
| Tasa de aprendizaje | Más baja: más árboles necesarios y normalmente mejor generalización |
| Número de árboles | Se fija con **parada temprana**: se detiene cuando la métrica de validación deja de mejorar durante N rondas |
| Profundidad u hojas por árbol | Árboles poco profundos (de 3 a 8 niveles) evitan el sobreajuste |
| Mínimo de ejemplos por hoja | Impide hojas basadas en muy pocos casos |
| Submuestreo de filas y columnas | Añade aleatoriedad y reduce el sobreajuste |

Dos límites importantes: los árboles **no extrapolan** fuera del rango de valores que vieron al entrenar, y la importancia de variables por ganancia **no indica causalidad**.

## Ejemplo trabajado

**Paso 1. Boosting a mano.** Tres pedidos con importes reales de 200, 300 y 400. La predicción inicial es la media, 300, y los residuos son `[−100, 0, 100]`. El primer árbol aprende esos residuos. Con una tasa de aprendizaje de 0,1, las predicciones pasan a `[290, 300, 310]` y los residuos a `[−90, 0, 90]`. Cada ronda corrige un 10 % del error que queda: tras dos rondas, `[281, 300, 319]`.

**Paso 2. Línea base en el marketplace.** Una regresión logística da un AUC de **0,74**. LightGBM con los valores por defecto y parada temprana, en una tarde, da **0,79**.

**Paso 3. Ajuste.** Con tasa 0,05, la parada temprana elige **640 árboles**. Con tasa 0,3 se para en 90, pero con peor resultado. Se prueban profundidades de 4 a 8 y un mínimo de 50 pedidos por hoja. El vendedor, con 5 000 valores distintos, se trata como categórica nativa en lugar de crear 5 000 columnas. Resultado en validación temporal: **0,81**.

**Paso 4. Comprobar los límites.** Los precios de la nueva colección superan cualquier precio del histórico. Como los árboles no extrapolan, se usa el precio relativo a su categoría en lugar del precio absoluto.

**Paso 5. Conclusión.** Para esta tabla, el gradient boosting supera a la red neuronal (0,81 frente a 0,71) con una fracción del esfuerzo. La red tendría sentido si el modelo usara también las fotos de las prendas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Miles de árboles sin parada temprana | La validación empeora mientras el entrenamiento mejora | Parada temprana sobre un conjunto de validación |
| Árboles muy profundos | Gran distancia entre entrenamiento y validación | Limitar profundidad u hojas y exigir un mínimo por hoja |
| One-hot de categorías con miles de valores | Tablas enormes y lentas | Categóricas nativas o codificación dentro de la validación |
| Interpretar la importancia por ganancia como causa | «El vendedor causa devoluciones» | Usar permutación o SHAP y no hablar de causas |
| Esperar extrapolación | Predicciones planas fuera del rango histórico | Variables relativas, tendencias o reentrenamiento |
| Empezar con una red neuronal en datos tabulares | Semanas de ajuste sin superar la línea base | Gradient boosting como primera referencia |

## Criterio profesional

- **El gradient boosting es la referencia para datos tabulares.** Empieza con valores por defecto y parada temprana antes de probar algo más complejo.
- **Ajusta pocos parámetros y con método.** Tasa de aprendizaje, profundidad, mínimo por hoja y submuestreo explican casi toda la mejora.
- **La validación manda.** Toda decisión de ajuste se toma con validación que respeta el tiempo, nunca con la prueba.
- **Conoce los límites.** Los árboles no extrapolan y sus importancias no son causas.

## Checklist

- [ ] Medí una línea base sencilla antes del gradient boosting.
- [ ] Uso parada temprana con un conjunto de validación.
- [ ] Limité la profundidad y el mínimo de ejemplos por hoja.
- [ ] Traté las categóricas con muchos valores sin explotar el número de columnas.
- [ ] Revisé si el modelo tendrá que predecir fuera del rango histórico.
- [ ] No interpreto la importancia de variables como causalidad.

:::callout[Idea clave]{type="key"}
El gradient boosting suma árboles pequeños que corrigen, poco a poco, los errores de los anteriores. Con parada temprana y unos pocos hiperparámetros bien ajustados es la referencia que hay que batir en datos tabulares, siempre que recuerdes que no extrapola.
:::
