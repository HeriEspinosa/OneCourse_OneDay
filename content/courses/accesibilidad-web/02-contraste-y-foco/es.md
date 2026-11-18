---
title: Contraste, foco y tamaño de objetivos
slug: contraste-foco-y-objetivos
objective: Calcular la relación de contraste entre dos colores y decidir si cumple los mínimos de WCAG 2.2 AA para texto, componentes y foco.
minutes: 45
---

## La relación de contraste

WCAG mide el contraste con una fórmula basada en la **luminancia relativa** (L) de cada color, un valor entre 0 (negro) y 1 (blanco):

> contraste = (L₁ + 0,05) ÷ (L₂ + 0,05)

donde L₁ es la luminancia del color **más claro**. El resultado va de **1:1** (mismo color) a **21:1** (negro sobre blanco: 1,05 ÷ 0,05 = 21). Las herramientas de desarrollo del navegador y verificadores como el de WebAIM calculan la luminancia a partir del color hexadecimal; aquí lo importante es saber leer el resultado.

## Los mínimos de nivel AA

| Elemento | Mínimo AA | Criterio |
|---|---|---|
| Texto normal | **4,5:1** | 1.4.3 |
| Texto grande (≥ 24 px, o ≥ 18,66 px en negrita) | **3:1** | 1.4.3 |
| Componentes de interfaz y gráficos (bordes de campos, iconos, indicador de foco) | **3:1** | 1.4.11 |

El nivel AAA sube a 7:1 para texto normal y 4,5:1 para texto grande. El texto de un logotipo o de un control desactivado está exento.

Un gris claro `#999` sobre blanco da unos 2,8:1: **no cumple** ni para texto grande. Es uno de los fallos más comunes en diseños «elegantes».

## Foco visible y no tapado

Quien navega con teclado necesita ver **dónde está**:

- **2.4.7 Foco visible (AA):** todo elemento que recibe foco muestra un indicador. Nunca pongas `outline: none` sin un reemplazo; usa `:focus-visible` para mostrarlo al navegar con teclado.
- **2.4.11 Foco no oculto (mínimo) (AA, nuevo en 2.2):** el elemento enfocado no puede quedar totalmente tapado por contenido del autor, como una cabecera fija o un banner de cookies.

## Objetivos que se pueden tocar

**2.5.8 Tamaño del objetivo (mínimo) (AA, nuevo en 2.2):** los objetivos táctiles o de puntero miden al menos **24 × 24 píxeles CSS**, o tienen espacio suficiente alrededor para que un círculo de 24 px centrado en ellos no toque otro objetivo. Hay excepciones, como los enlaces dentro de un párrafo. El nivel AAA (2.5.5) pide 44 × 44.

:::callout[El color nunca va solo]{type="warning"}
Criterio 1.4.1: no uses solo el color para transmitir información. Un campo con error en rojo necesita también un icono o un texto «Campo obligatorio».
:::

En la práctica calcularás contrastes con luminancias distintas en cada intento y decidirás qué cumple.
