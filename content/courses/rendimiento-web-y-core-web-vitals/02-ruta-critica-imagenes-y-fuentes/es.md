---
title: Ruta crítica, imágenes y fuentes web
slug: ruta-critica-imagenes-y-fuentes
objective: Optimizar la ruta crítica en HTML y CSS con prioridades de descarga, dimensiones explícitas y carga no bloqueante de fuentes.
minutes: 50
---

## Situación real

Lidia mantiene la tienda de Norte Tech, que vende portátiles. La portada suspendía LCP y CLS en móvil: 3,8 s y 0,31. La atribución del RUM mostraba que la imagen principal tardaba 1,4 s en *empezar* a descargarse y que el titular aparecía invisible casi tres segundos.

Al revisar el HTML encontró cuatro causas pequeñas que sumaban mucho. Un *plugin* había añadido `loading="lazy"` a todas las imágenes, incluida la principal. El *script* de analítica, en `<head>`, bloqueaba el parseo. La fuente de marca usaba `font-display: block`. Y el banner de envíos gratis, inyectado tras la carga, empujaba la página hacia abajo. Ninguna requería reescribir la tienda; todas estaban en el HTML y el CSS.

## El concepto

### La ruta crítica y el escáner de precarga

Antes de pintar el primer píxel útil, el navegador descarga el HTML, construye el DOM y el CSSOM y calcula el árbol de renderizado. Toda hoja de estilos en `<head>` bloquea el pintado, y todo `<script>` clásico sin `defer` ni `async` detiene además el parseo del HTML.

Mientras el parser espera, el **escáner de precarga** recorre el HTML buscando recursos para descargarlos en paralelo. Por eso el recurso LCP (casi siempre la imagen principal visible) debe ser una etiqueta `<img>` presente en el HTML inicial, nunca un `background-image` de un CSS externo ni un elemento que JavaScript inyecta tras la hidratación. Lo que el escáner no ve, no se adelanta.

### Prioridades de descarga e imágenes sin saltos

No todas las imágenes compiten igual por el ancho de banda durante el primer segundo:

| Ubicación de la imagen | Atributos recomendados | Qué resuelve |
|---|---|---|
| **Principal / candidata a LCP** (visible al cargar) | `fetchpriority="high"`, sin `loading="lazy"`, con `width` y `height` | Sube la prioridad y reduce el retraso de carga |
| **Catálogo o galería** (más abajo) | `loading="lazy"`, `decoding="async"`, `width` y `height` | Libera ancho de banda inicial |
| **Contenedores** (tarjetas, banners) | `aspect-ratio` o `min-height` en CSS | Reserva el espacio antes de que lleguen los bytes |

Declara siempre `width` y `height` junto a `img { max-width: 100%; height: auto; }`: el navegador calcula la proporción antes de recibir la imagen y reserva el hueco exacto. Sirve **AVIF** o **WebP** con `srcset` y `sizes` para no enviar 2400 px a una pantalla de 390 px.

En Next.js App Router, el componente `<Image>` con `priority` genera estas primitivas. Conocer el HTML resultante te permite auditar qué llega realmente al navegador.

### Fuentes web sin texto invisible ni saltos

Una tipografía mal cargada provoca **FOIT** (texto invisible hasta unos 3 s, que retrasa el LCP de los titulares) o **FOUT** brusco (el cambio de anchura de línea genera CLS).

| Valor de `font-display` | Comportamiento | Cuándo usarlo |
|---|---|---|
| `block` | Oculta el texto hasta ~3 s esperando la fuente | Evitarlo en contenido principal |
| `swap` | Muestra la fuente de respaldo al instante y la sustituye al llegar | Opción segura para titulares y cuerpo con respaldo ajustado |
| `optional` | Usa la fuente web solo si llega en ~100 ms | Máxima estabilidad en redes móviles lentas |

Combina `swap` con archivos **WOFF2** autoalojados (como hace `next/font`), subconjuntos con `unicode-range` y descriptores de métrica (`size-adjust`, `ascent-override`, `descent-override`) que igualan la caja de la fuente de respaldo para que el cambio no mueva el texto.

## Ejemplo trabajado

Lidia aplicó los cambios en orden de impacto, midiendo cada uno en laboratorio con CPU limitada:

```html
<script src="/assets/analytics.js" defer></script>

<img
  class="hero-img"
  src="hero-laptop.avif"
  width="1200"
  height="675"
  fetchpriority="high"
  alt="Portátil Norte Pro 14"
>
```

1. Quitó `loading="lazy"` de la imagen principal y le dio `fetchpriority="high"`. El retraso de carga bajó de 1,4 s a 0,1 s.
2. Añadió `defer` a la analítica: el parseo dejó de detenerse 300 ms.
3. Cambió `font-display: block` por `swap` y ajustó `size-adjust` en la fuente de respaldo: el titular aparecía al instante y sin salto.
4. Reservó `min-height: 72px` para el banner y `aspect-ratio: 3 / 2` para las tarjetas de producto.

Una semana después, el RUM móvil mostraba LCP 2,1 s y CLS 0,03. La conversión móvil subió un 6 % sin tocar el diseño.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| `loading="lazy"` global, incluida la imagen principal | La descarga del LCP espera al diseño | Excluir la candidata a LCP de la carga diferida |
| Cinco imágenes con `fetchpriority="high"` | La prioridad se diluye | Solo la candidata a LCP |
| Imagen principal como `background-image` | El escáner de precarga no la encuentra | `<img>` en el HTML inicial |
| Banner inyectado sin altura reservada | Salto de todo el contenido | `min-height` o un hueco reservado desde el primer render |
| `font-display: block` en titulares | Texto invisible que retrasa LCP | `swap` u `optional` con respaldo ajustado |

## Criterio profesional

Empieza por el recurso LCP: que esté en el HTML, que tenga prioridad alta y que nunca sea diferido. Después elimina lo que bloquea el parseo y reserva espacio para todo lo que llega tarde. Solo entonces compensa comprimir más.

Audita el HTML que sirve producción, no el código fuente: *plugins*, CMS y componentes añaden atributos que nadie ha revisado. Y recuerda que `fetchpriority` es una pista: sirve para decidir entre recursos, no para pedir que todo vaya primero.

## Checklist

- [ ] La imagen candidata a LCP está en el HTML inicial como `<img>`.
- [ ] Tiene `fetchpriority="high"` y no tiene `loading="lazy"`.
- [ ] Todas las imágenes declaran `width` y `height`.
- [ ] Las imágenes que no se ven al cargar usan `loading="lazy"`.
- [ ] Los *scripts* no críticos usan `defer`.
- [ ] Las fuentes usan WOFF2, `swap` u `optional` y respaldo ajustado.
- [ ] Banners y tarjetas reservan espacio con `min-height` o `aspect-ratio`.

:::callout[Idea clave]{type="key"}
La imagen LCP debe cumplir cuatro condiciones a la vez: estar en el HTML inicial, llevar `fetchpriority="high"`, no tener `loading="lazy"` y declarar `width` y `height`. Todo lo demás se reserva o se difiere.
:::
