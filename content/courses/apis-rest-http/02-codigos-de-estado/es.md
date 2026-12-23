---
title: Códigos de estado
slug: codigos-de-estado
objective: Programar un manejador de API que responda cada petición con el código de estado correcto (200, 201, 204, 404, 405, 422).
minutes: 50
---

## Situación real

La API de productos de una tienda responde `200` a todo. Cuando un producto no se crea porque falta el precio, devuelve `200` con `{ "ok": false }`, y la app móvil muestra «Guardado». El sistema de monitorización no ve ningún error, la caché del CDN guarda respuestas de error como si fueran válidas y los reintentos automáticos no saben cuándo repetir. Te piden que cada respuesta diga, con su código, qué pasó realmente.

## El concepto

**El código dice qué pasó.** Cada respuesta HTTP empieza con un **código de estado** de tres cifras. El primer dígito es la familia:

- **2xx, éxito:** la petición se entendió y se cumplió.
- **3xx, redirección:** el recurso está en otro sitio o no ha cambiado.
- **4xx, error del cliente:** la petición tiene un problema; repetirla igual no servirá.
- **5xx, error del servidor:** la petición era válida, pero el servidor falló; reintentar más tarde puede funcionar.

Los clientes, los proxies, las cachés y las herramientas de monitorización deciden qué hacer **mirando el código**, no el texto del cuerpo. Responder `200` con `{ "error": "no existe" }` rompe los reintentos, las cachés y las alertas.

**Los que usarás todos los días:**

| Código | Significado | Cuándo |
|---|---|---|
| `200 OK` | Éxito con contenido | GET que devuelve datos |
| `201 Created` | Recurso creado | POST que crea; incluye `Location` con la URL nueva |
| `204 No Content` | Éxito sin cuerpo | DELETE realizado |
| `304 Not Modified` | Tu copia en caché sigue valiendo | GET condicional con `ETag` |
| `400 Bad Request` | Petición mal formada | JSON inválido, tipo erróneo |
| `401 Unauthorized` | No sabemos quién eres | Falta el token o caducó |
| `403 Forbidden` | Sabemos quién eres, pero no puedes | Sin permiso sobre ese recurso |
| `404 Not Found` | No existe | Id o ruta desconocidos |
| `405 Method Not Allowed` | El recurso existe, el método no | Incluye la cabecera `Allow` |
| `409 Conflict` | Choca con el estado actual | Correo ya registrado |
| `422 Unprocessable Content` | Se entiende, pero los datos no son válidos | Precio negativo, nombre vacío |
| `429 Too Many Requests` | Límite de uso superado | Incluye `Retry-After` |
| `500` / `503` | Fallo interno o servicio no disponible | Excepción no controlada, mantenimiento |

**401 frente a 403.** `401` significa **no autenticado**: «identifícate», y va acompañado de la cabecera `WWW-Authenticate`. `403` significa **no autorizado**: «ya sé quién eres y no tienes permiso». Confundirlos hace que el cliente pida la contraseña cuando el problema son los permisos. Cuando revelar que un recurso existe sería una fuga de información, se responde `404` en lugar de `403`.

**400 o 422.** RFC 9110 define `422` para peticiones bien formadas cuyo **contenido** no se puede procesar. Muchas APIs usan `400` para todo error de validación; lo importante es ser **consistente** y explicar el error en el cuerpo, idealmente con el formato estándar `application/problem+json`.

**4xx o 5xx, una decisión con consecuencias.** Los errores 4xx son culpa del cliente y no deben disparar alertas de guardia; los 5xx son culpa del servidor y sí. Si una validación que falla responde 500, el equipo de guardia recibe alertas falsas y deja de prestarles atención.

## Ejemplo trabajado

**Paso 1. Inventario.** Se revisan los caminos del manejador de `/products`: listar, crear, leer, borrar, métodos no admitidos y rutas desconocidas.

**Paso 2. Éxitos.** Listar y leer responden `200`; crear responde `201` con el producto nuevo; borrar responde `204` sin cuerpo.

**Paso 3. Errores del cliente.** Un id que no existe o una ruta desconocida dan `404`; un `PUT` donde no se admite da `405`; un precio negativo o un nombre vacío dan `422`.

**Paso 4. Errores del servidor.** Las excepciones no controladas responden `500` con un mensaje genérico, sin trazas.

**Paso 5. Resultado.** La app muestra el error real al usuario, la monitorización detecta los 5xx al instante y el CDN deja de guardar errores como respuestas válidas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `200` para todo | Errores invisibles en la monitorización | El código que corresponde a cada caso |
| `500` para validaciones | Alertas de guardia falsas | `400` o `422` |
| Confundir 401 y 403 | Piden contraseña por falta de permisos | 401 sin identidad, 403 sin permiso |
| `201` sin `Location` | El cliente no sabe dónde está lo creado | Cabecera con la URL nueva |
| `405` sin `Allow` | El cliente no sabe qué métodos usar | Cabecera con los métodos admitidos |
| `204` con cuerpo | Clientes que fallan al leerlo | Cuerpo vacío |

## Criterio profesional

- **El código es para las máquinas; el cuerpo, para las personas.** Ambos deben decir lo mismo.
- **Distingue culpa del cliente y del servidor.** De eso dependen las alertas y los reintentos.
- **Sé consistente.** Elige 400 o 422 para validaciones y aplícalo en toda la API.
- **Prueba cada camino.** Los errores también son parte del contrato y merecen pruebas.

## Checklist

- [ ] Cada respuesta usa el código de su familia correcta.
- [ ] Las creaciones responden 201 con `Location`.
- [ ] Los borrados responden 204 sin cuerpo.
- [ ] Los errores de validación usan 400 o 422 de forma consistente.
- [ ] 401 y 403 se usan según identidad y permiso.
- [ ] Los errores 5xx no exponen detalles internos.

:::callout[Idea clave]{type="key"}
El código de estado es lo primero que leen clientes, cachés y monitorización: 2xx para éxito, 4xx cuando el problema es de la petición y 5xx cuando falla el servidor. Elegirlo bien hace que los reintentos, las alertas y las cachés funcionen sin que nadie lea el cuerpo.
:::
