---
title: Diseñar una API que no rompa a nadie
slug: disenar-una-api
objective: Tomar decisiones de diseño de una API REST sobre recursos, errores, paginación y versiones sin romper a los clientes existentes.
minutes: 45
---

## Una API es un contrato

Cuando otra aplicación —una app móvil, un socio, otro equipo— integra tu API, cada URL, campo y código de estado se convierte en una **promesa**. Romperla obliga a todos a cambiar su código, a veces sin aviso. Diseñar bien desde el principio es mucho más barato que corregir después.

## Recursos con nombres predecibles

- Sustantivos en plural para colecciones: `/orders`, `/customers/7/orders`.
- El método expresa la acción; la URL, el recurso.
- Filtros y orden en la query: `GET /orders?status=paid&sort=-created_at`.
- Formato consistente de campos (`created_at` en todas partes, no `createdAt` en unos y `fecha` en otros) y fechas en **ISO 8601** con zona horaria: `2026-11-18T10:30:00Z`.

## Errores que se entienden

**RFC 9457** (*Problem Details for HTTP APIs*, 2023) define un formato estándar de error con tipo de contenido `application/problem+json`:

```json
{
  "type": "https://api.tienda.com/errors/out-of-stock",
  "title": "Producto sin existencias",
  "status": 409,
  "detail": "Solo quedan 2 unidades del producto 31.",
  "instance": "/orders/8812"
}
```

Puedes añadir campos propios (por ejemplo, la lista de errores por campo). Nunca devuelvas trazas de la pila ni mensajes internos de la base de datos: ayudan a un atacante.

## Paginación

Devolver una colección entera sin límite tumba al servidor el día que crece. Dos estrategias:

- **Offset** (`?limit=50&offset=100`): sencilla, permite saltar a una página, pero se vuelve lenta con offsets grandes y puede repetir o saltarse filas si se insertan datos entre páginas.
- **Cursor** (`?limit=50&after=eyJpZCI6ODgxMn0`): el servidor devuelve un cursor opaco a la siguiente página. Estable y eficiente con millones de filas; es lo que usan la mayoría de APIs públicas grandes.

## Evolucionar sin romper

**Añadir** un campo opcional o un endpoint nuevo es compatible. **Quitar o renombrar** un campo, cambiar su tipo o volver obligatorio algo opcional **rompe** a los clientes. Para cambios incompatibles se publica una **versión nueva** (`/v2/…` o una cabecera de versión), se mantiene la anterior durante un plazo anunciado y se comunica la retirada; RFC 8594 define la cabecera `Sunset` para indicar la fecha.

:::callout[Sé conservador en lo que envías]{type="tip"}
Los clientes deben ignorar campos que no conocen y los servidores no deben depender de que el cliente envíe campos nuevos. Así ambos pueden evolucionar por separado.
:::

En la práctica revisarás el diseño de la API de pedidos de una tienda antes de que la usen sus socios.
