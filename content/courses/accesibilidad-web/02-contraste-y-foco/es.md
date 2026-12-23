---
title: Contraste, foco y tamaño de objetivos
slug: contraste-foco-y-objetivos
objective: Calcular la relación de contraste entre dos colores y decidir si cumple los mínimos de WCAG 2.2 AA para texto, componentes y foco.
minutes: 50
---

## Situación real

El nuevo diseño de la tienda usa textos gris claro sobre blanco, botones de icono de 20 píxeles y ningún contorno de foco, porque «queda más limpio». En las pruebas con usuarios, una persona mayor no leía los precios con sol en el móvil, otra con temblor pulsaba el icono equivocado y quien navegaba con teclado se perdía al no saber dónde estaba. Te piden revisar el diseño antes de publicarlo, con números y no con opiniones.

## El concepto

**La relación de contraste.** WCAG mide el contraste con una fórmula basada en la **luminancia relativa** (L) de cada color, un valor entre 0 (negro) y 1 (blanco):

> contraste = (L₁ + 0,05) ÷ (L₂ + 0,05)

donde L₁ es la luminancia del color **más claro**. El resultado va de **1:1**, el mismo color, a **21:1**, negro sobre blanco (1,05 ÷ 0,05 = 21). Las herramientas de desarrollo del navegador y verificadores como el de WebAIM calculan la luminancia a partir del color hexadecimal; lo importante es saber leer el resultado.

**Los mínimos de nivel AA:**

| Elemento | Mínimo AA | Criterio |
|---|---|---|
| Texto normal | **4,5:1** | 1.4.3 |
| Texto grande (≥ 24 px, o ≥ 18,66 px en negrita) | **3:1** | 1.4.3 |
| Componentes de interfaz y gráficos: bordes de campos, iconos, indicador de foco | **3:1** | 1.4.11 |

El nivel AAA sube a 7:1 para texto normal y 4,5:1 para texto grande. Están exentos los logotipos, el texto decorativo y los controles desactivados; el texto de un *placeholder* **no** está exento. Un gris claro `#999` sobre blanco da unos 2,8:1: no cumple ni para texto grande, y es uno de los fallos más comunes en diseños «elegantes».

**El color nunca va solo.** Criterio 1.4.1: no se usa solo el color para transmitir información. Un campo con error en rojo necesita también un icono o un texto, y un enlace dentro de un párrafo se distingue por algo más que el color, como el subrayado.

**Foco visible y no tapado.** Quien navega con teclado necesita ver **dónde está**:

- **2.4.7 Foco visible (AA):** todo elemento que recibe foco muestra un indicador. Nunca se pone `outline: none` sin un reemplazo; `:focus-visible` permite mostrarlo al navegar con teclado sin afectar al ratón.
- **2.4.11 Foco no oculto (mínimo) (AA, nuevo en 2.2):** el elemento enfocado no puede quedar totalmente tapado por contenido del propio sitio, como una cabecera fija o un aviso de cookies. `scroll-padding-top` evita que la cabecera fija lo tape.

**Objetivos que se pueden tocar.** **2.5.8 Tamaño del objetivo (mínimo) (AA, nuevo en 2.2):** los objetivos táctiles o de puntero miden al menos **24 × 24 píxeles CSS**, o tienen espacio suficiente para que un círculo de 24 px centrado en ellos no toque otro objetivo. Hay excepciones, como los enlaces dentro de un párrafo. El nivel AAA, en 2.5.5, pide 44 × 44.

## Ejemplo trabajado

**Paso 1. Medir.** El gris de los precios, `#999` sobre blanco, da 2,8:1. Se cambia a `#595959`, que da 7:1 y cumple incluso AAA.

**Paso 2. Componentes.** El borde de los campos, `#ccc`, da 1,6:1; se oscurece hasta superar 3:1 para que se vea dónde escribir.

**Paso 3. Foco.** Se define un contorno de 2 px con `:focus-visible` que contrasta más de 3:1 con el fondo, y `scroll-padding-top` evita que la cabecera fija lo tape.

**Paso 4. Objetivos.** Los iconos de 20 px pasan a un área táctil de 32 px sin cambiar el dibujo.

**Paso 5. Verificar.** Se recorre la página con Tab y se repiten las pruebas con usuarios: los precios se leen al sol y nadie pulsa el icono equivocado.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Gris claro sobre blanco | Contraste menor de 4,5:1 | Oscurecer hasta cumplir |
| `outline: none` sin reemplazo | El foco desaparece | Estilo propio con `:focus-visible` |
| Cabecera fija que tapa el foco | El elemento enfocado no se ve | `scroll-padding-top` |
| Iconos táctiles diminutos | Pulsaciones equivocadas | Área de al menos 24 × 24 px |
| Información solo por color | Errores que solo se ven en rojo | Icono o texto además del color |
| Placeholder poco visible | Ejemplos ilegibles | 4,5:1 también para el placeholder |

## Criterio profesional

- **Mide, no opines.** El contraste es un número que se comprueba en segundos.
- **Diseña los estados.** Foco, error y desactivado son parte del diseño, no un detalle de desarrollo.
- **Piensa en el contexto real.** Sol en la pantalla, manos que tiemblan, pantallas pequeñas.
- **Lleva las reglas al sistema de diseño.** Tokens de color y tamaños mínimos evitan repetir los errores.

## Checklist

- [ ] El texto normal cumple 4,5:1 y el grande 3:1.
- [ ] Bordes, iconos e indicadores de foco cumplen 3:1.
- [ ] El foco es visible y ningún elemento fijo lo tapa.
- [ ] Los objetivos miden al menos 24 × 24 px o tienen espacio suficiente.
- [ ] Ninguna información depende solo del color.
- [ ] Los tokens de color del sistema de diseño ya cumplen los mínimos.

:::callout[Idea clave]{type="key"}
El contraste se calcula, no se intuye: 4,5:1 para texto normal, 3:1 para texto grande y componentes. Con un foco visible que nada tapa, objetivos de al menos 24 px y la información nunca solo en color, el diseño funciona para muchas más personas.
:::
