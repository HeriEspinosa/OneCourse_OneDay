---
title: Cómo aprende un modelo
slug: como-aprende-un-modelo
objective: Clasificar un problema de negocio como regresión, clasificación o agrupamiento e identificar sus variables y su etiqueta.
minutes: 50
---

## Situación real

Te incorporas como científica de datos a una plataforma de suscripción de vídeo. En tu primera reunión, producto trae una lista de ideas: «predecir quién se va a dar de baja», «estimar cuántos usuarios se conectarán el sábado», «agrupar clientes para campañas», «detectar cuentas compartidas» y «calcular el IVA de cada factura con IA». Todo el mundo habla de «poner un modelo». Tu primer trabajo es plantear bien cada problema: si necesita machine learning, de qué tipo, qué se predice y con qué datos.

## El concepto

**Reglas frente a ejemplos.** En la programación clásica escribes las reglas. En **machine learning** das **ejemplos con su resultado** y un algoritmo encuentra el patrón. Compensa cuando las reglas son demasiadas o cambian con frecuencia, hay datos históricos suficientes y se tolera algo de error. Si la regla es conocida y exacta, como aplicar un impuesto, no hace falta un modelo.

**Vocabulario mínimo:**

- **Variables** (*features*): los datos de entrada de cada ejemplo.
- **Etiqueta** (*label*): lo que se quiere predecir.
- **Modelo:** la función aprendida que convierte variables en una predicción.
- **Entrenamiento** e **inferencia:** ajustar el modelo con ejemplos y usarlo con casos nuevos.

**Los grandes tipos de problema:**

| Tipo | Etiqueta | Ejemplo | Algoritmos típicos |
|---|---|---|---|
| **Regresión** | Un número | Usuarios conectados el sábado | Regresión lineal, *gradient boosting* |
| **Clasificación** binaria o multiclase | Una categoría | Baja sí o no; tipo de incidencia | Regresión logística, *random forest*, *gradient boosting* |
| **Agrupamiento** | No hay | Segmentos de clientes | *k-means*, clustering jerárquico |
| **Detección de anomalías** | No hay o casi no hay | Cuentas con uso imposible | *Isolation forest*, reglas estadísticas |

Regresión y clasificación son **aprendizaje supervisado**: necesitan ejemplos etiquetados. Para datos en tabla, los modelos de árboles potenciados siguen siendo la referencia que hay que batir. Para texto libre, un LLM puede clasificar sin entrenamiento como primera aproximación.

**Plantear bien el problema** exige definir:

1. La **decisión de negocio** que usará la predicción.
2. La **unidad**: qué es una fila (un cliente al inicio de cada mes, una transacción).
3. La **etiqueta con horizonte**: «se da de baja en los próximos 30 días», no solo «se da de baja».
4. Las **variables disponibles en el momento de predecir**, nunca información del futuro.

**Generalizar es el objetivo.** Un modelo sirve si acierta con datos **nuevos**. Por eso los datos se dividen en **entrenamiento**, **validación** (para comparar modelos y ajustar) y **prueba**, que se usa una sola vez al final. Si acierta mucho en entrenamiento y poco en validación, está **sobreajustado**. Si falla en ambos, está **infraajustado**.

## Ejemplo trabajado

**Paso 1. Decisión.** Ofrecer un descuento de retención a los clientes con más riesgo de baja.

**Paso 2. Unidad y etiqueta.** Una fila por cliente activo el día 1 de cada mes. La etiqueta es si se da de baja en los 30 días siguientes, así que es **clasificación binaria**.

**Paso 3. Variables.** Antigüedad, horas de uso de las últimas cuatro semanas, cambio de uso respecto al mes anterior, incidencias abiertas, plan y método de pago. Se excluyen la fecha y el motivo de la baja, porque solo existen después del resultado.

**Paso 4. Datos y línea base.** 24 meses × 80 000 clientes dan 1,9 millones de filas, con un 8 % de bajas. Predecir siempre «no se da de baja» da un 92 % de exactitud y no detecta ninguna baja. Una regla sencilla («el uso cayó más de un 50 %») detecta el 35 % de las bajas.

**Paso 5. El resto de la lista.** Los usuarios del sábado son **regresión**. Los segmentos para campañas son **agrupamiento**. Las cuentas compartidas son **detección de anomalías**, porque casi no hay ejemplos etiquetados. El IVA es una **regla**: no necesita machine learning.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar machine learning para reglas conocidas | Un modelo que intenta aprender un cálculo exacto | Programar la regla |
| Etiqueta sin horizonte | Nadie sabe cuándo debe ocurrir lo predicho | Definir ventana temporal y unidad |
| Variables del futuro | Resultados excelentes que se hunden en producción | Usar solo lo disponible en el momento de predecir |
| Mirar solo la exactitud con clases desbalanceadas | El 92 % «gratis» de la línea base | Comparar con la línea base y usar métricas adecuadas |
| Ajustar mirando el conjunto de prueba | La prueba deja de ser independiente | Ajustar con validación; prueba una sola vez |
| Empezar por el modelo más complejo | Semanas de trabajo sin saber si aporta | Línea base, después modelos sencillos y luego complejos |

## Criterio profesional

- **El problema antes que el algoritmo.** Una etiqueta mal definida no la arregla ningún modelo.
- **Siempre una línea base.** Si el modelo no la supera con claridad, no aporta valor.
- **Piensa en la decisión.** Una predicción solo vale si alguien actúa con ella y el beneficio supera el coste de equivocarse.
- **Los datos mandan.** Calidad, cantidad y representatividad de los ejemplos pesan más que la elección del algoritmo.

## Checklist

- [ ] Sé si el problema necesita machine learning o basta una regla.
- [ ] Identifiqué el tipo: regresión, clasificación, agrupamiento o anomalías.
- [ ] Definí la unidad, la etiqueta y su horizonte temporal.
- [ ] Todas las variables existen en el momento de predecir.
- [ ] Separé entrenamiento, validación y prueba.
- [ ] Medí una línea base antes de entrenar modelos.

:::callout[Idea clave]{type="key"}
Un modelo aprende patrones de ejemplos etiquetados para generalizar a casos nuevos. Antes de elegir un algoritmo, define la decisión, la unidad, la etiqueta con su horizonte y las variables disponibles al predecir, y mide una línea base.
:::
