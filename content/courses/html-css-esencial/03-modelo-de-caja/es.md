---
title: Modelo de caja, border-box y unidades relativas
slug: modelo-de-caja
objective: Controlar dimensiones, espaciado y unidades relativas con el modelo de caja y border-box.
minutes: 50
---

## Situación real

Maquetas el panel de facturación de un producto SaaS y colocas una tarjeta de resumen con `width: 100%`, `padding: 24px` y `border: 2px solid #cbd5e1` dentro de un contenedor estrecho. Al abrir la vista en móvil aparece una molesta barra de desplazamiento horizontal y la tarjeta se sale 52 píxeles por la derecha. Además, un usuario que aumentó el tamaño de fuente del navegador al 150 % se queja de que los márgenes y la tipografía definidos en `px` fijos rompen el texto. Ambos fallos provienen del mismo fundamento: el **modelo de caja CSS** y la elección de unidades.

## El concepto

En CSS, todo elemento visible es una **caja rectangular** compuesta por cuatro capas concéntricas de adentro hacia afuera:

1. **Contenido (`content`):** el área del texto o imagen.
2. **Relleno interior (`padding`):** espacio respirable entre el contenido y el borde; comparte el color de fondo del elemento.
3. **Borde (`border`):** el trazo perimetral alrededor del relleno.
4. **Margen exterior (`margin`):** espacio transparente que separa la caja de sus vecinos.

La propiedad **`box-sizing`** decide qué incluye exactamente `width` y `height`:

- **`content-box` (valor por defecto histórico del navegador):** `width: 300px` mide **solo el contenido**. Si añades `padding: 20px` y `border: 2px`, la caja termina midiendo `300 + 40 + 4 = 344px`, provocando desbordamientos inesperados.
- **`border-box` (estándar profesional):** `width: 300px` incluye **contenido + padding + border**. La caja siempre mide exactamente `300px`, sin sorpresas al ajustar rellenos o bordes.

En cuanto a unidades, distingue tres usos claros:
- **`rem`** (relativo al tamaño raíz de `<html>`, por defecto `16px`): estándar para tipografía, `padding`, `margin` y `max-width` porque escala automáticamente si la persona cambia el tamaño de letra de su navegador (WCAG 2.2 criterio 1.4.4).
- **`%` y `max-width`**: ideales para contenedores fluidos que nunca desbordan pantallas pequeñas (`width: 100%; max-width: 48rem; margin-inline: auto;`).
- **`px`**: reservado a detalles finos que no deben engordar con el zoom de texto, como bordes (`1px` o `2px`).

## Ejemplo trabajado

Veamos cómo corregir una página de lectura con tarjetas de resumen para que jamás genere scroll horizontal y mantenga un ritmo cómodo en cualquier pantalla:

```css
/* 1. Reinicio profesional del modelo de caja en toda la hoja */
*, *::before, *::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  line-height: 1.6;
}

/* 2. Contenedor fluido con ancho máximo legible y centrado horizontal */
.contenedor {
  width: 100%;
  max-width: 48rem;
  margin-inline: auto;
  padding: 1.5rem;
}

/* 3. Tarjeta con relleno en rem, borde sutil y separación vertical controlada */
.tarjeta {
  width: 100%;
  padding: 1.5rem;
  border: 1px solid #cbd5e1;
  border-radius: 0.75rem;
  margin-bottom: 1.25rem;
}

.tarjeta a:focus-visible {
  outline: 2px solid #0f766e;
}
```

Observa qué ocurre cuando `.tarjeta` tiene `width: 100%` + `padding: 1.5rem` + `border: 1px`: gracias a `box-sizing: border-box`, esos `1.5rem` y `1px` se restan **hacia adentro** del 100 %, por lo que la tarjeta encaja al píxel dentro de `.contenedor` sin salirse jamás en móvil ni escritorio.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Olvidar `box-sizing: border-box` y combinar `width: 100%` con `padding` | Aparece scroll horizontal en móvil y la tarjeta sobresale de su padre en DevTools | Declara `*, *::before, *::after { box-sizing: border-box; }` al principio de tu hoja CSS |
| Fijar `width: 760px` en vez de `max-width: 48rem` en un contenedor principal | En pantallas de 390 px la página se corta y exige desplazarse de lado | Usa `width: 100%; max-width: 48rem; margin-inline: auto;` para que encoja en móvil y se acote en escritorio |
| Definir tamaños de texto y espaciados solo en `px` fijos | Al cambiar el tamaño de letra preferido en ajustes del navegador, el texto no responde | Usa `rem` para tipografía, `padding` y `margin`, dejando `px` solo para bordes finos |
| Sorprenderse por el colapso de márgenes verticales (*margin collapse*) | Dos bloques con `margin-bottom: 2rem` y `margin-top: 2rem` quedan a `2rem` (no `4rem`) | Recuerda que los márgenes verticales adyacentes en flujo normal se fusionan al mayor; usa margen en una sola dirección (`margin-bottom`) o `gap` en Flex/Grid |
| Poner `padding` y `border` en un enlace `<span>` o `<a>` *inline* esperando que empuje verticalmente | El borde se superpone a la línea superior e inferior porque los elementos `inline` ignoran `width`, `height` y márgenes verticales | Cambia a `display: inline-block` (o `flex`) cuando un enlace actúe como botón o insignia |

## Criterio profesional

Colocar `*, *::before, *::after { box-sizing: border-box; }` en la línea 1 de cada proyecto es una convención casi universal porque elimina una fuente constante de errores aritméticos. Nunca mezcles `content-box` y `border-box` en la misma aplicación sin una razón explícita.

Respecto a propiedades lógicas modernas (`margin-inline`, `padding-block`), adopta su uso siempre que puedas: `margin-inline: auto` centra horizontalmente y funciona de forma natural en idiomas de izquierda a derecha y de derecha a izquierda (RTL), mientras que `margin: 0 auto` sigue siendo totalmente válido cuando además deseas reiniciar los márgenes verticales a cero.

## Checklist

- [ ] Configuré `box-sizing: border-box` globalmente para que `padding` y `border` no amplíen el ancho declarado.
- [ ] Limité el contenedor principal con `max-width` en `rem` y lo centré con `margin-inline: auto` (o `margin: 0 auto`).
- [ ] Usé `rem` para tipografía y espaciados, reservando `px` para bordes finos.
- [ ] Evité anchos fijos en píxeles (`width: 800px`) que provoquen desplazamiento horizontal en móvil.
- [ ] Verifiqué en las DevTools (diagrama del modelo de caja) las cuatro capas reales de cada componente.

:::callout[Idea clave]{type="key"}
Activar `box-sizing: border-box`, acotar contenedores con `max-width` en `rem` y separar contenido con `padding` y `margin` predecibles elimina de raíz la mayoría de los desbordamientos en CSS.
:::
