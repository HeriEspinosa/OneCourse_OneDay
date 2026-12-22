---
title: Posicionamiento y contexto de apilamiento
slug: posicionamiento-y-capas
objective: Posicionar elementos superpuestos y cabeceras fijas con position y contexto de apilamiento.
minutes: 50
---

## Situación real

Acabas de desplegar la página de promociones de un marketplace y QA te devuelve dos bugs visuales críticos en menos de diez minutos. Primero, la etiqueta «-20 %» que debía flotar en la esquina superior derecha de cada tarjeta de producto apareció pegada al borde derecho de la pantalla, tapando el menú principal. Segundo, al hacer scroll, las insignias de los productos pasan **por encima** de la barra superior fija de filtros, haciendo ilegible el buscador.

Alguien intentó apagar el fuego poniendo `z-index: 999999` a la barra sin entender por qué no obedecía. Ambos fallos se resuelven en cinco líneas cuando dominas cómo funcionan `position`, el **bloque contenedor** (*containing block*) y el **contexto de apilamiento** (*stacking context*).

## El concepto

El flujo normal del documento coloca los elementos de bloque uno debajo de otro y los de línea uno al lado del otro. La propiedad **`position`** altera ese comportamiento con cinco valores:

1. **`static` (valor por defecto):** sigue el flujo normal. `top`, `right`, `bottom`, `left` y `z-index` no tienen efecto.
2. **`relative`:** permanece en su espacio original dentro del flujo, pero puede desplazarse ligeramente y, sobre todo, **se convierte en referencia de posicionamiento** para descendientes con `position: absolute`.
3. **`absolute`:** sale del flujo normal (deja de ocupar espacio) y se ubica respecto al **ancestro posicionado más cercano** (cualquier ancestro cuyo `position` sea distinto de `static`). Si no existe ninguno, se referencia al documento inicial.
4. **`fixed`:** sale del flujo y queda anclado al **viewport** (la ventana del navegador) incluso al hacer scroll; típico de modales, barras de cookies o botones flotantes.
5. **`sticky`:** híbrido que ocupa espacio normal en el flujo hasta que el scroll alcanza un umbral (`top: 0`, por ejemplo), momento en el que se queda pegado dentro de los límites de su contenedor padre.

El orden en el eje Z (qué capa tapa a cuál) se controla con **`z-index`**, pero **solo funciona en elementos posicionados** (o hijos directos de Flex/Grid) y únicamente se compara entre hermanos del **mismo contexto de apilamiento**. Propiedades como `position` + `z-index`, `opacity < 1`, `transform` o `isolation: isolate` crean un nuevo contexto de apilamiento aislado: ningún hijo suyo puede «saltar» por encima de un contexto hermano superior, aunque tenga `z-index: 99999`.

## Ejemplo trabajado

Veamos cómo estructurar una barra superior fija (`sticky`) que siempre se mantenga por encima de las tarjetas, junto con una insignia promocional (`absolute`) anclada con precisión a la esquina de cada tarjeta (`relative`):

```css
/* Escala semántica de capas: adiós a los z-index: 99999 */
:root {
  --z-badge: 10;
  --z-header: 20;
  --z-modal: 40;
}

/* 1. Cabecera sticky que permanece visible al hacer scroll */
.topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-header);
  background: #0f172a;
  color: #ffffff;
  padding: 0.75rem 1.25rem;
}

/* 2. La tarjeta actúa como ancla sin alterar el flujo */
.product-card {
  position: relative;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 1rem;
  background: #ffffff;
}

/* 3. La insignia flota en la esquina superior derecha de SU tarjeta */
.badge {
  position: absolute;
  top: 0.75rem;
  right: 0.75rem;
  z-index: var(--z-badge);
  background: #b91c1c;
  color: #ffffff;
  padding: 0.25rem 0.6rem;
  border-radius: 999px;
}

/* 4. Foco visible para acciones dentro de la cabecera */
.topbar a:focus-visible {
  outline: 2px solid #38bdf8;
  outline-offset: 2px;
}
```

Fíjate en la jerarquía: `.product-card` NO declara `z-index`, así que `.badge` (`z-index: 10`) y `.topbar` (`z-index: 20`) compiten en el mismo contexto raíz y la cabecera siempre pasa por encima de las tarjetas al hacer scroll. Si además `.topbar` fuera `position: fixed`, tendrías que compensar su altura con `padding-top` en el `<main>` para no tapar el título inicial; con `position: sticky`, la cabecera ocupa su espacio natural al cargar y no oculta nada.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Usar `position: absolute` sin `position: relative` en el contenedor padre | El badge o tooltip aparece pegado a una esquina de la ventana en lugar de su tarjeta | Añade `position: relative` al contenedor que debe actuar como marco de referencia |
| Declarar `position: sticky` sin `top` (o con `overflow: hidden` en un ancestro) | La cabecera se comporta como `static` y desaparece al hacer scroll | Define al menos un desplazamiento (`top: 0`) y evita `overflow: hidden` en ancestros (usa `overflow: clip` si necesitas recortar) |
| Pelear con `z-index: 999999` porque un elemento no sube | Un modal o menú queda detrás de otro bloque pese a tener `z-index` gigante | Inspecciona qué ancestro creó un contexto de apilamiento (`transform`, `opacity`, `z-index`) y mueve el overlay o ajusta la capa padre |
| Usar `position: absolute` para maquetar columnas de página | Al crecer el texto, los bloques se montan unos encima de otros y rompen móvil | Reserva `position` para superposiciones y cabeceras fijas; usa Flexbox y Grid para la maquetación general |
| Aplicar `z-index` a un elemento con `position: static` | El valor aparece tachado o inactivo en DevTools y el orden visual no cambia | Asigna `position: relative` (o `absolute`/`sticky`/`fixed`) antes de aplicar `z-index` |

## Criterio profesional

Mantén una **escala pequeña y documentada de `z-index`** en variables CSS (`10` badges, `20` cabeceras sticky, `30` menús desplegables, `40` modales, `50` notificaciones toast). Escalar a `9999` es síntoma de un conflicto de contexto de apilamiento sin diagnosticar, no una solución.

Cuando necesites un encabezado persistente, prefiere **`position: sticky`** frente a `fixed` porque conserva el flujo normal y no requiere sincronizar alturas fijas con `padding-top`. Y si una cabecera fija cubre el elemento que recibe el foco de teclado al retroceder con `Shift + Tab` (criterio WCAG 2.2 **2.4.11 Focus Not Obscured**), añade `scroll-padding-top` al elemento `html` con la altura de la cabecera para que el navegador siempre deje espacio libre al elemento enfocado.

## Checklist

- [ ] Todo elemento con `position: absolute` tiene un ancestro explícito con `position: relative` (salvo overlays globales).
- [ ] Todo elemento con `position: sticky` declara su umbral (`top: 0`) y no tiene ancestros con `overflow: hidden`.
- [ ] El orden de capas sigue una escala limpia de `z-index` (por ejemplo `10` / `20` / `30`) sin números arbitrarios como `9999`.
- [ ] El `position` se usa para capas, insignias y cabeceras fijas, nunca para sustituir Flexbox o Grid.
- [ ] Comprobaste al hacer scroll y navegar con teclado que la cabecera fija no oculta controles ni texto esencial.

:::callout[Idea clave]{type="key"}
`position: absolute` siempre busca al **ancestro posicionado más cercano** y `z-index` solo compite dentro del **mismo contexto de apilamiento**: ancla con `relative`, pega cabeceras con `sticky` y mantén una escala sobria de capas.
:::
