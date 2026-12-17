---
title: Redes neuronales por dentro
slug: redes-neuronales-por-dentro
objective: Calcular la salida de una capa densa con pesos, sesgos y activación ReLU, y explicar cómo el descenso del gradiente ajusta esos pesos.
minutes: 50
---

## Una neurona es una suma ponderada

Una neurona artificial recibe números, multiplica cada uno por un **peso**, suma un **sesgo** (*bias*) y aplica una **función de activación**:

```text
z = w₁·x₁ + w₂·x₂ + w₃·x₃ + b
salida = activación(z)
```

Con entradas `[1, 2, 0]`, pesos `[0.5, -1, 2]` y sesgo `1`: z = 0,5 − 2 + 0 + 1 = **−0,5**.

## La activación aporta la no linealidad

| Activación | Fórmula | Uso |
|---|---|---|
| **ReLU** | `max(0, z)` | Capas ocultas: simple y eficaz. En el ejemplo, ReLU(−0,5) = **0** |
| **Sigmoide** | `1 / (1 + e^−z)` | Salida de una probabilidad (0 a 1) |
| **Softmax** | Exponenciales normalizadas | Salida con varias clases que suman 1 |
| **Lineal** | `z` | Salida de una regresión |

Sin activaciones no lineales, apilar capas equivale a una sola operación lineal: la red no podría aprender patrones complejos.

## Capas y profundidad

Una **capa densa** son varias neuronas que reciben las mismas entradas, cada una con sus propios pesos. Su salida es la entrada de la siguiente capa. *Deep learning* significa usar **muchas** capas: las primeras detectan patrones simples (bordes en una imagen, fragmentos de palabras) y las siguientes los combinan en conceptos más abstractos.

## Cómo aprende: pérdida y descenso del gradiente

1. La red predice con los pesos actuales.
2. Una **función de pérdida** mide el error (por ejemplo, error cuadrático o entropía cruzada).
3. La **retropropagación** calcula cuánto contribuyó cada peso al error (el **gradiente**).
4. Cada peso se mueve un poco en la dirección que reduce el error: `w ← w − tasa_de_aprendizaje · gradiente`.

Se repite con millones de ejemplos en lotes (*batches*) durante varias **épocas**. Una tasa de aprendizaje demasiado alta hace que el entrenamiento diverja; demasiado baja, que no avance.

:::callout[Ningún peso se escribe a mano]{type="tip"}
Los modelos modernos tienen de millones a cientos de miles de millones de pesos. Todos se ajustan con este mismo ciclo: predecir, medir el error y corregir.
:::
