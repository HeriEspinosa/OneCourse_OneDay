---
title: Métodos HTTP e idempotencia
slug: metodos-http-e-idempotencia
objective: Elegir el método HTTP adecuado para cada operación según si es seguro e idempotente, siguiendo RFC 9110.
minutes: 50
---

## Situación real

La API de pedidos de una tienda tiene rutas como `POST /createOrder` y `GET /deleteOrder?id=42`. El mes pasado, la vista previa de enlaces de una aplicación de mensajería abrió un enlace de borrado y eliminó pedidos reales, y en los cortes de red algunos clientes reintentaron un pago y se les cobró dos veces. Te piden rediseñar las operaciones para que cada una use el método correcto y los reintentos no causen daños.

## El concepto

**Una petición, un verbo.** Toda comunicación en la web es una **petición** HTTP y su **respuesta**. La petición dice *qué* quiere hacer, el **método**, sobre *qué* recurso, la **URL**:

```http
GET /orders/42 HTTP/1.1
Host: api.tienda.com
Accept: application/json
```

En una API REST, la URL nombra **recursos** con sustantivos (`/orders`, `/orders/42`) y el método indica la **acción**. Por eso `POST /createOrder` o `GET /deleteOrder?id=42` son señales de mal diseño: el verbo ya está en el método.

**Seguro e idempotente.** La especificación vigente de la semántica de HTTP, **RFC 9110** (2022), define dos propiedades:

- **Seguro:** el método no pretende cambiar nada en el servidor. Se puede repetir, cachear o precargar sin miedo.
- **Idempotente:** repetir la misma petición una o diez veces deja el servidor en el mismo estado. Importa porque las redes fallan: si una respuesta no llega, el cliente puede reintentar sin duplicar efectos.

| Método | Uso típico | Seguro | Idempotente |
|---|---|---|---|
| `GET` | Leer un recurso o una colección | Sí | Sí |
| `HEAD` | Como GET, pero solo cabeceras | Sí | Sí |
| `OPTIONS` | Consultar qué se permite; lo usa CORS | Sí | Sí |
| `POST` | Crear dentro de una colección o ejecutar una acción | No | **No** |
| `PUT` | Reemplazar el recurso completo en esa URL | No | Sí |
| `PATCH` | Modificar parte de un recurso | No | No garantizado |
| `DELETE` | Eliminar el recurso | No | Sí |

`DELETE /orders/42` dos veces: la primera borra y la segunda encuentra que ya no existe. La **respuesta** puede cambiar (204 y luego 404), pero el **estado** del servidor es el mismo: por eso es idempotente.

**PUT frente a PATCH.** PUT **reemplaza** el recurso completo: un campo que no envías desaparece o vuelve a su valor por defecto. PATCH modifica solo lo que envías. Con **JSON Merge Patch** (RFC 7396, tipo `application/merge-patch+json`), los campos ausentes no se tocan y `null` elimina un campo.

**Acciones que no son CRUD.** Cancelar un pedido cambia su estado: se modela como `PATCH /orders/42` con el estado nuevo o como un `POST` a un subrecurso de acción, por ejemplo `/orders/42/cancellation`. Nunca con GET.

**POST y los reintentos peligrosos.** Si un `POST /payments` se envía, el servidor cobra y la respuesta se pierde, un reintento automático **cobra dos veces**. Las APIs de pago lo resuelven con la cabecera `Idempotency-Key`: el cliente genera un identificador único por operación y el servidor devuelve la respuesta guardada ante un duplicado. Es una práctica extendida y la IETF trabaja en estandarizarla.

**GET nunca modifica.** Los navegadores, los antivirus del correo, los buscadores y las vistas previas de enlaces siguen enlaces GET por su cuenta. Las acciones con efectos van por POST, PUT, PATCH o DELETE.

## Ejemplo trabajado

**Paso 1. Recursos.** Las rutas pasan a `POST /orders`, `GET /orders`, `GET /orders/{id}`, `PATCH /orders/{id}` y `DELETE /orders/{id}`.

**Paso 2. Borrado seguro.** El enlace de borrado desaparece. La interfaz envía un `DELETE` tras una confirmación, y los rastreadores ya no pueden borrar nada.

**Paso 3. Edición parcial.** Cambiar la dirección de entrega usa `PATCH` con Merge Patch, para no tener que reenviar el pedido completo.

**Paso 4. Pagos idempotentes.** `POST /payments` exige `Idempotency-Key`. El servidor guarda la respuesta de cada clave durante 24 horas y responde lo mismo ante un reintento.

**Paso 5. Reintentos automáticos.** El cliente reintenta sin miedo GET, PUT y DELETE, y POST solo con clave de idempotencia. Los cobros duplicados desaparecen.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Verbos en la URL | `/createOrder`, `/getOrders` | Sustantivos y el método adecuado |
| GET con efectos | Enlaces que borran o dan de baja | POST, PATCH o DELETE |
| PUT para cambios parciales | Campos borrados sin querer | PATCH con Merge Patch |
| Reintentar POST sin protección | Cobros o pedidos duplicados | `Idempotency-Key` |
| POST para todo | Sin caché ni semántica | Cada operación con su método |
| Suponer que PATCH es idempotente | Incrementos repetidos | Diseñarlo o protegerlo de forma explícita |

## Criterio profesional

- **El método es un contrato.** Clientes, proxies y cachés toman decisiones a partir de él.
- **Diseña para la red real.** Las respuestas se pierden; los reintentos deben ser seguros.
- **Lo que no es seguro, protégelo.** Claves de idempotencia para POST y confirmación para borrados.
- **Coherencia antes que creatividad.** Seguir RFC 9110 hace que tu API se entienda sin leer la documentación.

## Checklist

- [ ] Las URLs nombran recursos y el método indica la acción.
- [ ] Ningún GET modifica datos.
- [ ] PUT reemplaza y PATCH modifica parcialmente.
- [ ] Las acciones de negocio usan PATCH o un subrecurso con POST.
- [ ] Los POST críticos aceptan `Idempotency-Key`.
- [ ] Los clientes solo reintentan automáticamente operaciones idempotentes.

:::callout[Idea clave]{type="key"}
Cada método HTTP promete algo: GET y HEAD no cambian nada, PUT y DELETE se pueden repetir sin efectos extra y POST no. Elegir bien el método y proteger los POST con claves de idempotencia hace que tu API sea predecible y segura frente a los fallos de red.
:::
