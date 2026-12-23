---
title: Trampas estadísticas e incertidumbre en los gráficos
slug: trampas-estadisticas-e-incertidumbre
objective: Detectar trampas estadísticas como Simpson, supervivencia o ventanas sesgadas y mostrar la incertidumbre y la normalización en los gráficos.
minutes: 50
---

## Situación real

El informe mensual de ventas llega al comité con tres conclusiones llamativas. La primera: «La tienda A convierte peor que la B», aunque A gana en móvil y en escritorio por separado. La segunda: «La formación funciona», porque las diez tiendas con peores ventas de enero mejoraron en febrero tras un curso. La tercera, un gráfico de los últimos tres meses que muestra una subida espectacular en una serie de cinco años. Todas las cifras son correctas y, aun así, las tres conclusiones pueden ser falsas. Te piden revisar el informe antes de que se asignen presupuestos con él.

## El concepto

Un gráfico puede ser impecable en diseño y engañoso en contenido. Estas son las trampas más frecuentes al pasar de los datos a la imagen.

**Paradoja de Simpson.** Una tendencia que aparece en cada grupo se invierte al agregarlos, porque los grupos tienen tamaños distintos. Si la tienda A recibe sobre todo tráfico móvil, que convierte peor en todas las tiendas, su media global baja aunque gane en cada segmento. Cuando la mezcla de grupos cambia, hay que mostrar los segmentos.

**Sesgo de supervivencia.** Analizar solo los casos que llegaron al final del proceso (empresas activas, clientes que renovaron, proyectos terminados) y atribuir su éxito a rasgos que también tenían los que fracasaron. El ejemplo clásico es el de los aviones de la Segunda Guerra Mundial: los impactos en los que volvían señalaban dónde *no* era vital reforzar.

**Correlación no es causa.** Dos series que suben juntas pueden depender de una tercera variable (el calor mueve los helados y las urgencias) o simplemente tener tendencia. Para hablar de causa hacen falta experimentos aleatorizados o diseños que controlen las variables de confusión. Ordenadas de menor a mayor fuerza: anécdota, correlación observacional, correlación con controles y experimento A/B.

**Regresión a la media.** Los casos elegidos por ser extremos tienden a acercarse a la media en la siguiente medición, sin que nada haya cambiado. Las diez peores tiendas de enero probablemente mejorarían en febrero con o sin formación; solo un grupo de control lo aclara.

**Resúmenes que ocultan la forma.** El cuarteto de Anscombe (1973) y el Datasaurus (2017) muestran conjuntos con la misma media, varianza y correlación y formas totalmente distintas. Con distribuciones sesgadas, como el ingreso por cliente, la **mediana** representa mejor el caso típico que la media.

**Tamaños y normalización.** Un «100 % de satisfacción» con 4 respuestas no significa nada; muestra siempre el tamaño de la muestra (n). Los totales por territorio reflejan la población: compara **tasas** (por cada 1 000 habitantes, por cliente).

**Ventanas a conveniencia.** Elegir el periodo que cuenta la historia deseada (*cherry-picking*). Los acumulados tienen un problema parecido: nunca bajan, así que esconden un ritmo que cae.

**La incertidumbre también se dibuja.** Una previsión con una sola línea transmite una precisión falsa. Las formas honestas son las bandas con el intervalo de predicción, los escenarios bajo-central-alto etiquetados y la indicación del tamaño de muestra y del nivel de confianza.

## Ejemplo trabajado

Revisión de las tres conclusiones del informe:

1. **Tienda A frente a B.** Se segmenta por dispositivo: A convierte un 3,1 % en móvil frente al 2,8 % de B, y un 6,0 % en escritorio frente al 5,5 %. Pero el 80 % del tráfico de A es móvil y solo el 30 % del de B. Global: A = 0,8 × 3,1 + 0,2 × 6,0 = 3,68 %; B = 0,3 × 2,8 + 0,7 × 5,5 = 4,69 %. El gráfico correcto muestra dos pares de barras, uno por dispositivo, y el titular «A convierte mejor en ambos canales; su media baja por su mayor peso móvil».
2. **La formación.** Se compara con las diez tiendas siguientes del ranking, que no recibieron formación. Si ambas mejoran lo mismo, el efecto era regresión a la media.
3. **La subida.** Se muestra la serie completa de cinco años con los tres últimos meses destacados. Resulta que la subida es estacional y se repite cada año.

Además, la tasa de incidencias por provincia se calcula por cada 100 000 habitantes: 120 incidencias en una provincia de 400 000 habitantes son 120 × 100 000 ÷ 400 000 = 30 por cada 100 000.

## Errores frecuentes y antipatrones

| Trampa | Señal de alarma | Corrección |
|---|---|---|
| Paradoja de Simpson | Los grupos tienen tamaños o mezclas muy distintos | Mostrar los segmentos |
| Sesgo de supervivencia | Solo hay datos de los que «llegaron» | Incluir abandonos y fracasos |
| Correlación como causa | Dos series con tendencia | Grupo de control o experimento |
| Regresión a la media | Se eligieron los casos extremos | Comparar con un grupo similar |
| Media en datos sesgados | Unos pocos valores enormes | Mediana y distribución |
| Porcentajes con n pequeño | 100 % o 0 % llamativos | Mostrar n o agrupar |
| Totales por territorio | El mapa repite la población | Tasas normalizadas |
| Ventana elegida a medida | Serie recortada justo donde sube | Periodo completo con el tramo destacado |

## Criterio profesional

Ante un resultado sorprendente, sospecha primero de los datos y del método y después del mundo. Pregunta siempre: ¿comparado con qué?, ¿cuántos casos?, ¿qué falta en la muestra?, ¿qué periodo y por qué?

Cuando la evidencia sea correlacional, dilo con palabras prudentes («se asocia con», «coincide con») y propón cómo comprobar la causa, por ejemplo con un experimento A/B. La dirección prefiere una conclusión honesta con un plan de verificación a una certeza que se derrumba un mes después.

Muestra la incertidumbre aunque incomode: un rango bien explicado permite decidir conociendo el riesgo, y protege tu credibilidad cuando el valor real no coincida exactamente con la previsión.

## Checklist

- Los segmentos se muestran cuando la mezcla de grupos difiere.
- La muestra incluye a quienes abandonaron o fracasaron.
- Las afirmaciones causales tienen grupo de control o experimento.
- Los casos extremos se comparan con un grupo similar.
- En datos sesgados se usa la mediana y se muestra la distribución.
- Cada porcentaje va acompañado del tamaño de la muestra.
- Los territorios se comparan con tasas normalizadas.
- El periodo es completo o el recorte está justificado.
- Las previsiones muestran un rango, no solo una línea.

:::callout[Idea clave]{type="key"}
Un gráfico bien diseñado puede contar una historia falsa. Antes de publicarlo, pregunta comparado con qué, con cuántos casos, qué falta y en qué periodo, y dibuja la incertidumbre en lugar de esconderla.
:::
