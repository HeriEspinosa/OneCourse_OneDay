---
title: Diseñar una API que no rompa a nadie
slug: disenar-una-api
objective: Tomar decisiones de diseño de una API REST sobre recursos, errores, paginación y versiones sin romper a los clientes existentes.
minutes: 50
---

## Situación real

Mañana tres socios empiezan a integrar la API de pedidos de una tienda. El borrador mezcla verbos en las URLs, responde `200` a los errores, devuelve todos los pedidos sin paginar y no dice nada sobre cómo evolucionará. Lo que se apruebe hoy será difícil de cambiar: cada socio escribirá código contra este diseño. Te toca revisarlo como si fuera un contrato, porque lo es.

## El concepto

**Una API es un contrato.** Cuando otra aplicación integra tu API, cada URL, campo y código de estado se convierte en una **promesa**. Romperla obliga a todos a cambiar su código, a veces sin aviso. Diseñar bien desde el principio es mucho más barato que corregir después.

**Recursos con nombres predecibles:**

- Sustantivos en plural para colecciones: `/orders`, `/customers/7/orders`.
- El método expresa la acción; la URL, el recurso.
- Filtros y orden en la consulta: `GET /orders?status=paid&sort=-created_at`.
- Un formato de campos consistente (`created_at` en todas partes) y fechas en **ISO 8601** con zona horaria: `2026-11-18T10:30:00Z`.
- Importes con su moneda, por ejemplo `{ "value": "19.90", "currency": "EUR" }`, nunca un número suelto que nadie sabe interpretar.

**Errores que se entienden.** **RFC 9457** (*Problem Details for HTTP APIs*, 2023) define un formato estándar con tipo de contenido `application/problem+json`:

```json
{
  "type": "https://api.tienda.com/errors/out-of-stock",
  "title": "Producto sin existencias",
  "status": 409,
  "detail": "Solo quedan 2 unidades del producto 31.",
  "instance": "/orders/8812"
}
```

Se pueden añadir campos propios, como la lista de errores por campo en una validación. Nunca se devuelven trazas ni mensajes internos de la base de datos.

**Paginación.** Devolver una colección entera sin límite tumba al servidor el día que crece:

- **Offset** (`?limit=50&offset=100`): sencilla y permite saltar a una página, pero se vuelve lenta con offsets grandes y puede repetir o saltarse filas si se insertan datos entre páginas.
- **Cursor** (`?limit=50&after=eyJpZCI6ODgxMn0`): el servidor devuelve un cursor opaco a la siguiente página. Es estable y eficiente con millones de filas, y es lo que usan la mayoría de APIs públicas grandes.

En ambos casos se fija un límite por defecto y un máximo.

**Reintentos y límites.** Un diseño profesional acepta `Idempotency-Key` en las creaciones y documenta límites de uso por cliente, con `429` y `Retry-After` al superarlos.

**Evolucionar sin romper.** **Añadir** un campo opcional o un endpoint nuevo es compatible. **Quitar o renombrar** un campo, cambiar su tipo o volver obligatorio algo opcional **rompe** a los clientes. Para retirar algo se marca como obsoleto, se envían las cabeceras `Deprecation` (RFC 9745) y `Sunset` (RFC 8594) con la fecha de retirada, se avisa a los clientes y se retira en una **versión mayor**, por ejemplo `/v2/…`, manteniendo la anterior durante un plazo anunciado.

**Sé conservador en lo que envías.** Los clientes deben ignorar los campos que no conocen y los servidores no deben depender de que el cliente envíe campos nuevos. Así ambos pueden evolucionar por separado.

## Ejemplo trabajado

**Paso 1. Recursos.** `POST /createOrder` y compañía pasan a `POST /orders`, `GET /orders` y `GET /orders/{id}`.

**Paso 2. Errores.** Todas las respuestas de error usan problem+json con el código de estado correcto; las validaciones devuelven `422` con la lista de campos inválidos.

**Paso 3. Paginación.** `GET /orders` usa cursor, con 50 elementos por defecto y 200 como máximo.

**Paso 4. Robustez.** `POST /orders` acepta `Idempotency-Key`, y cada socio tiene un límite documentado de 100 peticiones por segundo.

**Paso 5. Evolución.** Cuando negocio pide un campo `amount` con moneda, se añade junto a `total`, que se marca como obsoleto con fecha de retirada. Ningún socio se rompe.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Verbos en las URLs | `/getOrders`, `/createOrder` | Recursos y métodos HTTP |
| Formatos inconsistentes | `createdAt`, `fecha` y `created_at` mezclados | Una convención para toda la API |
| Errores con `200` | Clientes que no detectan fallos | Código correcto y problem+json |
| Colecciones sin límite | Respuestas cada vez más lentas | Paginación con límite máximo |
| Renombrar campos en caliente | Socios rotos en producción | Añadir, marcar como obsoleto y retirar |
| Fechas sin zona horaria | Pedidos con horas equivocadas | ISO 8601 con zona |

## Criterio profesional

- **Diseña para el cliente.** La API se juzga por lo fácil que es integrarla.
- **Lo público es para siempre.** Cada campo publicado tendrá alguien que dependa de él.
- **Evoluciona añadiendo.** Las versiones mayores son el último recurso, no la herramienta habitual.
- **Escribe el contrato antes del código.** Un documento OpenAPI revisado evita la mayoría de estos errores.

## Checklist

- [ ] Las URLs son recursos con nombres predecibles.
- [ ] Los campos y las fechas siguen una convención única.
- [ ] Los errores usan problem+json con el código correcto.
- [ ] Las colecciones están paginadas con un límite máximo.
- [ ] Las creaciones aceptan claves de idempotencia y hay límites documentados.
- [ ] Existe un proceso para marcar como obsoleto y retirar con fecha.

:::callout[Idea clave]{type="key"}
Una API pública es un contrato: recursos predecibles, errores estándar, paginación desde el primer día y evolución añadiendo en lugar de modificando. Lo que se retira se anuncia con fecha y se elimina solo en una versión mayor.
:::
