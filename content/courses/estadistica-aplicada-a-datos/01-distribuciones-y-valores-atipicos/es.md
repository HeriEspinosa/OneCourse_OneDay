---
title: Distribuciones, percentiles y valores atípicos
slug: distribuciones-y-valores-atipicos
objective: Diagnosticar la asimetría de un conjunto de datos y detectar valores atípicos mediante mediana, percentiles y la regla 1,5×IQR en Python.
minutes: 45
---

## Por qué la media miente en datos reales

La mayoría de las métricas operativas —tiempos de respuesta de una API, importes de compra, salarios o duración de sesiones— no siguen una campana simétrica: tienen **colas pesadas hacia la derecha** (asimetría positiva). Imagina 9 peticiones que tardan entre 40 y 60 ms y un único *timeout* de 4 500 ms. La **media** sube a 495 ms: un número que ningún usuario experimentó. La **mediana** (p50) permanece en 50 ms y refleja el caso típico, mientras el **p95** alerta de la cola lenta.

Cuando la distribución es asimétrica a la derecha, la media supera a la mediana; si es asimétrica a la izquierda, ocurre lo contrario. Comparar siempre media y mediana es el test más rápido para detectar sesgo de cola antes de modelar o reportar un KPI.

## Medidas robustas frente a no robustas

Elegir un resumen equivocado oculta incidentes o dispara falsas alarmas. Esta tabla resume qué métrica resiste valores extremos y cuándo conviene cada una:

| Dimensión | Métrica clásica (sensible) | Alternativa robusta | Cuándo usar la clásica |
|---|---|---|---|
| **Centro** | Media aritmética | Mediana (p50) o media recortada | Cuando importa el total acumulado (ingresos, coste) |
| **Dispersión** | Desviación estándar (`σ`) | Rango intercuartílico (`IQR`) o `MAD` | Datos casi simétricos sin extremos anómalos |
| **Cola** | Máximo o mínimo | Percentiles (`p75`, `p90`, `p95`, `p99`) | Solo para detectar violaciones duras de límites |

Por esta razón, estándares de rendimiento como **Google Core Web Vitals** evalúan la experiencia real con el percentil **p75** en CrUX (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1) en lugar de promedios: el promedio esconde degradaciones graves y el máximo persigue casos irrepetibles.

## Cuartiles y la regla de Tukey (1,5 × IQR)

Para aislar valores atípicos sin asumir normalidad, divide los datos ordenados en cuatro cuartos mediante los cuartiles `Q1` (p25), `Q2` (mediana, p50) y `Q3` (p75). El **rango intercuartílico** mide la anchura del 50 % central:

```python
import statistics

latencies = [42, 45, 48, 50, 52, 55, 58, 60, 4500]
q1, median, q3 = statistics.quantiles(latencies, n=4, method="inclusive")
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr
outliers = [x for x in latencies if x < lower_fence or x > upper_fence]
```

Con `method="inclusive"`, `statistics.quantiles` usa interpolación lineal exacta en la posición `p × (n − 1)` (el mismo convenio Tipo 7 que emplean NumPy, pandas y R por defecto). Todo valor estrictamente inferior a `Q1 − 1,5 × IQR` o superior a `Q3 + 1,5 × IQR` es un **valor atípico moderado** según la regla de Tukey (y `3 × IQR` marca atípicos extremos).

## Antipatrones al tratar valores atípicos

- **✗ Borrar automáticamente todo lo que salga de `1,5 × IQR`.** Un extremo puede ser fraude, un cliente VIP o una caída en producción; eliminarlo a ciegas destruye la señal de negocio.
- **✓ Clasificar antes de actuar.** Distingue error de instrumentación (corregir y documentar), segmento distinto (modelar aparte) o cola natural legítima (usar mediana, percentiles o transformación logarítmica).
- **✗ Aplicar `media ± 3σ` sobre datos muy asimétricos.** El propio valor extremo infla la media y la desviación estándar, enmascarándose a sí mismo.
- **✓ Usar vallas de `IQR` o puntuación Z modificada con `MAD`** cuando la distribución no sea simétrica.

:::callout[Cuándo sigue siendo imprescindible la media]{type="key"}
Siempre que necesites calcular totales aditivos —facturación mensual (`n × media`), consumo total de cómputo o gasto eléctrico— la media es irremplazable. Reporta la media para planificar capacidad o presupuesto y acompáñala de mediana, `IQR` y `p95` para describir la experiencia real.
:::
