---
title: Ruta crítica, imágenes y fuentes web
slug: ruta-critica-imagenes-y-fuentes
objective: Optimizar la ruta crítica en HTML y CSS con prioridades de descarga, dimensiones explícitas y carga no bloqueante de fuentes.
minutes: 50
---

## La ruta crítica y el escáner de precarga

Antes de pintar el primer píxel útil, el navegador descarga el HTML, construye el DOM y el CSSOM, y calcula el árbol de renderizado. Toda hoja de estilos en `<head>` bloquea el pintado; todo `<script>` clásico sin `defer` ni `async` detiene además el parseo del HTML.

Mientras el parser espera, el **preload scanner** recorre el HTML en busca de recursos críticos para descargarlos en paralelo. Por eso el recurso LCP —casi siempre la imagen principal sobre el pliegue— debe declararse como una etiqueta `<img>` descubrible en el HTML inicial, nunca oculta en un `background-image` de un CSS externo ni inyectada tras la hidratación de JavaScript.

## Prioridades de descarga e imágenes sin CLS

No todas las imágenes compiten igual por el ancho de banda durante el primer segundo. Tratarlas con la misma configuración penaliza LCP y desperdicia red:

| Ubicación de la imagen | Atributos recomendados | Qué problema resuelve |
|---|---|---|
| **Hero / candidato LCP** (sobre el pliegue) | `fetchpriority="high"`, sin `loading="lazy"`, `width` y `height` | Eleva la prioridad de descarga y reduce *resource load delay* |
| **Catálogo / galería** (debajo del pliegue) | `loading="lazy"`, `decoding="async"`, `width` y `height` | Libera ancho de banda inicial y decodifica fuera del camino crítico |
| **Slots y contenedores** (tarjetas, banners) | `aspect-ratio` o `min-height` en CSS | Reserva geometría antes de cargar bytes y evita saltos de diseño |

Declara siempre `width` y `height` intrínsecos junto a `img { max-width: 100%; height: auto; }`: el navegador calcula la relación de aspecto antes de recibir el primer byte de la imagen y reserva el hueco exacto, llevando el CLS de imágenes a cero. Sirve formatos **AVIF** o **WebP** con `srcset` y `sizes` para no enviar 2 400 px a una pantalla móvil de 390 px.

```html
<img
  class="hero-img"
  src="hero-1200.avif"
  width="1200"
  height="675"
  fetchpriority="high"
  alt="Portátil ultraligero de la serie Norte"
>
```

En Next.js App Router, `<Image priority>` (o `preload` junto a `fetchPriority="high"`) genera estas primitivas automáticamente; conocer el HTML resultante te permite auditar qué llega realmente al navegador.

## Fuentes web sin texto invisible ni saltos

Una tipografía mal cargada provoca **FOIT** (texto invisible hasta 3 segundos, retrasando LCP de titulares) o **FOUT** brusco (cambio de anchura de línea que dispara CLS).

| Valor de `font-display` | Comportamiento | Cuándo usarlo |
|---|---|---|
| `block` | Oculta el texto hasta ~3 s esperando la fuente | Evitar en contenido principal; bloquea LCP |
| `swap` | Muestra fuente de respaldo al instante y sustituye al llegar | Estándar seguro para titulares y cuerpo con fallback ajustado |
| `optional` | Usa la web font solo si llega en ~100 ms; si no, mantiene respaldo | Máxima estabilidad (CLS = 0) en redes móviles lentas |

Combina `font-display: swap` con archivos **WOFF2** autoalojados (como hace `next/font`), subconjuntos mediante `unicode-range` y descriptores de métrica (`size-adjust`, `ascent-override`, `descent-override`) para igualar la caja de la fuente de respaldo.

## Antipatrones frecuentes

- **✗** Aplicar `loading="lazy"` globalmente a todas las `<img>`, incluida la imagen hero.
- **✗** Marcar cinco imágenes con `fetchpriority="high"`, diluyendo la prioridad real.
- **✗** Inyectar banners promocionales encima del contenido sin `min-height`.
- **✓** Reservar geometría desde el primer render, diferir scripts no críticos con `defer` y priorizar únicamente el candidato LCP.

:::callout[Regla de oro para la imagen LCP]{type="key"}
La imagen LCP debe cumplir cuatro condiciones a la vez: estar presente en el HTML inicial, llevar `fetchpriority="high"`, nunca tener `loading="lazy"` y declarar `width` y `height` explícitos.
:::
