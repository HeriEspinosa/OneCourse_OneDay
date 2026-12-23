---
title: Correlación y regresión
slug: correlacion-y-regresion
objective: Interpretar correlaciones y regresiones lineales, sus residuos y límites, para estimar relaciones sin extrapolar ni confundir causa y efecto.
minutes: 50
---

## Situación real

Gonzalo, responsable de marketing de una cadena de tiendas de electrónica, presenta un gráfico con 24 meses de datos: inversión en publicidad frente a ventas. La correlación es `r = 0,85`. Ajusta una recta y concluye que cada euro en publicidad genera 3,20 € en ventas. Propone triplicar el presupuesto, de 25 000 € a 75 000 € al mes, «para vender 160 000 € más». Nadie en la sala pregunta por qué los meses de mayor inversión coinciden con noviembre y diciembre, ni qué pasa más allá de los 25 000 € que nunca se han probado.

## El concepto

**Correlación.** El coeficiente de **Pearson** (`r`, de −1 a 1) mide la fuerza de una relación **lineal**. El de **Spearman** usa los rangos y capta relaciones monótonas aunque no sean rectas, además de resistir mejor los valores extremos. Tres advertencias:

- **`r` solo mide relaciones lineales:** una relación en forma de U puede dar `r ≈ 0`.
- **Un solo punto extremo puede crear o destruir una correlación.** El cuarteto de Anscombe muestra cuatro conjuntos con la misma `r` y gráficos completamente distintos. **Mira siempre el diagrama de dispersión.**
- **Correlación no es causalidad:** un confusor, como la temporada, puede mover a la vez las dos variables.

**Regresión lineal.** Ajusta la recta `y = a + b·x` que minimiza los errores al cuadrado.

| Elemento | Qué significa |
|---|---|
| Pendiente `b` | Cambio medio en `y` por cada unidad más de `x`, **dentro del rango observado** |
| Ordenada `a` | Valor de `y` cuando `x = 0`; a menudo sin sentido práctico |
| `R²` | Proporción de la variabilidad de `y` que explica el modelo (en regresión simple, `r²`) |
| Residuos | Diferencia entre lo observado y lo predicho; deben parecer ruido sin patrón |
| Intervalo de la pendiente | Incertidumbre sobre `b`; si incluye el 0, la relación no está clara |

**Leer los residuos.** Si los residuos forman una curva, la relación no es lineal (quizá convenga una transformación logarítmica). Si crecen con `x`, la incertidumbre de las predicciones es mayor en valores altos. Si siguen un patrón por meses, falta una variable, como la estacionalidad.

**Regresión múltiple.** Añadir variables permite estimar el efecto de `x` **manteniendo constantes** las demás, por ejemplo la publicidad controlando por el mes del año. Solo controla los confusores que se incluyen y que se miden bien, y añadir demasiadas variables con pocos datos produce sobreajuste.

**Extrapolar es peligroso.** Una recta ajustada entre 5000 € y 25 000 € no dice nada fiable sobre 75 000 €: los rendimientos suelen ser decrecientes.

## Ejemplo trabajado

El equipo de datos revisa el análisis de Gonzalo:

1. **Dispersión y residuos:** los residuos son positivos en noviembre y diciembre y negativos en verano. Falta la **estacionalidad**.
2. **Regresión múltiple** con la publicidad y una variable para cada mes: la pendiente baja de 3,20 a **1,40** € por euro invertido, con un intervalo del 95 % de 0,60 a 2,20. Buena parte del efecto «de la publicidad» era Navidad.
3. **Rango:** el gasto observado va de 5000 € a 25 000 €. Triplicarlo es extrapolar. Además, los últimos tramos muestran una pendiente menor: rendimientos decrecientes.
4. **Propuesta:** subir el presupuesto a 32 000 € durante tres meses en la mitad de las tiendas, elegidas al azar, y comparar con el resto. Así se mide el efecto causal en un rango cercano al conocido.

Con 1,40 € por euro, la estimación honesta para 7000 € adicionales es de unos 9800 € más en ventas, con un rango de 4200 € a 15 400 €, y el experimento confirmará si se cumple.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Calcular `r` sin mirar el gráfico | Relaciones inventadas o ignoradas | Diagrama de dispersión siempre |
| Interpretar la pendiente como efecto causal | Inversiones basadas en confusores | Controlar confusores o experimentar |
| Extrapolar fuera del rango observado | Predicciones sin fundamento | Limitar las conclusiones al rango conocido |
| Ignorar los residuos | Modelos que fallan sistemáticamente | Revisar patrones en los residuos |
| Presumir de un `R²` alto | Confundir ajuste con utilidad o causalidad | Valorar el error de predicción y la lógica del modelo |
| Añadir variables sin criterio | Sobreajuste con pocos datos | Elegir variables según el grafo causal |

## Criterio profesional

Un profesional usa la regresión para **estimar con incertidumbre**, no para fabricar certezas. Siempre empieza por el gráfico, revisa los residuos y presenta la pendiente con su intervalo. Pregunta qué variables podrían confundir la relación y, cuando la decisión es cara, propone un experimento en lugar de confiar en datos observacionales. Limita las predicciones al rango observado y desconfía de las relaciones perfectamente lineales en el mundo real, donde casi todo tiene rendimientos decrecientes. Y comunica en el lenguaje del negocio: «cada euro adicional se asocia con entre 0,60 y 2,20 € de ventas en el rango que conocemos».

## Checklist

- [ ] Miré el diagrama de dispersión antes de calcular la correlación.
- [ ] Elegí Pearson o Spearman según la forma de la relación.
- [ ] Revisé los residuos en busca de patrones.
- [ ] Controlé los confusores relevantes o propuse un experimento.
- [ ] Presenté la pendiente con su intervalo de confianza.
- [ ] Limité las predicciones al rango observado.

:::callout[Idea clave]{type="key"}
Una correlación alta no autoriza a extrapolar ni a hablar de causa: mira el gráfico, revisa los residuos, controla los confusores y presenta cada estimación con su intervalo.
:::
