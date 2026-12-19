---
title: Variables CSS, @layer, propiedades lógicas y :has()
slug: variables-capas-y-has
objective: Organizar la cascada con variables en :root, @layer, propiedades lógicas y :has() sin recurrir a !important.
minutes: 45
---

## Por qué falla la cascada tradicional

Cuando una hoja de estilos crece con librerías de componentes, utilidades y ajustes locales, el equipo acaba en una carrera de especificidad: selectores encadenados como `.panel .card h3.title` y parches con `!important`. Ese enfoque acopla el CSS a la estructura exacta del HTML y vuelve impredecible cualquier cambio futuro.

El CSS moderno resuelve esta fragilidad con cuatro piezas nativas y con soporte universal en navegadores: **variables CSS en `:root`**, **capas de cascada (`@layer`)**, **propiedades lógicas** y el **selector relacional `:has()`**.

## Variables CSS nativas y herencia en tiempo de ejecución

A diferencia de las variables de Sass, que desaparecen al compilar, las *custom properties* (`--nombre`) participan en la cascada real del navegador y **se heredan** por el árbol DOM. Declarar tokens base en `:root` permite sobrescribir valores en un subárbol concreto sin duplicar reglas de componentes.

```css
@layer base, components;

@layer base {
  :root {
    --surface: #f8fafc;
    --ink: #0f172a;
    --accent: #1d4ed8;
    --space-inline: 1.25rem;
    --space-block: 1rem;
  }
}

@layer components {
  .card {
    background-color: var(--surface);
    color: var(--ink);
    padding-inline: var(--space-inline);
    padding-block: var(--space-block);
    border-inline-start: 4px solid transparent;
  }
}
```

Si una propiedad personalizada necesita interpolación en animaciones o validación de tipo estricta (por ejemplo, un `<color>` o `<length>`), `@property` la registra con sintaxis, valor inicial y política de herencia explícitos.

## `@layer`: prioridad por arquitectura, no por especificidad

Las **capas de cascada** introducen un criterio superior a la especificidad del selector: el orden en que declaras las capas manda sobre cuántos IDs o clases tenga una regla.

| Regla | Qué gana en declaraciones normales | Qué gana con `!important` |
|---|---|---|
| Capas declaradas (`@layer a, b;`) | Gana la última capa (`b` sobre `a`) | Orden invertido (`a` sobre `b`) |
| Estilos sin capa frente a `@layer` | Ganan siempre los estilos **sin capa** | Ganan las capas con `!important` |
| Dentro de la misma capa | Especificidad y luego orden de fuente | Especificidad y luego orden de fuente |

Declara el orden completo en la primera línea (`@layer reset, base, components, utilities;`) para que el orden de carga de archivos nunca altere la prioridad.

- `✗` `#checkout .card.is-active { border-color: #1d4ed8 !important; }` — especificidad inflada que bloquea overrides legítimos.
- `✓` Poner estilos de terceros en `@layer vendor` y tu sistema en `@layer components`: una sola clase vence a selectores complejos del proveedor sin `!important`.

## Propiedades lógicas para interfaces internacionales

Las propiedades físicas (`padding-left`, `margin-top`, `width`) asumen escritura horizontal de izquierda a derecha. Las **propiedades lógicas** se referencian a los ejes del flujo de texto: **inline** (dirección de lectura) y **block** (dirección de apilamiento).

| Propiedad física | Equivalente lógico | Ventaja inmediata |
|---|---|---|
| `padding-left` / `padding-right` | `padding-inline` | Simetría automática y menos líneas |
| `margin-top` / `margin-bottom` | `margin-block` | Coherente en modos verticales |
| `border-left` | `border-inline-start` | Se invierte automáticamente en árabe o hebreo (`dir="rtl"`) |
| `width` / `max-width` | `inline-size` / `max-inline-size` | Unifica medidas con Container Queries |

## El selector relacional `:has()`

`:has()` evalúa el estado de descendientes o hermanos siguientes para estilizar al elemento padre sin JavaScript. Un caso habitual es resaltar una tarjeta de plan cuando contiene una insignia o un campo marcado:

```css
@layer components {
  .plan:has(.badge),
  .plan:has(input:checked) {
    border-inline-start-color: var(--accent);
  }
}
```

Úsalo con disciplina de rendimiento: acota siempre el selector izquierdo (`.plan:has(...)`, `.field:has(input:invalid)`) y evita patrones globales como `:root:has(*)` que obligan al motor a reevaluar grandes zonas del documento ante mutaciones del DOM.

:::callout[Regla práctica con @layer]{type="warning"}
Cualquier regla escrita fuera de `@layer` tiene más prioridad que todas las capas declaradas. Si importas resets globales o librerías sin envolverlos en una capa, sobrescribirán tus utilidades y componentes aunque tengan menos especificidad.
:::
