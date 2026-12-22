---
title: Redes neuronales por dentro
slug: redes-neuronales-por-dentro
objective: Calcular la salida de una capa densa con pesos, sesgos y activación, y explicar cómo el descenso del gradiente ajusta esos pesos.
minutes: 50
---

## Situación real

Te incorporas al equipo de visión de una fábrica que entrena una red para detectar piezas defectuosas. El primer entrenamiento acabó con la pérdida en `NaN` a los diez minutos. El segundo, con otra configuración, da un 99 % de acierto en entrenamiento y un 71 % en las fotos de la semana siguiente. Alguien propone «añadir más capas». Antes de tocar nada, necesitas entender qué calcula una red por dentro y cómo aprende, porque sin eso cualquier cambio es a ciegas.

## El concepto

**Una neurona es una suma ponderada.** Recibe números, multiplica cada uno por un **peso**, suma un **sesgo** (*bias*) y aplica una **función de activación**:

```text
z = w₁·x₁ + w₂·x₂ + … + b
salida = activación(z)
```

**La activación aporta la no linealidad.** Sin ella, apilar capas equivale a una sola operación lineal y la red no podría aprender patrones complejos.

| Activación | Fórmula | Uso habitual |
|---|---|---|
| **ReLU** y variantes como **GELU** | `max(0, z)` | Capas ocultas; GELU es la estándar en los transformers |
| **Sigmoide** | `1 / (1 + e^−z)` | Salida de una probabilidad entre 0 y 1 |
| **Softmax** | Exponenciales normalizadas | Salida con varias clases que suman 1 |
| **Lineal** | `z` | Salida de una regresión |

**Capas y profundidad.** Una **capa densa** son varias neuronas que reciben las mismas entradas, cada una con sus pesos. *Deep learning* significa apilar muchas capas: las primeras detectan patrones simples, como bordes, y las siguientes los combinan en conceptos más abstractos. Las redes profundas modernas añaden **conexiones residuales** y **normalización** para que la señal y el gradiente atraviesen decenas de capas sin degradarse.

**Cómo aprende.** El entrenamiento repite un ciclo:

1. La red predice con los pesos actuales (**paso hacia delante**).
2. Una **función de pérdida** mide el error: error cuadrático en regresión, entropía cruzada en clasificación.
3. La **retropropagación** calcula el **gradiente**: cuánto cambia la pérdida al mover cada peso.
4. El optimizador mueve cada peso en la dirección que reduce la pérdida: `w ← w − tasa_de_aprendizaje · gradiente`. En la práctica se usa **AdamW**, que adapta el paso de cada peso.

Se repite con **lotes** de ejemplos durante varias **épocas**. La **tasa de aprendizaje** es el hiperparámetro más delicado: demasiado alta, el entrenamiento diverge; demasiado baja, no avanza.

## Ejemplo trabajado

**Paso 1. Paso hacia delante.** Una neurona lineal tiene entradas `[1, 2]`, pesos `[0,5, −0,25]` y sesgo `0,1`:

`z = 0,5 × 1 + (−0,25) × 2 + 0,1 = 0,1`

**Paso 2. Pérdida.** El valor real es 1. Con error cuadrático, `L = (0,1 − 1)² = 0,81`.

**Paso 3. Gradiente.** `dL/dz = 2 × (z − y) = −1,8`. Por la regla de la cadena, el gradiente de cada peso es `−1,8` por su entrada: `−1,8` para w₁, `−3,6` para w₂ y `−1,8` para el sesgo.

**Paso 4. Actualización con tasa 0,1.** w₁ = 0,5 + 0,18 = **0,68**; w₂ = −0,25 + 0,36 = **0,11**; b = 0,1 + 0,18 = **0,28**. La nueva predicción es 0,68 + 0,22 + 0,28 = **1,18** y la pérdida baja de 0,81 a **0,0324**.

**Paso 5. Con tasa 1, en cambio,** los pesos saltan a 2,3, 3,35 y 1,9, la predicción a 10,9 y la pérdida sube a 98. Es la divergencia que, repetida, acaba en `NaN`: lo que le pasó al primer entrenamiento de la fábrica.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Tasa de aprendizaje demasiado alta | La pérdida sube o llega a `NaN` | Bajarla, usar calentamiento (*warmup*) y recorte del gradiente |
| Sobreajuste | La pérdida de entrenamiento baja y la de validación sube | Más datos, aumento de datos, *dropout*, *weight decay*, parada temprana |
| Entradas sin normalizar | Entrenamiento lento o inestable | Escalar las entradas a rangos comparables |
| Sigmoide en todas las capas ocultas | Gradientes casi nulos en las primeras capas | ReLU o GELU en las capas ocultas |
| Evaluar con datos de entrenamiento | Métricas excelentes que no se repiten en producción | Conjuntos de validación y prueba separados |
| «Más capas» como solución universal | Más coste sin mejora en validación | Diagnosticar primero con las curvas de pérdida |

## Criterio profesional

- **Mira siempre las dos curvas.** La pérdida de entrenamiento y la de validación juntas dicen si el problema es de aprendizaje o de generalización.
- **Empieza por una base sencilla.** En datos tabulares, un modelo de *gradient boosting* suele superar a una red neuronal con menos esfuerzo; las redes brillan con imágenes, audio y texto.
- **Reproducibilidad.** Fija semillas, versiona los datos y registra los hiperparámetros de cada entrenamiento.
- **Nadie escribe pesos a mano.** Los modelos actuales tienen de millones a cientos de miles de millones de pesos, y todos se ajustan con este mismo ciclo.

## Checklist

- [ ] Sé calcular a mano la salida de una neurona y de una capa densa.
- [ ] Uso activaciones no lineales en las capas ocultas.
- [ ] Vigilo a la vez la pérdida de entrenamiento y la de validación.
- [ ] Ajusto la tasa de aprendizaje antes que la arquitectura.
- [ ] Separo los datos de entrenamiento, validación y prueba.
- [ ] Registro semillas, datos e hiperparámetros de cada entrenamiento.

:::callout[Idea clave]{type="key"}
Una red neuronal es una cadena de sumas ponderadas con activaciones no lineales, y aprende repitiendo un ciclo: predecir, medir el error con la pérdida y mover cada peso en contra de su gradiente.
:::
