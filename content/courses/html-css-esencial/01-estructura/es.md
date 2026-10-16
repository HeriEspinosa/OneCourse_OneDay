---
title: Estructura con HTML semántico
slug: html-semantico
objective: Estructurar una página con etiquetas semánticas (header, nav, main, article y footer) accesibles para todos.
minutes: 35
---

## Un `<div>` no dice nada; un `<nav>` lo dice todo

HTML describe **qué es** cada parte de una página, no cómo se ve. Un `<div>` es una caja sin significado: para el navegador, un lector de pantalla o Google, una página hecha solo de `<div>` es un muro de texto. Las etiquetas **semánticas** le ponen nombre a cada parte:

```html
<header>…</header>   <!-- cabecera: logo, título, menú -->
<nav>…</nav>         <!-- navegación principal -->
<main>…</main>       <!-- el contenido principal (uno por página) -->
<article>…</article> <!-- una pieza completa: una entrada, una noticia -->
<footer>…</footer>   <!-- pie: autoría, enlaces legales -->
```

Se ven igual que un `<div>`, pero cambian todo lo demás: un lector de pantalla puede saltar directo al `<main>`, y un buscador entiende cuál es el contenido que importa.

## Los títulos forman un índice

`<h1>` a `<h6>` no son tamaños de letra: son **niveles de un índice**. La página tiene **un solo `<h1>`** (su tema), y cada sección cuelga de él con `<h2>`, `<h3>`… Si quieres un título más pequeño, cámbialo con CSS, no saltándote niveles.

## Accesible desde la primera línea

Dos detalles que casi todos olvidan y que cualquier auditoría revisa:

- **El idioma del documento**: `<html lang="es">`. Así el lector de pantalla pronuncia bien y el navegador ofrece traducir.
- **El texto alternativo** de cada imagen: `<img src="huerta.jpg" alt="Tomates maduros en macetas en un balcón">`. Describe lo que aporta la imagen, como se lo contarías a alguien por teléfono.

:::callout[La prueba del lector de pantalla]{type="key"}
Pregúntate: si no pudieras ver la página, ¿entenderías qué es cada parte solo por sus etiquetas? Si la respuesta es sí, tu HTML es semántico.
:::

En la práctica recibirás una página hecha solo con `<div>`. Tu trabajo es reconstruirla con las etiquetas correctas **sin cambiar sus textos**. Algunos requisitos se ven en vivo mientras escribes; otros (los del enunciado) se comprueban al enviar.
