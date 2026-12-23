---
title: HTML semántico y texto alternativo
slug: html-semantico-y-texto-alternativo
objective: Reescribir una página hecha con div en HTML semántico con regiones, encabezados, botones reales y textos alternativos correctos.
minutes: 50
---

## Situación real

La tienda online Café Altura vende en toda la Unión Europea. Una persona ciega intentó comprar con su lector de pantalla y lo dejó: la página no tenía regiones ni encabezados, el botón «Comprar» no respondía al teclado y las fotos se anunciaban como «IMG_4032.jpg». Con la Ley Europea de Accesibilidad en vigor, la dirección te pide que la portada se pueda recorrer y usar sin ver la pantalla, sin cambiar el diseño.

## El concepto

**Accesibilidad es calidad, no un extra.** Una de cada seis personas en el mundo vive con alguna discapacidad significativa, según la Organización Mundial de la Salud. Muchas navegan con **lector de pantalla**, solo con **teclado**, con zoom o con control por voz, y cualquiera puede necesitarlo de forma temporal, por una lesión o por la edad. Las **Pautas de Accesibilidad para el Contenido Web (WCAG)** del W3C definen cómo hacer que la web funcione para todas ellas.

**El marco vigente:**

- **WCAG 2.2** es recomendación del W3C desde octubre de 2023, y el nivel que exigen la mayoría de leyes y contratos es el **AA**. WCAG 3.0 sigue en borrador y no sustituye a WCAG 2.
- En la Unión Europea, la **Ley Europea de Accesibilidad** se aplica desde el 28 de junio de 2025 a productos y servicios como el comercio electrónico y la banca. La norma técnica que la acompaña, EN 301 549, publicó en septiembre de 2026 su versión 4.1.1, que toma WCAG 2.2 AA como referencia para la web.

**El HTML correcto ya es accesible.** Un lector de pantalla no ve colores ni tamaños: lee la **estructura**. Por eso la primera regla es usar el elemento que significa lo que quieres decir:

| En lugar de… | Usa… | Porque… |
|---|---|---|
| `<div class="cabecera">` | `<header>`, `<nav>`, `<main>`, `<footer>` | Crean **regiones** a las que se salta con un atajo |
| `<div class="titulo-grande">` | `<h1>` … `<h6>` | Los encabezados son el índice de la página |
| `<div onclick="…">Comprar</div>` | `<button>Comprar</button>` | Recibe foco, responde a Enter y Espacio y se anuncia como botón |
| `<div>` con enlaces | `<ul>` y `<li>` | El lector anuncia cuántos elementos hay |

Usa **un solo `<h1>`** por página y no saltes niveles por estética, de `h2` a `h4`: el tamaño se cambia con CSS. Declara el idioma con `<html lang="es">` para que el lector pronuncie bien, y da a cada página un `<title>` que la identifique.

**Texto alternativo: describe la función.** Toda imagen necesita el atributo `alt` (criterio 1.1.1, nivel A):

- **Imagen informativa:** describe lo que aporta. `alt="Bolsa de café de Chiapas, 500 g"`, no `alt="imagen"` ni el nombre del archivo.
- **Imagen decorativa**, como un separador o un adorno: `alt=""` vacío, y el lector la omite. Sin `alt`, muchos lectores leen el nombre del archivo.
- **Imagen dentro de un enlace o botón:** el `alt` describe la **acción**, como «Ir al carrito», no el dibujo.
- **Gráficos complejos:** un texto breve en `alt` y la información completa en el texto de la página o en una tabla.

**Primera regla de ARIA.** Si existe un elemento HTML nativo con el significado y el comportamiento que necesitas, úsalo en lugar de reinventarlo con `div` y atributos `role`. ARIA mal usado empeora la accesibilidad.

## Ejemplo trabajado

**Paso 1. Escuchar la página.** Con un lector de pantalla, la portada se anuncia como una sucesión de textos sin estructura y la tecla de encabezados no encuentra ninguno.

**Paso 2. Regiones.** La cabecera pasa a `<header>`, el menú a `<nav>`, los productos a `<main>` y el pie a `<footer>`.

**Paso 3. Encabezados.** El nombre de la tienda es el único `<h1>` y cada producto tiene su `<h2>`. El aspecto visual no cambia, porque el tamaño se controla con CSS.

**Paso 4. Botones e imágenes.** «Comprar» pasa a `<button>`. Las fotos describen el producto y los adornos llevan `alt=""`.

**Paso 5. Comprobar.** La persona que hizo la reclamación recorre la página por regiones y encabezados y completa la compra en dos minutos.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Todo con `div` | El lector no encuentra regiones ni encabezados | Elementos semánticos |
| `div` con `onclick` | No funciona con teclado | `<button>` |
| Saltos de nivel por estética | De `h2` a `h4` | Niveles correctos y CSS para el tamaño |
| `alt` con el nombre del archivo | «IMG_4032.jpg» anunciado | Describir la función |
| Imágenes decorativas sin `alt` | Ruido para el lector | `alt=""` |
| Página sin `lang` | Pronunciación incorrecta | `<html lang="es">` |

## Criterio profesional

- **El HTML correcto es la base.** Ninguna capa posterior compensa una estructura mal hecha.
- **Prueba con un lector de pantalla.** Diez minutos con NVDA, VoiceOver o TalkBack enseñan más que cualquier lista.
- **El `alt` depende del contexto.** La misma imagen puede necesitar textos distintos en páginas distintas.
- **Accesibilidad desde el diseño.** Es más barato construirla que repararla.

## Checklist

- [ ] La página declara su idioma y tiene un título propio.
- [ ] Existen regiones `header`, `nav`, `main` y `footer`.
- [ ] Hay un único `h1` y los niveles de encabezado no se saltan.
- [ ] Las acciones usan `<button>` y la navegación usa `<a>`.
- [ ] Las imágenes informativas describen su función y las decorativas llevan `alt=""`.
- [ ] Probé la página con un lector de pantalla.

:::callout[Idea clave]{type="key"}
Un lector de pantalla lee la estructura, no el aspecto. Usar el elemento HTML que significa lo que quieres decir, con regiones, encabezados, botones reales y textos alternativos que describen la función, resuelve la mayor parte de la accesibilidad antes de escribir una sola línea de ARIA.
:::
