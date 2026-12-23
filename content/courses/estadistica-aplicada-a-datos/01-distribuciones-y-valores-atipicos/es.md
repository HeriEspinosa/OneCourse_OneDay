---
title: Distribuciones, percentiles y valores atípicos
slug: distribuciones-y-valores-atipicos
objective: Diagnosticar la asimetría de un conjunto de datos y detectar valores atípicos mediante mediana, percentiles y la regla 1,5×IQR en Python.
minutes: 50
---

## Situación real

El equipo de plataforma de una aplicación de pagos celebra en la reunión semanal: «El tiempo medio de respuesta de la API ha bajado de 480 a 310 ms». Esa misma semana, atención al cliente recibe el doble de quejas por pagos lentos. Al revisar los datos, aparece la explicación: la media bajó porque desaparecieron unos pocos *timeouts* de 30 segundos, pero el **p95** subió de 900 ms a 2,1 s. Uno de cada veinte usuarios esperaba más del doble que antes. Un solo número, la media, contó una historia contraria a la que vivían los clientes.

## El concepto

**Por qué la media miente en datos reales.** La mayoría de las métricas operativas, como tiempos de respuesta, importes de compra, salarios o duración de sesiones, no siguen una campana simétrica: tienen **colas largas hacia la derecha** (asimetría positiva). Con 8 peticiones de entre 40 y 60 ms y un único *timeout* de 4500 ms, la **media** sube a 546 ms, un número que ningún usuario experimentó. La **mediana** (p50) se queda en 52 ms y refleja el caso típico, mientras el **p95** avisa de la cola lenta.

Si la distribución es asimétrica a la derecha, la media supera a la mediana; si lo es a la izquierda, ocurre lo contrario. Comparar media y mediana es la prueba más rápida para detectar una cola antes de modelar o comunicar un indicador.

**Medidas robustas frente a sensibles:**

| Dimensión | Métrica clásica (sensible) | Alternativa robusta | Cuándo usar la clásica |
|---|---|---|---|
| **Centro** | Media aritmética | Mediana (p50) o media recortada | Cuando importa el total acumulado (ingresos, coste) |
| **Dispersión** | Desviación estándar (`σ`) | Rango intercuartílico (`IQR`) o `MAD` | Datos casi simétricos sin extremos anómalos |
| **Cola** | Máximo o mínimo | Percentiles (`p75`, `p90`, `p95`, `p99`) | Solo para detectar violaciones de límites duros |

Por eso estándares como **Core Web Vitals** evalúan la experiencia real con el **p75** (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) en lugar de promedios: el promedio esconde degradaciones graves y el máximo persigue casos irrepetibles.

**Cuartiles y la regla de Tukey.** Para aislar valores atípicos sin suponer normalidad, se dividen los datos ordenados con los cuartiles `Q1` (p25), `Q2` (mediana) y `Q3` (p75). El **rango intercuartílico** (`IQR = Q3 − Q1`) mide la anchura del 50 % central. Según la regla de Tukey, un valor es **atípico moderado** si es estrictamente menor que `Q1 − 1,5 × IQR` o mayor que `Q3 + 1,5 × IQR`; con `3 × IQR` se marcan los atípicos extremos.

```python
import statistics

latencias = [42, 45, 48, 50, 52, 55, 58, 60, 4500]
q1, mediana, q3 = statistics.quantiles(latencias, n=4, method="inclusive")
iqr = q3 - q1
valla_inferior = q1 - 1.5 * iqr
valla_superior = q3 + 1.5 * iqr
atipicos = [x for x in latencias if x < valla_inferior or x > valla_superior]
```

Con `method="inclusive"`, `statistics.quantiles` interpola linealmente en la posición `p × (n − 1)`, el mismo convenio que usan por defecto NumPy, pandas y R.

## Ejemplo trabajado

Con las nueve latencias anteriores: `Q1 = 48`, mediana `= 52`, `Q3 = 58`, así que `IQR = 10`. Las vallas quedan en `48 − 15 = 33` y `58 + 15 = 73`. Solo 4500 queda fuera: es un atípico. La media con él es 546 ms; sin él, 51 ms. La mediana apenas cambia: 52 frente a 51 ms.

El equipo de plataforma aplica este análisis a sus datos reales y no borra los *timeouts*: los **clasifica**. Descubre que son peticiones de un único proveedor bancario que tarda en responder. Decide tres cosas: el panel mostrará p50, p95 y p99 en lugar de la media; los *timeouts* se tratarán como incidencias con su propio indicador; y la media se mantiene solo para planificar la capacidad de los servidores, donde importa el total.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Borrar todo lo que salga de `1,5 × IQR` | Se destruye la señal: fraude, clientes VIP o caídas | Clasificar antes de actuar |
| Aplicar `media ± 3σ` a datos muy asimétricos | El extremo infla la media y la desviación y se oculta a sí mismo | Vallas de `IQR` o puntuación Z con `MAD` |
| Comunicar solo la media de una métrica con cola | Decisiones contrarias a la experiencia real | Mediana y percentiles junto a la media |
| Fijar alertas sobre el máximo | Alarmas por casos irrepetibles | Alertas sobre p95 o p99 |
| Comparar percentiles calculados con métodos distintos | Diferencias que no existen | Usar el mismo método en todos los informes |

## Criterio profesional

Ante un valor atípico, un profesional se pregunta **de dónde viene** antes de decidir qué hacer con él. Si es un error de medición, lo corrige y lo documenta. Si es un segmento distinto, como clientes mayoristas mezclados con minoristas, lo analiza aparte. Si es una cola natural y legítima, usa mediana, percentiles o una transformación logarítmica. La media sigue siendo imprescindible cuando se necesitan **totales**: facturación mensual, consumo de cómputo o gasto eléctrico se calculan como `n × media`. Por eso la buena práctica es presentar la media para planificar y acompañarla de mediana, `IQR` y p95 para describir la experiencia real. Y siempre conviene **mirar la distribución** con un histograma o un diagrama de caja antes de resumirla en un número.

## Checklist

- [ ] Comparé media y mediana para detectar asimetría.
- [ ] Calculé cuartiles, `IQR` y vallas de Tukey con un método documentado.
- [ ] Clasifiqué cada atípico: error, segmento distinto o cola legítima.
- [ ] No borré valores extremos sin justificarlo y documentarlo.
- [ ] Comuniqué percentiles (p50, p95) junto a la media.
- [ ] Revisé un histograma o un diagrama de caja antes de resumir.

:::callout[Idea clave]{type="key"}
En datos con cola, la media cuenta una historia y la mediana otra: resume con percentiles, detecta atípicos con la regla de Tukey y clasifícalos antes de borrar nada.
:::
