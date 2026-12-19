---
title: Intervalos de confianza, hipótesis y p-valor
slug: intervalos-hipotesis-y-p-valor
objective: Interpretar intervalos de confianza, p-valores y potencia estadística para separar significancia estadística de relevancia práctica.
minutes: 50
---

## Estimar con incertidumbre: el intervalo de confianza

Toda métrica calculada sobre una muestra fluctúa por error de muestreo. Para una media muestral, ese margen depende del **error estándar** (`SE = s / √n`). Un intervalo de confianza (IC) al 95 % para muestras grandes se aproxima como `media ± 1,96 × SE`: si cuadruplicas el tamaño muestral `n`, la anchura del intervalo se reduce exactamente a la mitad.

La interpretación frecuentista correcta exige precisión: un IC del 95 % significa que **el procedimiento de muestreo** genera intervalos que contienen el parámetro real en el 95 % de las repeticiones, no que exista «un 95 % de probabilidad de que el parámetro caiga dentro de este intervalo ya calculado» (esa afirmación corresponde a un intervalo creíble bayesiano).

## Pruebas de hipótesis: qué SÍ y qué NO es el p-valor

Una prueba de hipótesis contrasta la **hipótesis nula** (`H0`, no hay efecto) frente a la **alternativa** (`H1`). El **p-valor** es exactamente `P(observar datos tan extremos o más | H0 es cierta)`. Confundir su significado origina falsas conclusiones en informes ejecutivos:

| Afirmación sobre `p = 0,03` | ¿Es válida? | Motivo técnico |
|---|---|---|
| Si `H0` fuera cierta, solo el 3 % de las muestras mostrarían una diferencia tan grande o mayor | **✓ Sí** | Es la definición exacta de probabilidad condicional bajo `H0` |
| Hay un 3 % de probabilidad de que `H0` sea cierta | **✗ No** | Invierte la condicional; `P(H0 \| datos)` exige Bayes y tasa base |
| El resultado tiene un 97 % de probabilidad de replicarse | **✗ No** | El p-valor no mide replicabilidad ni magnitud del efecto |
| El cambio aporta un gran impacto comercial | **✗ No** | Un efecto diminuto alcanza `p < 0,001` con suficiente tráfico |

## Errores Tipo I, Tipo II y potencia estadística

Toda decisión binaria a partir de muestras asume dos riesgos asimétricos:

| Realidad \ Decisión | Rechazar `H0` (declarar efecto) | No rechazar `H0` |
|---|---|---|
| **`H0` es cierta** (sin efecto real) | **Error Tipo I (`α`)** — falso positivo | Acierto (`1 − α`) |
| **`H1` es cierta** (efecto real) | **Potencia (`1 − β`)** — acierto | **Error Tipo II (`β`)** — falso negativo |

El umbral típico fija `α = 0,05` y busca una **potencia estadística** `1 − β ≥ 0,80` para el efecto mínimo detectable (*MDE*). La potencia crece cuando aumenta `n`, crece el efecto real o disminuye la varianza de la métrica.

Cuidado con las **comparaciones múltiples**: lanzar 20 contrastes independientes a `α = 0,05` sobre métricas sin efecto real da una probabilidad `1 − 0,95^20 ≈ 64,2 %` de obtener al menos un falso positivo. Pre-registra una métrica primaria o corrige el umbral (Bonferroni o Benjamini-Hochberg para controlar la tasa de falsos descubrimientos, FDR).

## Significancia estadística frente a significancia práctica

Con `n = 2 000 000` de sesiones, una subida de conversión de `+0,03 %` puede arrojar `p = 0,001` (estadísticamente significativa) pero ingresar menos de lo que cuesta mantener el cambio (irrelevante en la práctica). A la inversa, un experimento pequeño (`n = 80`) con `+12 %` y `p = 0,18` carece de potencia: **ausencia de evidencia no equivale a evidencia de ausencia**.

:::callout[Reporta el intervalo, no solo el p-valor]{type="key"}
Siguiendo la declaración de la *American Statistical Association* (ASA) sobre p-valores, nunca decidas solo con `p < 0,05`. Presenta siempre el tamaño del efecto junto a su intervalo de confianza al 95 %: en una sola lectura revela si el efecto difiere de cero y si su rango plausible compensa el coste de negocio.
:::
