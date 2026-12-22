---
title: Ajuste fino eficiente con LoRA y QLoRA
slug: ajuste-fino-eficiente-con-lora
objective: Calcular los parámetros entrenables y la memoria de un ajuste fino con LoRA o QLoRA y decidir cuándo compensa frente al ajuste completo.
minutes: 55
---

## Situación real

La aseguradora del concepto anterior ya decidió: RAG para las pólizas y ajuste fino solo para clasificar siniestros en sus 40 categorías propias, donde el prompting se queda en un 81 % de acierto. Tienes 6 000 ejemplos revisados, un modelo abierto de 8 000 millones de parámetros y una GPU de 24 GB. Un compañero calcula que el ajuste completo necesita más de 128 GB y propone alquilar un clúster. Antes de gastar, te toca comprobar si hay una forma más eficiente.

## El concepto

**Por qué el ajuste completo es tan caro.** Con entrenamiento en precisión mixta y el optimizador AdamW, cada parámetro necesita unos **16 bytes**: 2 para el peso en bf16, 2 para su gradiente, 8 para los dos momentos de Adam en fp32 y 4 para una copia maestra en fp32. Un modelo de 8 000 millones son unos **128 GB** antes de contar las activaciones.

**LoRA: aprender solo una corrección pequeña.** LoRA (*Low-Rank Adaptation*) congela los pesos originales y aprende, para cada matriz elegida, una corrección `ΔW = B · A` de **rango** `r` pequeño. Una matriz de `d_entrada × d_salida` necesita entonces solo `r × (d_entrada + d_salida)` parámetros nuevos:

| Matriz | Ajuste completo | LoRA con r = 16 |
|---|---|---|
| 4096 × 4096 | 16 777 216 | 16 × 8 192 = **131 072** |

El resultado es un **adaptador** de unos pocos megabytes que se carga sobre el modelo base. Se pueden servir muchos adaptadores, uno por cliente o por tarea, sobre una sola copia del modelo, o fusionar el adaptador con los pesos para la inferencia.

**Las decisiones de LoRA:**

- **Rango** `r`: entre 8 y 64 es lo habitual. Más rango da más capacidad y más memoria.
- **Módulos objetivo:** las proyecciones de atención (`q`, `k`, `v`, `o`) y, para tareas más complejas, también las de la red densa (`gate`, `up`, `down`).
- **Escala** `α`: controla cuánto pesa la corrección. Un valor de partida habitual es `α = 2r`.
- **Tasa de aprendizaje:** suele ser más alta que en el ajuste completo, del orden de 10⁻⁴.

**QLoRA: el modelo base en 4 bits.** QLoRA carga los pesos congelados **cuantizados a 4 bits** y entrena los adaptadores en bf16. El modelo de 8 000 millones pasa de 16 GB a unos **4 GB**, y el ajuste cabe en una sola GPU con una pérdida de calidad normalmente pequeña.

**Qué no hace.** Un ajuste fino, eficiente o no, cambia el **comportamiento**: formato, estilo, criterio de clasificación. No es la forma de enseñar datos que cambian.

## Ejemplo trabajado

**Paso 1. Ajuste completo.** 8 000 millones × 16 bytes = **128 GB**, sin contar activaciones. No cabe en la GPU de 24 GB.

**Paso 2. QLoRA en la atención con r = 16.** El modelo tiene 32 capas con estas proyecciones de atención: `q` y `o` de 4096 × 4096, y `k` y `v` de 4096 × 1024. Por capa:

`16 × (8192 + 5120 + 5120 + 8192) = 425 984` parámetros

En las 32 capas suman **13 631 488**, el **0,17 %** del modelo. El adaptador ocupa unos **27 MB** en bf16.

**Paso 3. Memoria.** Base en 4 bits: 4 GB. Adaptadores con gradientes y estado del optimizador: 13,6 millones × 16 bytes ≈ 0,22 GB. Total ≈ **4,2 GB** más las activaciones, que dependen del tamaño de lote y de la longitud. Cabe con margen en 24 GB.

**Paso 4. Si la calidad no basta,** se añaden las proyecciones de la red densa. Con el modelo en 16 bits, el adaptador sube a 41,9 millones de parámetros (0,52 %) y la memoria a unos 16,7 GB más activaciones.

**Paso 5. Evaluar.** Con el conjunto de evaluación apartado, el adaptador de atención alcanza un 93 % frente al 81 % del prompting, y no empeora en un conjunto de control de tareas generales. Se versiona junto con la versión exacta del modelo base.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Ajustar sin comparar con un buen prompt | No sabes si el ajuste aporta algo | Línea base con el modelo bien instruido |
| Plantilla de chat distinta al entrenar y al servir | Respuestas raras o formato roto en producción | Usar la misma plantilla del modelo en ambos lados |
| Varias épocas con pocos datos | Excelente en entrenamiento, peor en evaluación | Menos épocas, parada temprana y más variedad de ejemplos |
| Rango enorme «por si acaso» | Más memoria sin mejora medible | Empezar con r = 8 o 16 y subir solo si la evaluación lo pide |
| Evaluar solo la tarea objetivo | Regresiones en otras capacidades | Conjunto de control de tareas generales |
| Cargar un adaptador sobre otra versión del modelo | Resultados degradados sin error visible | Versionar adaptador y modelo base juntos |

## Criterio profesional

- **Ajuste eficiente por defecto.** LoRA o QLoRA cubren la mayoría de casos de empresa con una fracción del coste del ajuste completo.
- **Los datos mandan más que el rango.** Unos miles de ejemplos revisados, representativos y sin solaparse con la evaluación valen más que cualquier hiperparámetro.
- **Revisa la licencia.** Los modelos de pesos abiertos tienen licencias distintas: comprueba que permiten el uso comercial y el ajuste.
- **Un adaptador es un artefacto de producción.** Se versiona, se evalúa y se despliega con la misma puerta que cualquier modelo.

## Checklist

- [ ] Comparé el ajuste con una línea base de prompting bien hecha.
- [ ] Calculé parámetros entrenables y memoria antes de reservar hardware.
- [ ] Elegí rango y módulos objetivo empezando por lo pequeño.
- [ ] Uso la misma plantilla de chat al entrenar y al servir.
- [ ] Evalúo la tarea objetivo y un conjunto de control general.
- [ ] Versiono el adaptador con la versión exacta del modelo base y reviso su licencia.

:::callout[Idea clave]{type="key"}
LoRA congela el modelo y entrena una corrección de rango bajo con menos del 1 % de los parámetros, y QLoRA además carga la base en 4 bits. Con eso, un ajuste que exigía un clúster cabe en una sola GPU, siempre que los datos sean buenos y la evaluación lo justifique.
:::
