---
title: Elegir el gráfico y reducir ruido visual
slug: elegir-el-grafico-y-reducir-ruido
objective: Seleccionar el gráfico adecuado para cada pregunta analítica y eliminar elementos decorativos que entorpecen la lectura.
minutes: 50
---

## Situación real

El equipo comercial prepara la revisión trimestral con 30 gráficos heredados de distintas personas. Hay pasteles de nueve sectores, barras en 3D con sombras, líneas con catorce países superpuestos y una tarjeta gigante que dice «Ventas: 1,2 M» sin decir si eso es bueno o malo. En la reunión anterior, el comité dedicó veinte minutos a descifrar leyendas y nadie se fijó en que la región Norte llevaba tres meses por debajo del objetivo. Te piden que el próximo informe se lea en minutos y que el problema importante salte a la vista.

## El concepto

Un gráfico traduce números a **canales visuales**: posición, longitud, ángulo, área o intensidad de color. El cerebro no los descodifica con la misma precisión. Los experimentos de **Cleveland y McGill** (1984) establecieron una jerarquía que sigue vigente: comparamos con gran exactitud la **posición sobre una escala común** (barras alineadas, puntos en un eje) y la **longitud**, y cometemos errores notables al estimar **ángulos** (sectores de un pastel), **áreas** (burbujas, treemaps) e **intensidad de color** (mapas de calor). Por eso, cuando la comparación precisa importa, se codifica con posición o longitud.

La elección empieza siempre por la **pregunta analítica**, no por la herramienta:

| Pregunta | Gráfico recomendado | Trampa habitual |
|---|---|---|
| Comparar o clasificar categorías | Barras horizontales ordenadas o gráfico de puntos | Orden alfabético y etiquetas inclinadas |
| Evolución en el tiempo | Líneas; pendientes (*slopegraph*) para dos momentos | Barras para series de más de 12–15 periodos |
| Distribución | Histograma, diagrama de caja con puntos | Informar solo la media |
| Relación entre dos variables | Dispersión (*scatter*) | Unir con una línea puntos sin orden temporal |
| Parte de un todo | Barra apilada al 100 % o pastel de 2–3 sectores etiquetados | Pastel de muchos sectores o en 3D |
| Muchas series comparables | Pequeños múltiplos con la misma escala | Una sola maraña de líneas |
| Valores exactos para consultar | Tabla limpia, números alineados a la derecha | Forzar un gráfico donde se necesita buscar cifras |

Un mapa solo se justifica cuando la ubicación forma parte de la pregunta, y aun así con valores normalizados (por habitante o por cliente potencial); si no, refleja dónde vive la gente.

El segundo pilar es la **reducción de ruido**. Edward Tufte propuso el **ratio datos-tinta**: la proporción de la tinta que representa datos no redundantes. Todo lo que no informa compite por la atención: efectos 3D, sombras, marcos, fondos con degradado, cuadrículas oscuras, leyendas que repiten lo que dicen las etiquetas o unidades escritas en cada marca. Limpiar no significa quitar contexto: los nombres de las categorías, la unidad (una vez, en el subtítulo) y la fuente se quedan.

El tercer pilar son los **atributos preatentivos**: color, tamaño, posición o intensidad que el ojo detecta en menos de un cuarto de segundo, antes de leer. Funcionan solo si destaca **un** elemento: la estrategia de «todo en gris y un color de acento» dirige la mirada al hallazgo. Si cada barra tiene un color saturado distinto, nada destaca.

## Ejemplo trabajado

Tomemos el gráfico de «Ventas por región» del informe heredado: un pastel en 3D con 9 regiones, una leyenda de colores a la derecha y el título «Ventas Q3».

1. **Pregunta:** el comité quiere saber qué regiones incumplen el objetivo y cuánto les falta. Es una comparación entre categorías con una referencia, no una composición.
2. **Gráfico:** barras horizontales, porque los nombres de región son largos, ordenadas de mayor a menor cumplimiento y con eje en cero. Una línea vertical discontinua marca el objetivo.
3. **Ruido:** fuera el 3D, la sombra, el marco y la leyenda. Las barras llevan el valor al final («412 k €») y la unidad aparece una sola vez en el subtítulo. La cuadrícula se aclara a gris suave o desaparece, porque las etiquetas ya dan el valor.
4. **Énfasis:** todas las barras en gris, salvo Norte en color de acento, que es la que está un 14 % por debajo del objetivo.
5. **Título:** «Norte es la única región por debajo del objetivo (−14 %) por tercer trimestre consecutivo». El título dice la conclusión; el gráfico la demuestra.

Para la serie mensual de 24 meses se usa una línea; para los 14 países, una cuadrícula de pequeños múltiplos con la misma escala; y la tarjeta «Ventas: 1,2 M» pasa a «1,2 M € · 96 % del objetivo · +8 % frente a Q2», con una línea breve de tendencia.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Corrección |
|---|---|---|
| Pastel de 9 sectores en 3D | Ángulo y área se leen mal y la perspectiva deforma los sectores delanteros | Barras ordenadas con etiquetas |
| Un color distinto por barra | Ningún elemento destaca y obliga a usar leyenda | Gris más un color de acento |
| Orden alfabético en un ranking | Hay que leer todas las barras para encontrar el máximo | Ordenar por valor, salvo categorías ordinales |
| Catorce líneas superpuestas | Efecto espagueti: nadie distingue ninguna | Pequeños múltiplos o destacar una serie |
| Tarjeta KPI sin referencia | Un número aislado no dice si es bueno o malo | Objetivo, periodo anterior y tendencia |
| Mapa con valores absolutos | Pinta la población, no el rendimiento | Normalizar o usar barras |

## Criterio profesional

Antes de abrir la herramienta, escribe en una frase qué pregunta responde el gráfico y qué comparación necesita la audiencia. Si no puedes escribirla, el problema no es el formato, sino que todavía no sabes qué quieres mostrar.

Prefiere siempre la forma más simple que responda la pregunta: barras, líneas, puntos y tablas resuelven la gran mayoría de los casos. Los formatos exóticos (radar, sankey, burbujas) tienen usos legítimos, pero cuestan más de leer y deben ganarse su sitio.

Diseña para la persona que tiene menos tiempo: si alguien solo lee el título y mira el gráfico cinco segundos, debe llevarse la idea correcta. Y comprueba el resultado con otra persona: pídele que te diga qué ve sin explicarle nada. Si no menciona el hallazgo, el gráfico todavía no funciona.

## Checklist

- La pregunta y la comparación están escritas antes de elegir el gráfico.
- La comparación principal usa posición o longitud sobre una escala común.
- Las categorías están ordenadas por valor, salvo que tengan un orden natural.
- No hay 3D, sombras, marcos ni fondos decorativos.
- La unidad aparece una vez y las etiquetas directas sustituyen a la leyenda cuando es posible.
- Solo un elemento usa color de acento; el resto va en gris.
- Las muchas series se separan en pequeños múltiplos con la misma escala.
- El título enuncia el hallazgo, no el tema.

:::callout[Idea clave]{type="key"}
Primero la pregunta, después el gráfico. Codifica lo importante con posición o longitud, quita toda la tinta que no informa y destaca un solo elemento: el que responde a la pregunta.
:::
