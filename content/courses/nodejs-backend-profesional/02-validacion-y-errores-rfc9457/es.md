---
title: Validación en frontera con Zod 4 y errores RFC 9457
slug: validacion-y-errores-rfc9457
objective: Validar datos externos en la frontera de una API con esquemas estrictos y construir respuestas de error RFC 9457.
minutes: 50
---

## Parsear en la frontera: TypeScript desaparece en ejecución

Aunque escribas tu backend en TypeScript —incluyendo la ejecución directa con *type-stripping* nativo en Node.js 24 y 26—, los tipos se eliminan al correr el programa. Todo lo que entra por HTTP (`req.body`, `req.query`, `req.params`, cabeceras y webhooks) es `unknown` hasta que un validador en tiempo de ejecución lo comprueba.

Aplicar el principio **parse, don't validate** significa convertir la entrada sin confianza en un objeto validado y normalizado justo en la capa de entrada, antes de tocar casos de uso o base de datos. Con esquemas estrictos bloqueas inyección de campos inesperados (*mass assignment*, OWASP A05) y evitas que datos corruptos disparen excepciones no controladas en capas internas (OWASP A10:2025).

## Zod 4 en servicios de producción

**Zod 4** reescribió su núcleo de validación (hasta 14 veces más rápido en cadenas), añadió exportación nativa `.toJSONSchema()` para generar documentación OpenAPI sin dependencias externas, introdujo `@zod/mini` (~1,9 KB comprimido) para clientes o funciones *edge*, unificó el formato de errores e incorporó `z.compile()` (4.5+) para rutas calientes.

En un endpoint HTTP conviene elegir entre tres políticas frente a propiedades no declaradas:

| Política en Zod 4 | Comportamiento | Cuándo usarla |
|---|---|---|
| `z.object(...)` (defecto) | Elimina claves desconocidas (*strip*) | Payloads flexibles o clientes legados |
| `z.strictObject(...)` | Rechaza con error cualquier clave extra | Contratos públicos estrictos y seguridad financiera |
| `z.looseObject(...)` | Conserva claves desconocidas | Reenvío de metadatos opacos o webhooks firmados |

Prefiere `safeParse()` frente a `parse()` en controladores: una entrada inválida del cliente es un flujo esperado, no una excepción del servidor.

```ts
import { z } from 'zod';

const createOrderSchema = z.strictObject({
  customerEmail: z.email().trim().toLowerCase(),
  currency: z.enum(['USD', 'EUR', 'MXN']),
  amountCents: z.int().min(100).max(10_000_000),
});

const parsed = createOrderSchema.safeParse(rawBody);
```

## Errores estandarizados con RFC 9457

**RFC 9457** (*Problem Details for HTTP APIs*) sustituye al obsoleto RFC 7807 y define el tipo MIME `application/problem+json` para que clientes, SDKs y pasarelas interpreten cualquier error sin contratos propietarios.

| Miembro | Rol en RFC 9457 | Ejemplo |
|---|---|---|
| `type` | URI estable que identifica la categoría del error (`"about:blank"` por defecto) | `https://api.example.com/problems/validation-error` |
| `title` | Resumen corto e invariable para ese `type` | `Validation failed` |
| `status` | Código HTTP numérico, idéntico al de la respuesta | `422` |
| `detail` | Explicación legible de esta ocurrencia concreta | `2 validation issue(s) found` |
| `instance` | URI de la ocurrencia específica (ruta o traza) | `/v1/orders` |
| Extensiones | Campos específicos del dominio permitidos por el estándar | `errors: [{ field, code }]` |

## Antipatrones comunes frente al contrato profesional

- `✗` Responder `200 OK` con `{ ok: false, error: "bad input" }`: impide que proxies, monitoreo y clientes HTTP distingan éxitos de fallos.
- `✗` Devolver `err.stack` o errores SQL crudos en un `500`: revela tablas, rutas de disco y versiones de librerías.
- `✓` Distinguir `400 Bad Request` (JSON mal formado o tipo raíz incorrecto) de `422 Unprocessable Content` (JSON válido que viola reglas del esquema), siempre con `Content-Type: application/problem+json`.

:::callout[No filtres detalles internos en errores 5xx]{type="warning"}
Ante un error inesperado `500`, envía un `detail` genérico al cliente y registra la excepción completa únicamente en logs estructurados correlacionados mediante `requestId` o `traceparent`. La gestión deficiente de excepciones ocupa la categoría A10 en OWASP Top 10:2025.
:::
