---
title: Tipografía de interfaz, escala modular y contraste WCAG 2.2
slug: tipografia-y-legibilidad
objective: Calcular escalas tipográficas modulares, longitudes de línea legibles y contraste de texto según WCAG 2.2 AA.
minutes: 45
---

## Tipografía funcional orientada al escaneo

En diseño de producto, la tipografía no busca estilo editorial sino velocidad de reconocimiento y cero ambigüedad. Una fuente adecuada para interfaz ofrece una **altura de x** generosa, contadores abiertos y distinción inequívoca entre caracteres conflictivos (`1`, `I`, `l`; `0`, `O`). Cuando muestres precios, métricas o tablas financieras, activa cifras tabulares (`font-variant-numeric: tabular-nums`) para que los dígitos ocupen el mismo ancho y las columnas permanezcan alineadas al actualizarse.

## Escala tipográfica modular

Elegir tamaños de texto de forma arbitraria genera jerarquías blandas donde un subtítulo apenas se distingue del cuerpo. Una **escala modular** parte de un tamaño base (habitualmente `16 px` = `1rem`) y multiplica cada nivel por una razón geométrica constante `r`:

> tamaño(n) = base × rⁿ

| Razón (`r`) | Nombre | Nivel 0 / +1 / +2 (`base 16 px`) | Contexto recomendado |
|---|---|---|---|
| `1.125` | Segunda mayor | `16 / 18 / 20.3 px` | Dashboards densos, tablas de datos, SaaS analítico |
| `1.200` | Tercera menor | `16 / 19.2 / 23.0 px` | Aplicaciones web y móviles de propósito general |
| `1.250` | Tercera mayor | `16 / 20 / 25.0 px` | Sitios de producto, comercio electrónico y páginas de venta |

Limita la escala activa a **cinco o seis pasos** (metadato, cuerpo, subtítulo y dos o tres titulares) y exprésalos en **`rem`** en CSS para respetar el tamaño base que el usuario haya configurado en su navegador. Evita texto de lectura principal por debajo de `16 px` y metadatos por debajo de `12–14 px`.

## Longitud de línea e interlineado proporcional

Dos parámetros determinan si un bloque se lee con fluidez o agota la vista:

- **Medida (longitud de línea)**: el rango óptimo para lectura continua en pantalla está entre **45 y 75 caracteres por línea**, con punto dulce alrededor de `60–65ch`. Líneas más cortas rompen el ritmo ocular; líneas más largas hacen que el lector pierda el renglón siguiente al volver a la izquierda.
- **Interlineado (`line-height`)**: varía de forma **inversa** al tamaño de la fuente. El texto de cuerpo (`16 px`) necesita **`1.5`** (`24 px`, alineado además con WCAG 1.4.12); subtítulos (`20–24 px`) funcionan bien entre `1.25` y `1.35`; titulares grandes (`32–48 px`) requieren `1.1` a `1.2` para que un título de dos líneas siga leyéndose como un bloque compacto.

```css
.article-copy {
  font-size: 1rem;
  line-height: 1.5;
  max-inline-size: 65ch;
}

.metric-table td {
  font-variant-numeric: tabular-nums;
}
```

- `✗` Aplicar `line-height: 1.5` en un titular de `48 px` (`72 px` por renglón): las líneas se separan tanto que parecen dos frases sueltas.
- `✓` Declarar `line-height` sin unidad (`1.5`, `1.2`) para que los hijos hereden el factor y no un valor fijo en píxeles.

## Contraste tipográfico según WCAG 2.2 AA

La relación de contraste compara la luminancia relativa del color más claro (`L1`) y del más oscuro (`L2`), entre `1:1` y `21:1`:

> contraste = (L₁ + 0,05) ÷ (L₂ + 0,05)

| Tipo de elemento | Mínimo WCAG 2.2 AA | Referencia AAA | Criterio |
|---|---|---|---|
| **Texto normal** (`< 24 px`, o `< 18.66 px` negrita) | **4,5:1** | 7:1 | 1.4.3 |
| **Texto grande** (`≥ 24 px` normal, o `≥ 18.66 px` negrita) | **3:1** | 4,5:1 | 1.4.3 |
| **Componentes UI e iconos informativos** (bordes, controles) | **3:1** | — | 1.4.11 |

:::callout[Placeholders y pesos ligeros también deben cumplir]{type="warning"}
El criterio WCAG 1.4.3 aplica al texto de ayuda y a los `placeholder` visibles en campos de formulario. Un gris claro como `#94a3b8` sobre blanco apenas alcanza `2,6:1` y falla nivel AA; además, los pesos muy finos (`300`) reducen el contraste percibido aunque el cálculo numérico roce el mínimo.
:::
