---
title: HTML semántico y texto alternativo
slug: html-semantico-y-texto-alternativo
objective: Reescribir una página hecha con div en HTML semántico con regiones, encabezados, botones reales y textos alternativos correctos.
minutes: 45
---

## Accesibilidad es calidad, no un extra

Una de cada seis personas en el mundo vive con alguna discapacidad significativa, según la Organización Mundial de la Salud. Muchas navegan con **lector de pantalla**, solo con **teclado**, con zoom o con control por voz. Las **Pautas de Accesibilidad para el Contenido Web (WCAG)** del W3C definen cómo hacer que la web funcione para todas ellas. La versión vigente es **WCAG 2.2** (recomendación del W3C desde octubre de 2023) y el nivel que exigen la mayoría de leyes y contratos es el **AA**. En la Unión Europea, por ejemplo, la Ley Europea de Accesibilidad se aplica desde el 28 de junio de 2025 a productos y servicios como el comercio electrónico y la banca.

## El HTML correcto ya es accesible

Un lector de pantalla no ve colores ni tamaños: lee la **estructura**. Por eso la primera regla es usar el elemento que significa lo que quieres decir:

| En lugar de… | Usa… | Porque… |
|---|---|---|
| `<div class="cabecera">` | `<header>`, `<nav>`, `<main>`, `<footer>` | Crean **regiones** a las que se salta con un atajo. |
| `<div class="titulo-grande">` | `<h1>` … `<h6>` | Los encabezados son el índice de la página. |
| `<div onclick="…">Comprar</div>` | `<button>Comprar</button>` | Un botón recibe foco, responde a Enter y Espacio y se anuncia como botón. |

Usa **un solo `<h1>`** por página y no saltes niveles por estética (de `h2` a `h4`): el tamaño se cambia con CSS. Declara el idioma con `<html lang="es">` para que el lector pronuncie bien.

## Texto alternativo: describe la función

Toda imagen necesita el atributo `alt` (criterio 1.1.1, nivel A):

- **Imagen informativa:** describe lo que aporta. `alt="Bolsa de café de Chiapas, 500 g"`, no `alt="imagen"` ni el nombre del archivo.
- **Imagen decorativa** (un separador, un adorno): `alt=""` vacío. El lector la omite. Sin `alt`, en cambio, muchos lectores leen el nombre del archivo.
- **Imagen dentro de un enlace o botón:** el `alt` describe la **acción** («Ir al carrito»), no el dibujo.

:::callout[Primera regla de ARIA]{type="key"}
Si existe un elemento HTML nativo con el significado y el comportamiento que necesitas, úsalo en lugar de reinventarlo con `div` y atributos `role`. ARIA mal usado empeora la accesibilidad.
:::

En la práctica transformarás la página de una tienda de café hecha solo con `div` en HTML semántico, sin cambiar lo que se ve.
