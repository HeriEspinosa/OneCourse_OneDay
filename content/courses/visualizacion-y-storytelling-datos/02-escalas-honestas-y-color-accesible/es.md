---
title: Escalas honestas, color accesible y etiquetado directo
slug: escalas-honestas-y-color-accesible
objective: Detectar distorsiones por ejes truncados o dobles y diseñar gráficos con paletas accesibles, contraste WCAG y etiquetas directas.
minutes: 50
---

## Situación real

El informe anual llega al consejo dentro de una semana. En la página de retención, la barra del plan Premium mide el doble que la del plan Básico, aunque la diferencia real es de dos puntos. En la de marketing, un doble eje hace que el gasto en anuncios y las ventas «se crucen» justo en el mes de la campaña. El semáforo de KPIs usa rojo y verde sin texto, y una consejera con daltonismo ya avisó el año pasado de que no lo distingue. Te piden auditar los gráficos antes de que alguien tome una decisión basada en una ilusión óptica.

## El concepto

**El origen en cero depende de la codificación.** Las barras y las áreas codifican el valor con **longitud o superficie desde la base**: si el eje empieza en 94 %, una barra de 98 % mide el doble que una de 96 %, aunque la diferencia real es del 2 %. Tufte llama **factor de mentira** a la relación entre el efecto mostrado y el efecto real: (cambio visual %) ÷ (cambio en los datos %). Un factor cercano a 1 es honesto; por encima de 1,05 o por debajo de 0,95, el gráfico distorsiona. Las **líneas**, en cambio, codifican con posición y pendiente: empezar por encima de cero es legítimo cuando lo que importa son variaciones pequeñas sobre una base alta (disponibilidad entre 99 % y 100 %, temperatura corporal), siempre que el rango sea visible.

**El doble eje fabrica relaciones.** Con dos escalas independientes, quien diseña elige los límites y, con ellos, dónde se cruzan las líneas y cuánto parecen moverse juntas. Las alternativas honestas son los **pequeños múltiplos** con el mismo eje X, o convertir ambas series a un **índice base 100** para compararlas en una sola escala.

**Puntos porcentuales frente a porcentaje.** Si la conversión pasa del 2 % al 6 %, ha subido **4 puntos porcentuales**, que es un **200 %** relativo. Ambas cifras son ciertas, pero cuentan historias distintas: indica siempre cuál usas.

**Escalas logarítmicas y áreas.** Cuando las series crecen de forma multiplicativa (de mil a un millón), la escala logarítmica muestra el mismo crecimiento porcentual con la misma pendiente, pero hay que avisarlo en el eje. En burbujas, el valor debe escalar el **área**, no el radio: duplicar el radio cuadruplica la superficie.

**Color con intención.** El tipo de dato decide la paleta:

- **Categórica** para grupos sin orden: Okabe-Ito, 8 tonos distinguibles con daltonismo.
- **Secuencial** para magnitudes ordenadas: un tono de claro a oscuro, perceptualmente uniforme, como viridis o cividis.
- **Divergente** cuando hay un punto medio con significado (0, el objetivo): dos tonos opuestos con un centro neutro, por ejemplo azul-naranja.

La paleta arcoíris (*jet*) crea fronteras falsas y no funciona en escala de grises. Alrededor del **8 % de los hombres** y el **0,5 % de las mujeres** de origen europeo tienen alguna deficiencia en la visión del color, casi siempre rojo-verde. Las pautas WCAG 2.2 aplican directamente a los gráficos: **1.4.1** (la información no puede depender solo del color), **1.4.3** (texto con contraste de 4,5:1, o 3:1 si es grande) y **1.4.11** (las marcas gráficas necesarias para entender el gráfico, con 3:1 frente al fondo).

**Etiquetado directo.** Poner el nombre de la serie y su último valor junto al final de cada línea evita saltar entre el gráfico y la leyenda, funciona en blanco y negro y refuerza la información más allá del color.

## Ejemplo trabajado

La barra de retención: Básico 96 %, Premium 98 %, eje desde 94 %. Visualmente, Premium mide 4 unidades frente a 2: un cambio visual del 100 %. En los datos, (98 − 96) ÷ 96 = 2,08 %. Factor de mentira: 100 ÷ 2,08 ≈ **48**. La corrección: eje en cero, o un gráfico de puntos con el rango 90–100 % claramente rotulado, y el titular «Premium retiene 2 puntos más que Básico».

El doble eje de marketing se sustituye por dos paneles alineados con el mismo eje de meses, uno para el gasto y otro para las ventas, y una anotación en el mes de la campaña. Si se quiere comparar ritmos, ambas series se indexan a base 100 en enero.

El semáforo rojo-verde pasa a icono más texto («En objetivo», «En riesgo»), con azul y naranja de luminosidad distinta. Se comprueba el contraste de 3:1 de cada color con el fondo y se revisa el informe con un simulador de deuteranopía.

## Errores frecuentes y antipatrones

| Error | Por qué induce a error | Alternativa honesta |
|---|---|---|
| Barras con el eje truncado | Multiplica diferencias pequeñas | Eje en cero o gráfico de puntos |
| Doble eje con escalas ajustadas | Crea cruces y correlaciones ficticias | Pequeños múltiplos o índice base 100 |
| Confundir puntos y porcentaje | Exagera o minimiza el cambio | Dar ambos con su nombre correcto |
| Radio de burbuja proporcional al valor | El área exagera la diferencia | Escalar el área |
| Arcoíris en una escala continua | Fronteras falsas, ilegible en gris | Viridis o cividis |
| Rojo-verde sin texto ni forma | Ilegible para 1 de cada 12 hombres | Azul-naranja, iconos y etiquetas |
| Leyenda lejos de los datos | Obliga a memorizar colores | Etiquetado directo |

## Criterio profesional

Pregúntate qué conclusión sacaría alguien que mira el gráfico cinco segundos y no lee los números. Si esa conclusión no coincide con los datos, el gráfico miente, aunque cada cifra sea correcta.

Las decisiones de escala se documentan en el propio gráfico: «eje desde 90 %», «escala logarítmica», «índice base 100 = enero». La transparencia protege tu credibilidad cuando alguien revise el análisis.

La accesibilidad no es un extra: un informe para un consejo de doce personas tiene muchas probabilidades de llegar a alguien con daltonismo, y los informes públicos en la Unión Europea están sujetos a requisitos de accesibilidad. Diseñar con paletas probadas y redundancia más allá del color cuesta poco y evita rehacer el trabajo.

## Checklist

- Barras y áreas empiezan en cero; los recortes en líneas están rotulados.
- El factor de mentira de las diferencias principales está cerca de 1.
- No hay doble eje: se usan paneles alineados o índices base 100.
- Los cambios se expresan en puntos porcentuales o en porcentaje, con el nombre correcto.
- La paleta corresponde al tipo de dato: categórica, secuencial o divergente.
- Ninguna información depende solo del color.
- Las marcas tienen 3:1 de contraste con el fondo y el texto 4,5:1.
- El gráfico se ha revisado en escala de grises o con un simulador de daltonismo.

:::callout[Idea clave]{type="key"}
Un gráfico honesto muestra las diferencias con el tamaño que tienen en los datos y se entiende sin depender del color. Eje en cero para barras, nada de doble eje, paletas según el tipo de dato y etiquetas directas.
:::
