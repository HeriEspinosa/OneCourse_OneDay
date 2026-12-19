---
title: Escalas honestas, color accesible y etiquetado directo
slug: escalas-honestas-y-color-accesible
objective: Detectar distorsiones por ejes truncados o dobles y diseñar gráficos con paletas accesibles, contraste WCAG y etiquetas directas.
minutes: 45
---

## Cuándo truncar el eje Y distorsiona los datos

El origen en cero depende de cómo codifica los valores cada gráfico:

- **Barras y área apilada:** codifican magnitud por **longitud o área desde la base**. Truncar el eje Y rompe la proporcionalidad visual. Si el plan A retiene el 96 % y el plan B el 98 %, pero el eje Y arranca en 94 %, la barra B mide el doble de alto (+100 % visual frente a +2,1 % real). Edward Tufte llama a esa relación **factor de mentira** (*Lie Factor* = incremento visual % ÷ incremento real %).
- **Líneas:** codifican valores por **posición y pendiente**, no por área. Arrancar por encima de cero es legítimo cuando variaciones pequeñas sobre una base alta importan operativamente —disponibilidad SLA entre 99,0 % y 100,0 %, temperatura corporal entre 36 °C y 40 °C o inflación mensual—, con el rango claramente visible y sin exagerar ruido estadístico.

## La trampa del doble eje Y

Superponer dos series con unidades distintas permite ajustar escalas a mano y fabricar cruces o correlaciones ilusorias. Que dos líneas se crucen en ejes independientes no significa igualdad: el punto de cruce depende solo de los límites elegidos.

| Problema habitual | Por qué induce a error | Alternativa honesta y clara |
|---|---|---|
| Eje Y truncado en barras | Multiplica diferencias pequeñas | Empezar en 0; usar gráfico de puntos si los valores son cercanos |
| Doble eje Y con unidades distintas | Crea cruces y correlaciones artificiales | **Pequeños múltiplos** compartiendo eje X, o **índice base 100** |
| Semáforo rojo-verde sin marcador extra | Indistinguible en daltonismo rojo-verde | Paleta **Okabe-Ito** o azul-naranja con etiquetas o formas |
| Paleta arcoíris (*rainbow / jet*) | Genera cortes falsos y falla en blanco y negro | Escala secuencial uniforme (**Viridis** o **Cividis**) |
| Leyenda separada en una esquina | Obliga a saltar con la vista entre trazos y caja | **Etiquetado directo** al extremo de cada línea o barra |

## Color accesible y contraste WCAG 2.2 AA

Alrededor de **1 de cada 12 hombres (8 %)** y **1 de cada 200 mujeres (0,5 %)** presentan deficiencia en la visión del color, sobre todo rojo-verde (deuteranopia y protanopia). Aplica cuatro controles:

1. **Paletas probadas:** **Okabe-Ito** para categorías cualitativas (8 tonos separables bajo daltonismo), **Viridis** o **Cividis** para escalas secuenciales y **azul–naranja** para divergentes.
2. **Nunca solo color (WCAG 2.2, 1.4.1):** combina color con etiquetas directas, estilos de línea (continua/discontinua) o formas distintas.
3. **Contraste de texto (1.4.3 AA):** mínimo **4,5:1** en texto normal y **3:1** en texto grande (≥ 24 px o ≥ 18,66 px en negrita).
4. **Contraste no textual (1.4.11 AA):** mínimo **3:1** entre barras, líneas o puntos y el fondo.

## Etiquetado directo frente a leyendas

- ✗ **Leyenda desconectada:** cinco líneas y una caja aparte obligan a memorizar tonos y fallan al imprimir en blanco y negro.
- ✓ **Etiquetado directo:** nombre de la serie y valor final junto al extremo de cada línea. Reserva las leyendas para gráficos muy densos donde las etiquetas chocarían.

:::callout[La prueba en escala de grises]{type="warning"}
Convierte tu gráfico a escala de grises o usa un simulador de deuteranopia antes de compartirlo. Si dos series se confunden, ajusta luminancia, añade patrones de trazo o coloca etiquetas directas.
:::
