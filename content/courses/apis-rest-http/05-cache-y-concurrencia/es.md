---
title: Caché HTTP y control de concurrencia
slug: cache-http-y-concurrencia
objective: Aplicar Cache-Control, ETags y peticiones condicionales para cachear respuestas y evitar que se pierdan actualizaciones.
minutes: 50
---

## Situación real

El catálogo de la tienda tiene 8 000 productos y la app móvil lo descarga completo, 6 MB, cada vez que se abre, aunque no haya cambiado. Mientras tanto, en el panel de administración, dos personas editan a la vez el mismo producto: la que guarda en segundo lugar sobrescribe sin saberlo los cambios de la primera. Te piden reducir la transferencia y evitar que se pierdan ediciones, usando lo que el propio HTTP ya ofrece.

## El concepto

**Cache-Control: quién puede guardar y cuánto tiempo.** La cabecera `Cache-Control` de la respuesta dice a navegadores, CDN y proxies qué pueden hacer:

| Directiva | Significado |
|---|---|
| `max-age=300` | Se puede reutilizar durante 300 segundos sin preguntar |
| `s-maxage=600` | Lo mismo, solo para cachés compartidas como un CDN |
| `no-cache` | Se puede guardar, pero hay que revalidar antes de cada uso |
| `no-store` | No se guarda en ningún sitio: para datos sensibles |
| `private` | Solo la caché del navegador del usuario, nunca una compartida |
| `stale-while-revalidate=60` | Se puede servir la copia vieja mientras se revalida en segundo plano |

Los datos personales, como el perfil o los pedidos de un usuario, llevan `private` o `no-store`: nunca deben quedar en una caché compartida.

**ETag: la huella de una versión.** El servidor envía en la respuesta una cabecera `ETag`, un identificador de la versión del recurso, por ejemplo `"v3"` o un hash del contenido. Un ETag **fuerte** (`"v3"`) garantiza que el contenido es idéntico byte a byte; uno **débil** (`W/"v3"`) indica que es equivalente aunque pueda variar en detalles como la compresión.

**GET condicional: no descargar lo que no cambió.** El cliente guarda el ETag y en la siguiente petición envía `If-None-Match: "v3"`. Si el recurso sigue igual, el servidor responde **`304 Not Modified`** sin cuerpo; si cambió, responde `200` con la versión nueva y su ETag. Esta comparación es **débil**: basta con que las versiones sean equivalentes.

**Concurrencia optimista: no pisar cambios ajenos.** Para modificar, el cliente envía el ETag que tenía en `If-Match`. El servidor solo aplica el cambio si el recurso sigue en esa versión, con comparación **fuerte**; si alguien lo cambió antes, responde **`412 Precondition Failed`** y el cliente debe recargar y decidir. Si la API exige precondiciones y el cliente no envía `If-Match`, responde **`428 Precondition Required`** (RFC 6585). Así se evita el problema de la **actualización perdida** sin bloquear recursos.

**Las reglas viven en RFC 9110 y RFC 9111.** La primera define las peticiones condicionales y los códigos 304 y 412; la segunda, el funcionamiento de las cachés HTTP. En tu práctica implementarás la evaluación de precondiciones que hace un servidor.

## Ejemplo trabajado

**Paso 1. Catálogo con ETag.** `GET /catalog` devuelve un ETag calculado a partir de la última modificación, con `Cache-Control: max-age=300, stale-while-revalidate=600`.

**Paso 2. App móvil.** La app envía `If-None-Match` con el último ETag. El 95 % de las aperturas recibe `304` y la transferencia media baja de 6 MB a menos de 1 KB.

**Paso 3. CDN.** Las fichas públicas de producto se sirven desde el CDN con `s-maxage`; el perfil y los pedidos llevan `private, no-store`.

**Paso 4. Edición segura.** El panel guarda el ETag al abrir el producto y lo envía en `If-Match` al guardar. Si otra persona guardó antes, la API responde `412` y el panel muestra «Este producto cambió; revisa los cambios antes de guardar».

**Paso 5. Precondición obligatoria.** `PUT`, `PATCH` y `DELETE` sobre productos exigen `If-Match`; sin él, la API responde `428`. Las ediciones perdidas desaparecen.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Sin ETag ni caché | Descargas completas repetidas | ETag y GET condicional |
| Datos personales en caché compartida | Usuarios que ven datos ajenos | `private` o `no-store` |
| Último en guardar gana | Ediciones perdidas | `If-Match` y `412` |
| Comparación débil en escrituras | Cambios aplicados sobre otra versión | Comparación fuerte con `If-Match` |
| `max-age` largo en contenido que cambia | Usuarios con datos viejos | `max-age` corto o `no-cache` |
| ETag que cambia en cada respuesta | Nunca se obtiene un 304 | ETag estable por versión |

## Criterio profesional

- **La respuesta más rápida es la que no se envía.** Un 304 ahorra red, batería y servidor.
- **Clasifica antes de cachear.** Público, privado o sensible deciden las directivas.
- **Optimista antes que bloqueos.** Las precondiciones evitan conflictos sin bloquear a nadie.
- **Explica el conflicto al usuario.** Un 412 bien gestionado es una conversación, no un error críptico.

## Checklist

- [ ] Cada respuesta declara su política de `Cache-Control`.
- [ ] Los datos personales nunca se guardan en cachés compartidas.
- [ ] Los recursos devuelven un ETag estable por versión.
- [ ] Los clientes usan `If-None-Match` y aprovechan el 304.
- [ ] Las escrituras usan `If-Match` y gestionan el 412.
- [ ] La API responde 428 cuando falta una precondición obligatoria.

:::callout[Idea clave]{type="key"}
HTTP ya resuelve dos problemas clásicos: `Cache-Control` y los ETag con `If-None-Match` evitan descargar lo que no cambió, y `If-Match` con `412` evita que un cambio pise a otro. Comparación débil para leer y fuerte para escribir.
:::
