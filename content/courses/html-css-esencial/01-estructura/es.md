---
title: Estructura con HTML semántico
slug: html-semantico
objective: Estructurar una página web con etiquetas semánticas, jerarquía de encabezados y atributos accesibles.
minutes: 50
---

## Situación real

Te incorporas como desarrollador web junior a una revista digital que publica cuarenta artículos a la semana. Durante una auditoría técnica previa a un rediseño, el equipo descubre dos problemas serios: los usuarios que navegan con lector de pantalla tienen que escuchar veinte enlaces del menú en cada página porque no pueden saltar al contenido principal, y el tráfico orgánico cayó porque los buscadores no distinguen el titular del artículo de los bloques promocionales. Al inspeccionar el código fuente encuentras el culpable habitual: una sopa de etiquetas `<div>` con clases como `.titulo`, `.menu` y `.pie`, sin atributo `lang` y con imágenes sin texto alternativo.

## El concepto

**HTML** (*HyperText Markup Language*) define el **significado y la estructura** de un documento, nunca su apariencia visual. Un `<div>` es un contenedor genérico sin semántica; sirve solo como recurso de maquetación cuando no existe una etiqueta con significado propio. En cambio, las **etiquetas semánticas (landmarks)** comunican de forma nativa al navegador, a los lectores de pantalla y a los motores de búsqueda qué rol cumple cada región:

- `<header>`: cabecera del documento o de un artículo (marca, título principal, navegación introductoria).
- `<nav>`: bloque de navegación principal con enlaces clave del sitio.
- `<main>`: contenido principal y único de la página (solo **uno** visible por documento).
- `<article>`: unidad autocontenida que tendría sentido si se distribuyera por separado (una entrada de blog, una noticia, una tarjeta de producto completa).
- `<section>`: agrupación temática dentro de una página o artículo, normalmente encabezada por un título.
- `<footer>`: pie con autoría, derechos o enlaces complementarios.

Sobre esas regiones se apoya el **esquema de encabezados** (`<h1>` a `<h6>`), que funciona como la tabla de contenidos del documento: **un único `<h1>`** para el tema principal de la página, seguido de `<h2>` para secciones o artículos y `<h3>` para subapartados, sin saltar niveles por razones estéticas. A esto se suman dos requisitos obligatorios de WCAG 2.2 AA desde la primera línea: declarar el idioma en `<html lang="es">` y dotar de un `alt` descriptivo a toda imagen informativa (o `alt=""` si es puramente decorativa).

## Ejemplo trabajado

Partamos de un fragmento típico hecho solo con `<div>`:

```html
<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <title>Revista Verde</title>
</head>
<body>
  <div class="cabecera">
    <div class="titulo">Revista Verde</div>
    <div class="menu">
      <a href="/">Inicio</a>
      <a href="/guias">Guías</a>
      <a href="/contacto">Contacto</a>
    </div>
  </div>
  <div class="contenido">
    <div class="entrada">
      <div class="titulo-entrada">Riego por goteo en terraza</div>
      <img src="riego.jpg">
      <p>Instala un sistema básico de goteo en veinte minutos y ahorra hasta un 60 % de agua.</p>
    </div>
  </div>
  <div class="pie">© 2026 Revista Verde</div>
</body>
</html>
```

Al refactorizar a HTML semántico, cada bloque adopta su etiqueta natural sin alterar ni una palabra del contenido:

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Revista Verde</title>
</head>
<body>
  <header>
    <h1>Revista Verde</h1>
    <nav aria-label="Navegación principal">
      <a href="/">Inicio</a>
      <a href="/guias">Guías</a>
      <a href="/contacto">Contacto</a>
    </nav>
  </header>
  <main>
    <article>
      <h2>Riego por goteo en terraza</h2>
      <img src="riego.jpg" alt="Sistema de riego por goteo instalado en macetas de una terraza">
      <p>Instala un sistema básico de goteo en veinte minutos y ahorra hasta un 60 % de agua.</p>
    </article>
  </main>
  <footer>© 2026 Revista Verde</footer>
</body>
</html>
```

Sin escribir una sola línea de CSS ni de JavaScript, el documento ya ofrece navegación por regiones en lectores de pantalla, pronunciación correcta en español, texto alternativo útil e indexación clara del titular y el artículo.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Elegir `<h3>` o `<h4>` solo porque el `<h2>` se ve «demasiado grande» | El esquema de encabezados salta de `<h1>` a `<h4>` en las DevTools o Lighthouse | Respeta el orden jerárquico (`h1` → `h2` → `h3`) y ajusta el tamaño visual exclusivamente con CSS (`font-size`) |
| Usar varios `<main>` visibles o varios `<h1>` en una misma página | Un lector de pantalla no sabe cuál es la región o tema principal del documento | Mantén un único `<main>` y un único `<h1>` por página; usa `<h2>` para títulos de artículos y bloques |
| Omitir el atributo `alt` en una `<img>` | El lector de pantalla lee en voz alta el nombre del archivo (`huerta_final_2.jpg`) | Escribe un `alt` breve que transmita la información de la imagen, o `alt=""` si es puramente decorativa |
| Envolver cualquier lista de enlaces sueltos con `<nav>` | El menú de regiones del lector de pantalla se llena de cinco o seis `<nav>` irrelevantes | Reserva `<nav>` para bloques de navegación principales (cabecera, paginación, índice) y etiquétalos con `aria-label` si hay más de uno |
| Olvidar `lang` en la etiqueta `<html>` | Los sintetizadores de voz leen el texto en español con pronunciación inglesa | Declara siempre `<html lang="es">` (o el código BCP 47 correspondiente del documento) |

## Criterio profesional

¿Cuándo **sí** es correcto usar un `<div>`? Cuando necesitas un contenedor puramente visual para aplicar un fondo, una cuadrícula o un espaciado y **ninguna etiqueta semántica encaja con el significado del contenido**. La regla práctica es sencilla: pregunta primero si existe un elemento semántico (`header`, `nav`, `main`, `article`, `section`, `aside`, `footer`, `button`, `a`); solo si la respuesta es no, recurre a `<div>` o `<span>`.

Distingue también entre `<article>` y `<section>`: una entrada de blog, un comentario o una tarjeta de producto independiente es un `<article>`, mientras que «Características técnicas» u «Opiniones» dentro de esa página es una `<section>`. Si dudas entre `<a>` y `<button>`, recuerda la norma de oro: los enlaces (`<a>`) **navegan** a una URL; los botones (`<button>`) **ejecutan una acción** en la página.

## Checklist

- [ ] Declaré el idioma del documento en `<html lang="...">` y un `<title>` descriptivo.
- [ ] Reemplacé los `<div>` estructurales por `<header>`, `<nav>`, `<main>`, `<article>` y `<footer>`.
- [ ] Verifiqué que exista un único `<main>` y un único `<h1>`, con niveles de encabezado sin saltos.
- [ ] Añadí un atributo `alt` significativo a cada imagen informativa (y `alt=""` a las decorativas).
- [ ] Comprobé que el documento se entiende de principio a fin solo leyendo su estructura HTML sin CSS.

:::callout[Idea clave]{type="key"}
HTML expresa el significado del documento, no su aspecto: usa landmarks semánticos, jerarquía limpia de encabezados, `lang` y `alt` para que tu página funcione desde la base para personas, lectores de pantalla y buscadores.
:::
