---
title: Códigos de estado
slug: codigos-de-estado
objective: Programar un manejador de API que responda cada petición con el código de estado correcto (200, 201, 204, 404, 405, 422).
minutes: 50
---

## El código dice qué pasó

Cada respuesta HTTP empieza con un **código de estado** de tres cifras. El primer dígito es la familia:

- **2xx — éxito:** la petición se entendió y se cumplió.
- **3xx — redirección:** el recurso está en otro sitio o no ha cambiado.
- **4xx — error del cliente:** la petición tiene un problema; repetirla igual no servirá.
- **5xx — error del servidor:** la petición era válida, pero el servidor falló.

Los clientes, los proxies y las herramientas de monitoreo deciden qué hacer **mirando el código**, no el texto del cuerpo. Responder `200` con `{ "error": "no existe" }` rompe reintentos, cachés y alertas.

## Los que usarás todos los días

| Código | Significado | Cuándo |
|---|---|---|
| `200 OK` | Éxito con contenido | GET que devuelve datos |
| `201 Created` | Recurso creado | POST que crea; incluye `Location` con la URL nueva |
| `204 No Content` | Éxito sin cuerpo | DELETE realizado |
| `304 Not Modified` | Tu copia en caché sigue valiendo | GET condicional con `ETag` |
| `400 Bad Request` | Petición mal formada | JSON inválido, parámetro con tipo erróneo |
| `401 Unauthorized` | No sabemos quién eres | Falta el token o caducó |
| `403 Forbidden` | Sabemos quién eres, pero no puedes | Sin permiso sobre ese recurso |
| `404 Not Found` | No existe | Id o ruta desconocidos |
| `405 Method Not Allowed` | El recurso existe, el método no | `PUT` donde solo se admite GET; incluye `Allow` |
| `409 Conflict` | Choca con el estado actual | Correo ya registrado, versión desactualizada |
| `422 Unprocessable Content` | Se entiende, pero los datos no son válidos | Precio negativo, nombre vacío |
| `429 Too Many Requests` | Límite de uso superado | Incluye `Retry-After` |
| `500` / `503` | Fallo interno / servicio no disponible | Excepción no controlada, mantenimiento |

:::callout[401 frente a 403]{type="key"}
`401` significa **no autenticado** («inicia sesión»). `403` significa **no autorizado** («ya sé quién eres y no tienes permiso»). Confundirlos hace que el cliente pida contraseña cuando el problema son los permisos.
:::

## 400 o 422

RFC 9110 define `422` para peticiones bien formadas cuyo **contenido** no se puede procesar. Muchas APIs usan `400` para todo error de validación; lo importante es ser **consistente** y explicar el error en el cuerpo.

En la práctica programarás el manejador de un recurso `/products` en memoria. Se probará con peticiones aleatorias: métodos no permitidos, ids que no existen, rutas desconocidas y datos inválidos.
