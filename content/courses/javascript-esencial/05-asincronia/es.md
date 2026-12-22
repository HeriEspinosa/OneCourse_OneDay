---
title: Asincronía con fetch, async/await y Promise.all
slug: asincronia
objective: Ejecutar peticiones HTTP con fetch, async/await y Promise.all controlando errores y tiempos de espera.
minutes: 55
---

## Situación real

Al cargar el panel principal de una aplicación financiera, la página necesita tres datos independientes: el perfil del cliente (250 ms), sus últimas facturas (350 ms) y sus alertas activas (200 ms). El código actual encadena tres `await` uno detrás de otro —sumando 800 ms de espera innecesaria—, no comprueba `res.ok` cuando el backend responde un error `404` o `500`, y carece de timeout: si el servicio de alertas se queda colgado, el spinner gira indefinidamente hasta que el usuario cierra la pestaña.

Dominar cómo ejecuta JavaScript las tareas asíncronas, cómo concurren las promesas y cómo cancelar peticiones con `AbortSignal.timeout` marca la diferencia entre una interfaz lenta y frágil y una aplicación lista para producción.

## El concepto

JavaScript corre sobre un **único hilo principal** coordinado por el **Event Loop**. Para no congelar la pantalla mientras espera red o disco, las operaciones lentas devuelven una **`Promise`** que pasa de *pending* a *fulfilled* (con valor) o *rejected* (con error).

El orden de ejecución del Event Loop obedece una jerarquía estricta:

1. **Código síncrono** en la pila de llamadas (*call stack*).
2. **Cola de microtareas (*microtasks*):** continuaciones de promesas (`.then`, reanudación tras `await`). Se vacían **todas** antes de pasar al siguiente paso.
3. **Cola de macrotareas (*macrotasks*):** temporizadores (`setTimeout`) y eventos del navegador. Por eso una promesa resuelta siempre corre antes que `setTimeout(..., 0)`.

Sobre esta base, cuatro reglas gobiernan el uso profesional de `async/await` y `fetch`:

- **Toda función `async` devuelve siempre una `Promise`:** incluso si haces `return 42`, quien llama recibe una promesa resuelta con `42` y debe esperarla con `await`.
- **`fetch` solo rechaza por fallo de red o aborto:** una respuesta HTTP `404` o `500` es una respuesta válida del servidor, así que la promesa se **resuelve**. Comprobar `if (!res.ok)` (códigos 200–299) es obligatorio antes de leer `await res.json()`.
- **Concurrencia real con `Promise.all` y `Promise.allSettled`:** lanzar `await a(); await b();` serializa dos llamadas independientes (tarda `a + b`). Con `await Promise.all([a(), b()])` ambas parten al instante y el tiempo total se aproxima a `max(a, b)`. Si necesitas que un fallo parcial no aborte el resto de paneles, usa `Promise.allSettled`.
- **Límites de tiempo con `AbortSignal.timeout(ms)`:** cancela automáticamente una petición colgada tras `ms` milisegundos, evitando peticiones zombi y spinners eternos.

## Ejemplo trabajado

Veamos cómo cargar en paralelo el perfil y las facturas con verificación HTTP, timeout de 5 segundos y manejo limpio de errores:

```js
async function fetchJson(url, timeoutMs = 5000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
  });

  if (!res.ok) {
    throw new Error(`HTTP ${res.status} al consultar ${url}`);
  }

  return res.json();
}

async function loadDashboard(accountId) {
  try {
    // Ambas peticiones arrancan en paralelo: latencia ≈ max(t1, t2)
    const [profile, invoices] = await Promise.all([
      fetchJson(`/api/accounts/${accountId}`),
      fetchJson(`/api/accounts/${accountId}/invoices`),
    ]);

    return { ok: true, profile, invoices };
  } catch (error) {
    return {
      ok: false,
      message: error.name === 'TimeoutError'
        ? 'El servidor tardó demasiado en responder.'
        : 'No pudimos cargar el panel en este momento.',
    };
  }
}
```

Observa tres detalles de nivel producción:

1. `fetchJson` comprueba `!res.ok` antes de llamar a `res.json()`, evitando el error confuso de intentar parsear una página HTML de error 502 como JSON.
2. `AbortSignal.timeout(timeoutMs)` (estándar en navegadores y Node.js 18+) aborta la conexión si supera el umbral, lanzando un error con `name === 'TimeoutError'`.
3. `Promise.all` dispara ambas peticiones de inmediato; si además existiera un tercer widget opcional (como recomendaciones), podrías usar `Promise.allSettled` para renderizar el panel aunque el widget secundario falle.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Olvidar `if (!res.ok)` con `fetch` | Un 404 o 500 entra al bloque `try` y falla luego en `res.json()` con `SyntaxError` | Comprueba siempre `if (!res.ok) throw new Error(res.status)` antes de leer el cuerpo |
| Encadenar `await` en peticiones independientes (efecto cascada) | En la pestaña Network, la segunda petición solo empieza cuando acaba la primera | Dispara peticiones independientes con `Promise.all` o `Promise.allSettled` |
| Usar `array.forEach(async (id) => { await save(id); })` | El código siguiente se ejecuta antes de que termine el primer guardado y los errores quedan sin capturar | Usa `for...of` con `await` (si debe ser secuencial) o `await Promise.all(ids.map(save))` (si es paralelo) |
| Olvidar `await` al llamar a una función `async` | Obtienes `Promise { <pending> }` en lugar de los datos y `try/catch` no captura rechazos | Añade `await` o devuelve la promesa explícitamente al llamador |
| Hacer `fetch` sin timeout ni `AbortController` | Si un servicio externo cuelga, la interfaz queda bloqueada indefinidamente | Pasa `signal: AbortSignal.timeout(ms)` en las opciones de `fetch` |

## Criterio profesional

Elige el combinador de promesas según la política de fallo de tu producto:

- **`Promise.all`:** todo o nada (si falla una petición obligatoria, aborta y muestra error).
- **`Promise.allSettled`:** tolerancia a fallos parciales (un dashboard con cuatro widgets donde tres pueden mostrarse aunque uno falle).
- **`Promise.race`:** carrera contra otro evento (por ejemplo, responder con el primer espejo disponible o cancelar).

Si necesitas lanzar 500 peticiones sobre un array de IDs, **no** hagas `Promise.all(ids.map(fetchItem))` sin límite de concurrencia: saturarás el navegador o activarás el rate limit `429` del servidor. Procesa por lotes controlados (por ejemplo, de 5 a 10 peticiones simultáneas) o usa un endpoint batch en el backend.

## Checklist

- [ ] Verificas siempre `res.ok` tras `await fetch(...)` antes de invocar `res.json()`.
- [ ] Paralelizas peticiones independientes con `Promise.all` o `Promise.allSettled` en lugar de `await` en cascada.
- [ ] Evitas `forEach(async ...)` y eliges `for...of` (secuencial) o `Promise.all(items.map(...))` (paralelo).
- [ ] Proteges tus llamadas externas con `AbortSignal.timeout` y capturas fallos con `try/catch`.
- [ ] Comprendes el orden del Event Loop: código síncrono → microtareas (promesas) → macrotareas (`setTimeout`).

:::callout[Idea clave]{type="key"}
`fetch` no rechaza errores HTTP `4xx/5xx`, `forEach` no espera promesas y dos `await` seguidos suman latencias: valida `res.ok`, paraleliza con `Promise.all` y fija siempre un `AbortSignal.timeout`.
:::
