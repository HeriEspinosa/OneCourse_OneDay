---
title: JavaScript, INP y caché HTTP
slug: javascript-inp-y-cache-http
objective: Diseñar estrategias para reducir tareas largas en el hilo principal y definir cabeceras Cache-Control según el tipo de recurso.
minutes: 45
---

## Anatomía de INP y tareas largas en el hilo principal

Cada interacción del usuario atraviesa tres fases hasta pintar el siguiente fotograma: **input delay** (espera a que el hilo principal quede libre), **processing duration** (ejecución de los manejadores de eventos) y **presentation delay** (cálculo de estilos, layout y pintado). Para mantener **INP ≤ 200 ms** en el p75 móvil, las tres fases juntas no pueden superar ese presupuesto.

El navegador comparte un único hilo principal para ejecutar JavaScript, atender eventos y pintar la interfaz. Toda tarea síncrona superior a **50 ms** es una **Long Task** que bloquea la entrada del usuario. Con la API **Long Animation Frames (LoAF)** en navegadores Chromium puedes atribuir exactamente qué script —propio o de terceros— retrasó el fotograma.

Para mantener el hilo principal receptivo:

- **Trocea trabajo pesado cediendo el hilo:** usa `scheduler.yield()` cuando esté disponible con respaldo en `setTimeout(..., 0)` para permitir que el navegador pinte y atienda toques urgentes entre bloques.
- **Prioriza el feedback visual:** aplica el cambio ligero inmediato (por ejemplo, marcar un filtro activo) y pospón el trabajo secundario con `startTransition` en React o un Web Worker para cómputo puro.
- **Envía menos JavaScript y limita el DOM:** con Server Components en Next.js App Router el código estático nunca viaja al cliente ni requiere hidratación, y mantener el DOM contenido reduce el *presentation delay*.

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

## Caché HTTP: el ahorro que elimina TTFB y red

La petición más rápida es la que nunca sale del dispositivo o se sirve desde un nodo edge cercano. La cabecera `Cache-Control` (RFC 9111) coordina tanto la caché privada del navegador como cachés compartidas (CDN).

| Tipo de recurso | Cabecera recomendada | Efecto práctico |
|---|---|---|
| **JS/CSS/imágenes con hash** (`app.8f3a1c.js`) | `public, max-age=31536000, immutable` | Cero revalidaciones durante un año; el despliegue cambia el nombre del archivo |
| **HTML público o ISR** | `public, max-age=0, s-maxage=60, stale-while-revalidate=300` | El navegador valida frescura; el CDN responde en milisegundos y refresca en segundo plano |
| **API pública de lectura** | `public, max-age=30, stale-while-revalidate=120` | Absorbe picos de tráfico en navegador y edge con baja latencia |
| **Datos privados** (sesión, carrito, checkout) | `private, no-store` | Impide almacenamiento compartido y fugas de datos entre usuarios |

## Antipatrones que rompen despliegues o seguridad

- **✗** Poner `immutable` en `/index.html` o en `bundle.js` sin hash: los clientes quedan atrapados en versiones obsoletas.
- **✗** Marcar respuestas dependientes de cookies como `public` o con `s-maxage`: el CDN puede servir el carrito de un usuario a otro.
- **✓** Separar activos inmutables por hash de contenido, servir HTML público desde CDN con `s-maxage` + `stale-while-revalidate` y blindar toda respuesta personalizada con `private, no-store`.

:::callout[no-cache no significa «no guardar»]{type="info"}
Según RFC 9111, `no-cache` permite almacenar la respuesta pero obliga a revalidarla con el origen (por ejemplo con `ETag` y `304 Not Modified`) antes de reutilizarla. Si la respuesta contiene datos sensibles que nunca deben escribirse en caché, usa siempre `private, no-store`.
:::
