---
title: Diseño de experimentos, OEC y cálculo de MDE
slug: diseno-de-experimentos-y-mde
objective: Diseñar experimentos A/B con hipótesis falsable, métrica OEC, barreras de seguridad y duración calculada según MDE y tráfico.
minutes: 50
---

## Hipótesis falsable y jerarquía de métricas

Un test A/B sólido empieza antes de escribir código con una **hipótesis falsable**: *«Si aplicamos [cambio] a [segmento], entonces [métrica principal] cambiará al menos [MDE] en [ventana], porque [mecanismo causal]»*.

- **✗ Antipatrón**: «Probar el nuevo checkout y ver qué métrica mejora».
- **✓ Estándar**: «Reducir el checkout de 4 a 2 pasos elevará la tasa de compra completada ≥ +5 % relativo en 14 días al eliminar fricción de registro, sin degradar los fallos de pago».

Para decidir sin sesgo de selección, separa tres roles métricos:

| Rol | Función en la decisión | Ejemplos habituales |
|---|---|---|
| **Métrica principal (OEC)** | Criterio único de éxito alineado con valor a largo plazo (*Overall Evaluation Criterion*) | Ingreso neto por usuario elegible, retención día 14, compra completada |
| **Métricas barrera (*guardrails*)** | Límites no negociables; una caída significativa bloquea el lanzamiento aunque gane la OEC | Latencia p95, tasa de error, cancelaciones/reembolsos, tickets de soporte |
| **Métricas diagnósticas** | Explican *por qué* se movió la OEC; nunca sustituyen a una OEC neutra | Clics en CTA, abandono por paso, tiempo en pantalla |

## Unidad de aleatorización y unidad de análisis

La **unidad de aleatorización** define a quién se asigna control o tratamiento (normalmente `user_id` o `account_id`, para garantizar consistencia entre sesiones). La **unidad de análisis** es la fila sobre la que calculas la métrica y su varianza.

Un error frecuente consiste en aleatorizar por `user_id` pero calcular el error estándar sobre `page_views` o `pedidos` como si fueran independientes. Las observaciones de un mismo usuario están correlacionadas: tratarlas como independientes subestima el error estándar e infla los falsos positivos. Cuando ambas unidades no coinciden, agrega por usuario y usa el **método Delta** o *bootstrap* por clúster. Para reducir varianza sin cambiar la OEC, técnicas con covariables previas al test como **CUPED** permiten detectar efectos menores con menos tráfico.

## Levantamiento relativo, MDE y duración en días

Confundir puntos porcentuales (pp) con cambio relativo arruina el dimensionamiento. Si el control convierte `4,0 %` y la variante `4,4 %`, el cambio absoluto es `+0,4 pp`, mientras el **levantamiento relativo** es `(4,4 − 4,0) / 4,0 = +10 %`.

El **Efecto Mínimo Detectable (MDE)** es el impacto más pequeño que compensa el coste de desarrollar y mantener el cambio. Para una proporción con `α = 0,05` bilateral y `80 %` de potencia, la regla de aproximación estándar es:

```text
n_por_variante ≈ 16 × p₀ × (1 − p₀) / Δ²      donde Δ = p₀ × MDE_relativo
días_mínimos   = ceil((n_por_variante × número_de_variantes) / tráfico_diario_elegible)
```

Como `Δ` está al cuadrado en el denominador, **reducir el MDE a la mitad cuadruplica la muestra necesaria** (y los días). Aunque la fórmula arroje 4 días, extiende siempre el experimento a **ciclos semanales completos** (mínimo 7 o 14 días) para equilibrar patrones de lunes a domingo.

:::callout[Pre-registra el diseño antes de abrir el tráfico]{type="key"}
Congela por escrito la hipótesis, la OEC, las barreras, la unidad de aleatorización, el MDE y el tamaño muestral por variante antes de exponer al primer usuario. Nunca reajustes el MDE ni la métrica objetivo a mitad del test para «rescatar» un resultado.
:::
