---
title: Evaluación y monitorización
slug: evaluacion-y-monitorizacion
objective: Diseñar la evaluación antes de publicar y la monitorización después, detectando la deriva de datos y de concepto.
minutes: 55
---

## Situación real

Eres científica de datos en una entidad de pagos. El modelo de detección de fraude lleva 18 meses en producción. En la validación inicial detectaba el **86 %** de los fraudes; hoy nadie sabe cuánto detecta, porque las etiquetas (los contracargos) llegan entre 30 y 60 días después. El aviso llegó por otra vía: finanzas informa de que los contracargos subieron un **40 %** en el último trimestre. Al mismo tiempo, el equipo de producto quiere lanzar un asistente con LLM que resume las alertas para los analistas. Te piden un sistema que avise **antes** de que el problema llegue a la cuenta de resultados, y un criterio para aprobar el nuevo asistente.

## El concepto

En el software tradicional, si el código no cambia, el comportamiento tampoco. En IA, **el mundo cambia por debajo del modelo**: clientes, productos, fraudes y lenguaje evolucionan. Por eso un sistema de IA necesita dos disciplinas complementarias:

**1. Evaluación antes de cada cambio (offline)**

- **Conjunto de evaluación fijo** (*golden set*): casos reales representativos con la respuesta esperada, incluidos casos difíciles, raros y ataques conocidos. Se versiona como el código.
- **Métricas de la tarea**: precisión y recall para un clasificador; para un LLM, exactitud de hechos, fidelidad a las fuentes, formato válido y rechazos indebidos.
- **LLM como juez**: otro modelo puntúa con una rúbrica. Escala bien, pero tiene sesgos conocidos (prefiere respuestas largas, la primera opción o su propio estilo), así que se **calibra** contra una muestra revisada por personas antes de confiar en él.
- **Puerta de calidad**: ningún cambio de modelo, prompt o datos llega a producción si empeora el conjunto de evaluación.

**2. Monitorización después de desplegar (online)**

| Tipo de deriva | Qué cambia | Cómo se detecta |
|---|---|---|
| **Deriva de datos** | La distribución de las entradas | Comparando distribuciones de variables, sin esperar a las etiquetas |
| **Deriva de concepto** | La relación entre entradas y resultado | Midiendo el rendimiento real cuando llegan las etiquetas |

Una medida habitual de deriva de datos es el **índice de estabilidad de la población** (PSI): divide una variable en tramos y compara la proporción de casos de referencia (*e*) con la actual (*a*) en cada tramo:

```text
PSI = Σ (aᵢ − eᵢ) × ln(aᵢ / eᵢ)
```

Una regla práctica muy extendida: por debajo de 0,1, estable; entre 0,1 y 0,25, cambio moderado que hay que vigilar; por encima de 0,25, cambio importante que exige revisar el modelo.

## Ejemplo trabajado

**Paso 1. Monitorizar las entradas.** Calculas cada semana el PSI del importe de las operaciones en dos tramos (menos de 100 euros y 100 euros o más). Referencia de entrenamiento: 70 % y 30 %. Semana actual: 55 % y 45 %.

```text
PSI = (0,55 − 0,70) × ln(0,55 / 0,70) + (0,45 − 0,30) × ln(0,45 / 0,30)
    = (−0,15) × (−0,241) + (0,15) × (0,405)
    = 0,036 + 0,061 = 0,097
```

Casi en el umbral de 0,1: la proporción de operaciones grandes ha crecido. La alerta llega semanas antes que los contracargos.

**Paso 2. Medir el rendimiento con etiquetas parciales.** Las operaciones con contracargo confirmado en 30 días permiten estimar el recall de hace un mes: 0,71. La deriva de concepto queda confirmada: los defraudadores cambiaron de técnica.

**Paso 3. Reentrenar con puerta de calidad.** El modelo candidato se entrena con datos recientes y debe superar al actual en el conjunto de evaluación (validación temporal) antes de desplegarse.

**Paso 4. Evaluar el asistente con LLM.** Para los resúmenes de alertas preparas 200 casos con resúmenes de referencia escritos por analistas. Un LLM juez puntúa fidelidad y utilidad; antes, compruebas en 50 casos revisados por dos analistas que el juez coincide con ellos en el 88 % de las valoraciones. El asistente se aprueba si ningún resumen contiene datos que no estén en la alerta.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Esperar a las etiquetas para saber que algo va mal | El problema aparece en los resultados financieros | Monitorizar la deriva de datos, que no necesita etiquetas |
| Conjunto de evaluación sin casos difíciles | Métricas brillantes y fallos en producción | Incluir casos raros, límite y ataques conocidos |
| Confiar en un LLM juez sin calibrar | Las notas no coinciden con la opinión de expertos | Medir el acuerdo con revisión humana antes de usarlo |
| Una sola métrica global | Un segmento empeora sin que el promedio lo muestre | Métricas por segmento (país, canal, importe) |
| Alertas sin umbral ni responsable | Paneles que nadie mira | Umbrales acordados y una persona de guardia |
| Reentrenar automáticamente sin evaluar | Un modelo peor sustituye al bueno | Puerta de calidad antes de cada despliegue |

## Criterio profesional

- **La deriva no siempre exige reentrenar.** A veces la causa es un error en los datos de entrada (un cambio de formato, un campo vacío). Investiga antes de reentrenar.
- **Las pruebas A/B miden el impacto real.** Una mejora en el conjunto de evaluación es una hipótesis; exponer el cambio a una parte del tráfico y medir la métrica de negocio la confirma.
- **Etiquetas tardías, indicadores tempranos.** Cuando las etiquetas tardan semanas, combina deriva de datos, cambios en la distribución de puntuaciones y muestras revisadas por personas.
- **El conjunto de evaluación envejece.** Renueva una parte cada trimestre con casos recientes para que siga representando la realidad.

## Checklist

- [ ] Tengo un conjunto de evaluación versionado con casos difíciles y ataques conocidos.
- [ ] Ningún cambio se despliega sin superar la puerta de calidad.
- [ ] Si uso un LLM como juez, medí su acuerdo con revisores humanos.
- [ ] Monitorizo la deriva de datos con umbrales y responsables definidos.
- [ ] Mido el rendimiento real cuando llegan las etiquetas, también por segmentos.
- [ ] Investigo la causa de la deriva antes de decidir reentrenar.

:::callout[Idea clave]{type="key"}
Un modelo no termina al desplegarse: se evalúa contra un conjunto fijo antes de cada cambio y se vigila después, detectando la deriva de datos antes de que la deriva de concepto llegue a los resultados.
:::
