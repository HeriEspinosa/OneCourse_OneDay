---
title: JavaScript, INP y caché HTTP
slug: javascript-inp-y-cache-http
objective: Diseñar estrategias para reducir tareas largas en el hilo principal y definir cabeceras Cache-Control según el tipo de recurso.
minutes: 50
---

## Situación real

Tomás trabaja en Mercalia, un *marketplace* de segunda mano. Los vendedores se quejaban de que el panel de filtros «se congelaba»: al marcar una categoría, la casilla tardaba casi un segundo en aparecer marcada. El INP móvil en el p75 era de 620 ms.

La misma semana, un despliegue dejó a parte de los usuarios con una versión antigua de la aplicación durante horas, y alguien propuso «poner `no-store` en todo» para evitarlo. Tomás tenía delante dos problemas que parecían distintos (un hilo principal saturado y una caché mal configurada) y una causa común: nadie había decidido qué trabajo debía hacerse en cada momento ni qué podía guardarse y durante cuánto tiempo.

## El concepto

### Anatomía de INP y tareas largas

Cada interacción atraviesa tres fases hasta pintar el siguiente fotograma: **retraso de entrada** (espera a que el hilo principal quede libre), **procesamiento** (ejecución de los manejadores de eventos) y **retraso de presentación** (estilos, diseño y pintado). Para un **INP ≤ 200 ms** en el p75 móvil, las tres juntas no pueden superar ese presupuesto.

El navegador usa un único hilo principal para ejecutar JavaScript, atender eventos y pintar. Toda tarea de más de **50 ms** es una **tarea larga** que bloquea la respuesta. La API **Long Animation Frames (LoAF)** de Chromium permite atribuir qué *script*, propio o de terceros, retrasó el fotograma.

Para mantener el hilo receptivo:

- **Trocea el trabajo pesado cediendo el hilo:** usa `scheduler.yield()` cuando exista y `setTimeout(..., 0)` como respaldo, para que el navegador pinte y atienda toques entre bloques.
- **Da primero la respuesta visual:** aplica el cambio ligero (marcar el filtro) y pospón lo secundario con `startTransition` en React o con un Web Worker si es cálculo puro.
- **Envía menos JavaScript y limita el DOM:** con Server Components el código estático no viaja al cliente ni se hidrata, y un DOM contenido reduce el retraso de presentación.

```js
async function yieldToMain() {
  if (globalThis.scheduler?.yield) return globalThis.scheduler.yield();
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function applyBulkFilters(items, renderChunk) {
  for (let i = 0; i < items.length; i += 50) {
    renderChunk(items.slice(i, i + 50));
    await yieldToMain();
  }
}
```

### Caché HTTP: la petición más rápida es la que no se hace

La cabecera `Cache-Control` (RFC 9111) coordina la caché privada del navegador y las cachés compartidas, como un CDN.

| Tipo de recurso | Cabecera recomendada | Efecto práctico |
|---|---|---|
| **JS, CSS o imágenes con hash** (`app.8f3a1c.js`) | `public, max-age=31536000, immutable` | Sin revalidaciones durante un año; cada despliegue cambia el nombre |
| **HTML público** | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | El navegador revalida; el CDN responde al instante y refresca en segundo plano |
| **API pública de lectura** | `public, max-age=30, stale-while-revalidate=120` | Absorbe picos con baja latencia |
| **Datos privados** (sesión, carrito, pago) | `private, no-store` | Impide el almacenamiento compartido y las fugas entre usuarios |

`no-cache` no significa «no guardar»: permite almacenar, pero obliga a revalidar con el origen (por ejemplo con `ETag` y `304 Not Modified`) antes de reutilizar.

## Ejemplo trabajado

Tomás grabó una traza con la CPU limitada 4× al marcar un filtro. El manejador de clic recalculaba y volvía a pintar 1200 tarjetas en una sola tarea de 540 ms. La atribución LoAF señalaba además un *script* de chat de 90 ms que se ejecutaba en el mismo fotograma.

Primero marcó la casilla y mostró el contador de resultados de inmediato. Después movió el filtrado a `startTransition` y pintó la lista en bloques de 50 cediendo el hilo entre ellos. Por último cargó el chat solo al pulsar su botón. El INP p75 bajó a 170 ms.

Para la caché, revisó por qué los usuarios veían versiones antiguas: el `index.html` llevaba `max-age=86400`, así que los navegadores no pedían el nuevo HTML que apuntaba a los nuevos *bundles*. La solución no era `no-store` en todo, sino la tabla anterior: HTML con `max-age=0` y `s-maxage`, activos con hash e `immutable`, y `private, no-store` solo en carrito y mensajes.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Hacer todo el trabajo en el manejador de clic | Tarea larga e INP alto | Respuesta visual primero; el resto, troceado o en transición |
| `immutable` en `index.html` o en archivos sin hash | Usuarios atrapados en versiones antiguas | `immutable` solo con hash de contenido |
| `public` o `s-maxage` en respuestas que dependen de *cookies* | El CDN sirve datos de un usuario a otro | `private, no-store` en todo lo personalizado |
| `no-store` en todo «por seguridad» | Más latencia, más carga en el origen y peor uso de la caché atrás/adelante | Decidir por tipo de recurso |
| Cargar *widgets* de terceros al inicio | Tareas largas ajenas en cada interacción | Fachada ligera que carga al pulsar |

## Criterio profesional

Ante un INP alto, identifica qué fase domina antes de tocar código: un retraso de entrada alto apunta a tareas largas ajenas a la interacción; un procesamiento alto, a tu manejador; una presentación alta, a un DOM grande o a estilos costosos.

En caché, la pregunta no es «¿cacheo o no?», sino «¿quién puede guardar esto y cuánto tiempo puede estar desactualizado?». La privacidad manda sobre el rendimiento: si hay duda sobre si una respuesta es personalizada, trátala como privada.

## Checklist

- [ ] Sé qué fase de INP domina en mis interacciones lentas.
- [ ] Ninguna interacción frecuente ejecuta tareas de más de 50 ms.
- [ ] Doy la respuesta visual antes del trabajo pesado.
- [ ] Los activos llevan hash de contenido e `immutable`.
- [ ] El HTML se revalida en el navegador y se cachea en el CDN.
- [ ] Todo lo personalizado usa `private, no-store`.

:::callout[Idea clave]{type="key"}
INP mejora cuando el hilo principal queda libre para responder: cede el hilo y da la respuesta visual primero. La caché mejora cuando cada recurso tiene la política que corresponde a su naturaleza: inmutable con hash, revalidado si es HTML y privado si es personal.
:::
