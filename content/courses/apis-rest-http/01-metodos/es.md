---
title: Métodos HTTP e idempotencia
slug: metodos-http-e-idempotencia
objective: Elegir el método HTTP adecuado para cada operación según si es seguro e idempotente, siguiendo RFC 9110.
minutes: 40
---

## Una petición, un verbo

Toda comunicación en la web es una **petición** HTTP y su **respuesta**. La petición dice *qué* quiere hacer (el **método**) sobre *qué* recurso (la **URL**):

```http
GET /orders/42 HTTP/1.1
Host: api.tienda.com
Accept: application/json
```

En una API REST, la URL nombra **recursos** (sustantivos: `/orders`, `/orders/42`) y el método indica la **acción**. Por eso `POST /createOrder` o `GET /deleteOrder?id=42` son señales de mal diseño: el verbo ya está en el método.

## Seguro e idempotente: las dos propiedades clave

La especificación vigente de la semántica de HTTP, **RFC 9110** (2022), define dos propiedades:

- **Seguro:** el método no pretende cambiar nada en el servidor. Se puede repetir, cachear o precargar sin miedo.
- **Idempotente:** repetir la misma petición **una o diez veces** deja el servidor en el mismo estado. Importa porque las redes fallan: si una respuesta no llega, el cliente puede reintentar sin duplicar efectos.

| Método | Uso típico | Seguro | Idempotente |
|---|---|---|---|
| `GET` | Leer un recurso o una colección | Sí | Sí |
| `HEAD` | Como GET, pero solo cabeceras | Sí | Sí |
| `POST` | Crear dentro de una colección, ejecutar una acción | No | **No** |
| `PUT` | Reemplazar el recurso completo en esa URL | No | Sí |
| `PATCH` | Modificar parte de un recurso | No | No garantizado |
| `DELETE` | Eliminar el recurso | No | Sí |

`DELETE /orders/42` dos veces: la primera borra y la segunda encuentra que ya no existe. La **respuesta** puede cambiar (204 y luego 404), pero el **estado** del servidor es el mismo: por eso es idempotente.

## POST y los reintentos peligrosos

Si un `POST /payments` se envía, el servidor cobra y la respuesta se pierde, un reintento automático **cobra dos veces**. Las APIs de pago resuelven esto con una cabecera `Idempotency-Key`: el cliente genera un identificador único por operación y el servidor ignora los duplicados. Es una práctica extendida (Stripe, por ejemplo) y la IETF trabaja en estandarizarla.

:::callout[GET nunca modifica]{type="warning"}
Un enlace `GET /unsubscribe?user=7` que da de baja a alguien es peligroso: los navegadores, los antivirus del correo y los buscadores siguen enlaces GET por su cuenta. Las acciones con efectos van por POST, PUT, PATCH o DELETE.
:::

En la práctica decidirás qué método corresponde a cada operación y predecirás qué pasa al repetir peticiones.
