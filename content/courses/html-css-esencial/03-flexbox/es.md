---
title: Maquetar con Flexbox
slug: flexbox
objective: Distribuir elementos en fila o columna con Flexbox y adaptar la distribución a pantallas móviles.
minutes: 45
---

## Un contenedor que reparte el espacio

Por defecto, los bloques se apilan uno debajo de otro. Con **Flexbox** conviertes un elemento en un **contenedor flexible** y decides cómo se reparten sus hijos:

```css
.planes {
  display: flex;   /* los hijos se ponen en fila */
  gap: 1rem;       /* separación entre ellos, sin márgenes raros */
}
```

Todo se decide en el **padre**. Los hijos solo dicen cuánto quieren crecer.

## Los cuatro controles que importan

- `flex-direction`: el eje. `row` (fila, por defecto) o `column` (columna).
- `justify-content`: cómo se reparten **a lo largo** del eje: `flex-start`, `center`, `space-between` (extremos pegados a los bordes).
- `align-items`: cómo se alinean **a lo ancho** del eje: `stretch`, `center`…
- `flex: 1` (en los hijos): «crece y comparte el espacio libre por igual». Tres hijos con `flex: 1` = tres columnas idénticas.

```css
.menu {
  display: flex;
  justify-content: space-between; /* logo a la izquierda, enlaces a la derecha */
  align-items: center;            /* centrados en vertical */
}
```

## Adaptar a móvil con @media

Tres tarjetas en fila no caben en un teléfono. Una **media query** aplica reglas solo cuando la pantalla cumple una condición:

```css
@media (max-width: 600px) {
  .planes { flex-direction: column; }
}
```

En pantallas de hasta 600 px las tarjetas se apilan; en las demás siguen en fila.

## Tres recetas que usarás cada semana

```css
/* 1. Centrar algo en ambos ejes (un aviso, un spinner) */
.centro { display: flex; justify-content: center; align-items: center; min-height: 50vh; }

/* 2. Etiquetas que saltan de línea cuando no caben */
.etiquetas { display: flex; flex-wrap: wrap; gap: 0.5rem; }

/* 3. Un elemento empujado al final (el botón «Salir» del menú) */
.menu .salir { margin-left: auto; }
```

Sin `flex-wrap: wrap`, los hijos se encogen hasta no caber y se desbordan del contenedor: es la causa más habitual de «en el móvil se sale de la pantalla». Y usa `gap` en lugar de márgenes entre hijos: separa solo **entre** ellos, nunca en los bordes.

:::callout[Piensa en ejes, no en píxeles]{type="key"}
Flexbox no coloca cosas en coordenadas: reparte el espacio sobrante a lo largo de un eje. Si algo no se alinea como esperas, pregúntate primero: ¿cuál es el eje principal ahora?
:::

En la práctica maquetarás una página de planes: un menú con el logo y los enlaces en los extremos, y tres tarjetas iguales que se apilan en móvil. Puedes comprobar el resultado en la vista previa, y el calificador revisa cómo queda en escritorio **y** en móvil.
