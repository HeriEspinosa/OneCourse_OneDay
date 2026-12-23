---
title: Intervalos de confianza, hipótesis y p-valor
slug: intervalos-hipotesis-y-p-valor
objective: Interpretar intervalos de confianza, p-valores y potencia estadística para separar significancia estadística de relevancia práctica.
minutes: 50
---

## Situación real

El equipo de producto de una tienda online prueba un nuevo proceso de pago y compara 20 métricas entre la versión antigua y la nueva. Una de ellas, «pedidos con más de tres artículos», sale con `p = 0,03`. La presentación al comité dice: «Hay un 97 % de probabilidad de que el nuevo proceso aumente los pedidos grandes». El comité aprueba el cambio y reorganiza la campaña de Navidad alrededor de esa idea. Dos meses después, el efecto ha desaparecido. Nadie mintió: con 20 métricas sin efecto real, encontrar al menos un `p < 0,05` por azar era más probable que no encontrarlo.

## El concepto

**El intervalo de confianza.** Toda métrica calculada sobre una muestra fluctúa por azar. Para una media, ese margen depende del **error estándar** (`SE = s / √n`). Un intervalo de confianza (IC) del 95 % para muestras grandes se aproxima como `media ± 1,96 × SE`. Si cuadruplicas `n`, la anchura del intervalo se reduce a la mitad.

La interpretación correcta es sutil: un IC del 95 % significa que **el procedimiento** genera intervalos que contienen el valor real en el 95 % de las repeticiones. No significa que haya un 95 % de probabilidad de que el valor real esté dentro de este intervalo concreto (eso corresponde a un intervalo creíble bayesiano).

**Qué es y qué no es el p-valor.** Una prueba de hipótesis contrasta la **hipótesis nula** (`H0`, no hay efecto) con la **alternativa** (`H1`). El **p-valor** es la probabilidad de observar datos tan extremos o más **si `H0` fuera cierta**.

| Afirmación sobre `p = 0,03` | ¿Válida? | Motivo |
|---|---|---|
| Si `H0` fuera cierta, solo el 3 % de las muestras mostraría una diferencia igual o mayor | **Sí** | Es la definición |
| Hay un 3 % de probabilidad de que `H0` sea cierta | **No** | Invierte la condicional |
| Hay un 97 % de probabilidad de que el resultado se repita | **No** | El p-valor no mide replicabilidad |
| El cambio tiene un gran impacto | **No** | Un efecto diminuto logra `p < 0,001` con suficiente tráfico |

**Errores y potencia:**

| Realidad \ Decisión | Declarar efecto | No declarar efecto |
|---|---|---|
| **No hay efecto real** | **Error tipo I (`α`)**, falso positivo | Acierto |
| **Hay efecto real** | **Potencia (`1 − β`)**, acierto | **Error tipo II (`β`)**, falso negativo |

Lo habitual es fijar `α = 0,05` y buscar una potencia de al menos 0,80 para el **efecto mínimo detectable**. La potencia crece con `n`, con el tamaño del efecto y cuando baja la varianza de la métrica.

**Comparaciones múltiples.** Con 20 contrastes independientes a `α = 0,05` sin efecto real, la probabilidad de al menos un falso positivo es `1 − 0,95^20 ≈ 64 %`. Se evita fijando de antemano una **métrica principal** o corrigiendo el umbral (Bonferroni, o Benjamini-Hochberg para controlar la tasa de falsos descubrimientos).

## Ejemplo trabajado

**Intervalo.** Una muestra de 400 pedidos tiene un importe medio de 52 € y una desviación de 20 €. `SE = 20 / √400 = 1`, así que el IC del 95 % es `52 ± 1,96`, es decir, de 50,04 € a 53,96 €.

**Significancia estadística frente a práctica.** El equipo repite la prueba del proceso de pago con una sola métrica principal fijada de antemano: la conversión. Con 2 millones de sesiones, la mejora es de `+0,03` puntos con `p = 0,001`: estadísticamente significativa, pero aporta menos ingresos de lo que cuesta mantener el cambio. En otra prueba con solo 80 usuarios, una mejora de `+12 %` da `p = 0,18`: no es significativa, pero el intervalo va de −5 % a +29 %. La conclusión correcta no es «no funciona», sino «**faltan datos**»: ausencia de evidencia no es evidencia de ausencia.

El equipo cambia la forma de presentar resultados: el tamaño del efecto con su intervalo de confianza, la métrica principal decidida antes de empezar y el umbral de impacto mínimo que justifica el cambio.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Leer `p = 0,03` como «97 % de que funcione» | Confianza injustificada | Explicar el p-valor como condicional bajo `H0` |
| Probar muchas métricas y quedarse con la significativa | Falsos positivos casi seguros | Métrica principal fijada antes o corrección múltiple |
| Decidir solo con `p < 0,05` | Se aprueban efectos irrelevantes | Tamaño del efecto e intervalo |
| Concluir «no hay efecto» con poca muestra | Se descartan mejoras reales | Calcular la potencia antes de empezar |
| Mirar los resultados cada día y parar al ver `p < 0,05` | Tasa de falsos positivos inflada | Tamaño de muestra fijado o métodos secuenciales |

## Criterio profesional

Siguiendo la declaración de la Asociación Estadística Estadounidense (ASA) sobre los p-valores, un profesional **nunca decide solo con `p < 0,05`**. Presenta el tamaño del efecto con su intervalo, porque en una sola lectura muestra si el efecto se distingue de cero y si su rango plausible compensa el coste. Fija antes de empezar la métrica principal, el efecto mínimo que importa al negocio y el tamaño de muestra necesario. Y traduce los resultados al lenguaje de quien decide: «la mejora está probablemente entre 0,2 y 1,1 puntos; incluso en el escenario bajo, compensa el coste». También documenta las pruebas que no salieron significativas, para que nadie las repita sin saberlo.

## Checklist

- [ ] Fijé la métrica principal y el efecto mínimo relevante antes de empezar.
- [ ] Calculé el tamaño de muestra necesario para una potencia del 80 %.
- [ ] Interpreté el p-valor como probabilidad de los datos si `H0` fuera cierta.
- [ ] Presenté el tamaño del efecto con su intervalo de confianza.
- [ ] Corregí el umbral si comparé varias métricas.
- [ ] Distinguí significancia estadística de relevancia práctica.

:::callout[Idea clave]{type="key"}
El p-valor no dice cuánto importa un efecto ni cuán probable es: decide con el tamaño del efecto, su intervalo de confianza y una métrica principal fijada de antemano.
:::
