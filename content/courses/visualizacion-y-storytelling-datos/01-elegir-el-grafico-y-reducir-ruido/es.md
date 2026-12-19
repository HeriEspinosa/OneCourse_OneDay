---
title: Elegir el gráfico y reducir ruido visual
slug: elegir-el-grafico-y-reducir-ruido
objective: Seleccionar el gráfico adecuado para cada pregunta analítica y eliminar elementos decorativos que entorpecen la lectura.
minutes: 45
---

## Parte de la pregunta, no de la herramienta

Un gráfico traduce números a canales visuales —posición, longitud, ángulo, área o color— y nuestro cerebro no los descodifica con la misma precisión. Los experimentos clásicos de **Cleveland y McGill** demostraron una jerarquía clara: comparamos con gran exactitud la **posición sobre una escala común** (barras alineadas, diagramas de dispersión) y la **longitud**, pero cometemos errores notables al estimar **ángulos** (sectores de un pastel), **áreas** (burbujas o treemaps) e **intensidad de color** (mapas de calor).

Por eso la elección del gráfico empieza siempre por la pregunta analítica que debes responder:

| Pregunta analítica | Gráfico recomendado | Trampa habitual que evitar |
|---|---|---|
| Comparar categorías | Barras horizontales ordenadas o gráfico de puntos | Barras verticales con etiquetas inclinadas o desordenadas |
| Mostrar evolución temporal | Gráfico de líneas o de pendientes (*slopegraph*) | Barras para series largas de más de 12–15 periodos |
| Explorar una distribución | Histograma, diagrama de caja (*box plot*) o de puntos | Reportar solo el promedio ocultando sesgos y valores atípicos |
| Evaluar relación entre dos variables | Diagrama de dispersión (*scatter plot*) | Conectar puntos sin orden temporal con una línea continua |
| Mostrar parte de un todo | Barra apilada al 100 % o tabla simple con totales | Gráfico de pastel con más de 3 categorías o efecto 3D |

### Cuándo usar una tabla en lugar de un gráfico

Si la audiencia necesita consultar valores exactos por fila, comparar varias unidades distintas a la vez (moneda, porcentaje y conteo) o revisar solo dos o tres cifras puntuales, una **tabla limpia alineada a la derecha** comunica más rápido que cualquier gráfico.

## Atributos preatentivos: dirige la mirada en milisegundos

El sistema visual humano detecta ciertos rasgos —color, tamaño, grosor, posición o recuadro— en menos de **250 milisegundos**, antes de leer una sola palabra. Son los **atributos preatentivos**.

En visualización de datos, la regla práctica es la estrategia de **gris más acento**: dibuja todo el contexto en tonos neutros de gris y reserva **un único color saturado** para la serie, categoría o anomalía sobre la que gira tu mensaje. Si pintas cada barra de un color distinto en una comparación simple, anulas el contraste preatentivo: cuando todo grita, nada destaca.

## Ratio datos-tinta y limpieza deliberada

Edward Tufte definió el **ratio datos-tinta** como la proporción de tinta dedicada a representar información no redundante frente al total de tinta del gráfico. Maximizarlo significa eliminar cualquier adorno que no aporte datos sin sacrificar la orientación del lector.

- ✗ **Ruido frecuente:** efectos 3D, sombras paralelas, bordes gruesos alrededor del gráfico, cuadrículas oscuras, fondos con degradado y repetir el símbolo `$` o `%` en cada etiqueta del eje.
- ✓ **Limpieza efectiva:** eje sin borde innecesario, cuadrículas muy suaves o ausentes cuando hay etiquetas directas, unidad declarada una sola vez en el subtítulo («Ingresos en miles de USD») y barras ordenadas de mayor a menor.
- ✗ **Pastel saturado:** 8 regiones comerciales con cuotas entre 9 % y 15 % obligando a saltar a una leyenda externa.
- ✓ **Barras horizontales ordenadas:** lectura izquierda a derecha sin girar la cabeza y acento de color solo en la región objetivo.

:::callout[La prueba de los cinco segundos]{type="tip"}
Muestra tu gráfico a un colega durante cinco segundos y ocúltalo. Si pasó ese tiempo descifrando la leyenda, leyendo etiquetas en diagonal o buscando qué serie importa, quita ruido y concentra el acento preatentivo antes de presentarlo.
:::
