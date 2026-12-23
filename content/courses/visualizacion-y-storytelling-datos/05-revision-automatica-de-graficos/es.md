---
title: Revisión automática de gráficos con una guía de estilo
slug: revision-automatica-de-graficos
objective: Implementar un revisor automático que aplique la guía de estilo de gráficos, incluido el cálculo de contraste WCAG, antes de publicar.
minutes: 50
---

## Situación real

El equipo de analítica publica más de 200 gráficos al mes entre informes, dashboards y presentaciones. Tiene una guía de estilo excelente en un PDF que casi nadie consulta. La última auditoría encontró barras con el eje recortado, pasteles de nueve sectores, gráficos sin título y textos gris claro ilegibles sobre fondo blanco. Revisar a mano cada gráfico no escala y depende del cansancio de quien revisa. La responsable del equipo propone convertir las reglas en código: la herramienta de informes ya exporta una especificación de cada gráfico, y un revisor automático puede bloquear la publicación de los que incumplen la guía.

## El concepto

**La guía de estilo como código.** Igual que un *linter* revisa el código fuente antes de integrarlo, un revisor de gráficos comprueba reglas objetivas sobre la **especificación** del gráfico: tipo, valores, límites de los ejes, colores, título. Muchas herramientas modernas describen los gráficos de forma declarativa (Vega-Lite, configuraciones de Plotly o de bibliotecas de dashboards), así que la especificación es un dato que se puede analizar sin mirar la imagen.

**Qué se puede automatizar y qué no.** Las reglas objetivas son buenas candidatas: barras o áreas con el eje por encima de cero, doble eje, efectos 3D, pasteles con más de cinco sectores o porcentajes que no suman 100, gráficos de líneas con demasiadas series, ausencia de título y contraste insuficiente. Las decisiones de criterio, como si el gráfico responde a la pregunta o si el titular es honesto, siguen necesitando a una persona. El revisor automático no sustituye la revisión entre pares, pero la libera de lo mecánico.

**Códigos de incidencia estables.** Cada regla devuelve un código corto y documentado (`BASELINE`, `DUAL_AXIS`, `PIE_SLICES`, `TEXT_CONTRAST`…). Los códigos estables permiten contar incidencias, enlazar cada una con su explicación en la guía y comparar ejecuciones. Devolver la lista ordenada y sin repetir hace que el resultado sea determinista y fácil de probar.

**El contraste WCAG, paso a paso.** El contraste no se estima a ojo: se calcula. Para cada color en hexadecimal:

1. Se separan los canales rojo, verde y azul y se dividen entre 255.
2. Cada canal se **linealiza**: si `c ≤ 0,04045`, `c / 12,92`; si no, `((c + 0,055) / 1,055)^2,4`. Esto deshace la corrección gamma de la pantalla.
3. La **luminancia relativa** es `0,2126 R + 0,7152 G + 0,0722 B`: el ojo es mucho más sensible al verde que al azul.
4. El **contraste** es `(L_clara + 0,05) / (L_oscura + 0,05)`, entre 1:1 y 21:1.

WCAG 2.2 pide 4,5:1 para texto normal (1.4.3) y 3:1 para las marcas gráficas necesarias para entender el gráfico (1.4.11). La notación corta `#RGB` equivale a duplicar cada dígito: `#fff` es `#FFFFFF`.

**Datos inválidos y valores por defecto.** Una especificación real llega incompleta o con errores: colores escritos como «rojo», claves que faltan, valores raros. El revisor debe aplicar valores por defecto documentados (fondo blanco, texto negro) y señalar los colores inválidos con su propio código en lugar de fallar o ignorarlos en silencio.

## Ejemplo trabajado

Especificación de un gráfico de barras: `y_min` = 60, barras en `#FFD700` (amarillo), texto en `#AAAAAA`, fondo blanco y título «Ventas».

1. **Título:** existe y no está vacío. Sin incidencia.
2. **Eje:** es un gráfico de barras y empieza en 60 → `BASELINE`.
3. **Contraste del texto:** la luminancia de `#AAAAAA` es 0,402 y la del blanco, 1. Contraste = 1,05 ÷ 0,452 ≈ 2,32 < 4,5 → `TEXT_CONTRAST`.
4. **Contraste de las marcas:** `#FFD700` tiene luminancia 0,699. Contraste = 1,05 ÷ 0,749 ≈ 1,40 < 3 → `MARK_CONTRAST`.
5. **Resultado:** `["BASELINE", "MARK_CONTRAST", "TEXT_CONTRAST"]`.

Dos comprobaciones útiles para calibrar: el gris `#767676` sobre blanco da 4,54:1, justo por encima del mínimo para texto; el naranja Okabe-Ito `#E69F00` da 2,25:1, así que en fondo blanco necesita etiquetas directas o un tono más oscuro.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| Revisar solo a mano | Fallos que dependen del cansancio | Automatizar las reglas objetivas |
| Automatizar también el criterio | Falsos positivos y desconfianza en la herramienta | Dejar el juicio a la revisión entre pares |
| Mensajes libres en vez de códigos | Imposible contar o enlazar incidencias | Códigos estables y documentados |
| Calcular el contraste sin linealizar | Ratios incorrectos cerca del umbral | Aplicar la fórmula completa de WCAG |
| Fallar ante un color inválido | El revisor se cae con datos reales | Señalar `BAD_COLOR` y seguir |
| Resultados en orden variable | Pruebas frágiles | Lista ordenada y sin duplicados |

## Criterio profesional

Empieza por pocas reglas con alta precisión: un revisor que se equivoca a menudo se ignora enseguida. Añade reglas nuevas cuando una auditoría encuentre un error repetido.

Integra el revisor donde ya se trabaja: en la exportación de la herramienta de informes, en la integración continua del repositorio de dashboards o como comprobación previa a publicar. Distingue entre incidencias que bloquean (eje truncado en barras, contraste de texto) y avisos que solo informan.

Recuerda los matices: WCAG 1.4.11 pide 3:1 para los elementos gráficos necesarios para entender la información. Si cada barra lleva su valor etiquetado, el color deja de ser imprescindible. Documenta estas excepciones en la guía para que el revisor y las personas apliquen el mismo criterio.

## Checklist

- Las reglas objetivas de la guía de estilo están escritas como código.
- Cada regla devuelve un código estable enlazado a su explicación.
- El contraste se calcula con la fórmula de luminancia relativa de WCAG.
- Se admiten colores `#RGB` y `#RRGGBB` sin distinguir mayúsculas.
- Los valores por defecto están documentados y los colores inválidos se señalan.
- El resultado es una lista ordenada y sin duplicados.
- Hay pruebas con casos limpios, casos con varias incidencias y datos inválidos.
- La revisión entre pares se mantiene para las decisiones de criterio.

:::callout[Idea clave]{type="key"}
Lo que se puede medir, se automatiza: ejes, tipos de gráfico, títulos y contraste WCAG. Un revisor con códigos estables y datos por defecto claros libera a las personas para lo que sí requiere criterio.
:::
