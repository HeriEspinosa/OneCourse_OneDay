---
title: Validación en frontera con Zod 4 y errores RFC 9457
slug: validacion-y-errores-rfc9457
objective: Validar datos externos en la frontera de una API con esquemas estrictos y construir respuestas de error RFC 9457.
minutes: 50
---

## Situación real

Tomás mantiene la API de pedidos de una tienda online que vende en México, Estados Unidos y España. Una auditoría de seguridad encuentra dos problemas graves en la misma semana. El primero: el endpoint `POST /v1/orders` copia `req.body` directamente al modelo de base de datos, así que un cliente malicioso que añadió `"discount": 99` al JSON obtuvo un descuento que ninguna regla de negocio autorizaba. El segundo: los errores no siguen ningún formato. Unas rutas devuelven `200` con `{ ok: false }`, otras `500` con la traza completa de PostgreSQL y otras un texto plano.

El equipo móvil se queja de que no puede mostrar mensajes claros al usuario porque cada error tiene una forma distinta, y el equipo de seguridad exige que ninguna respuesta revele nombres de tablas. Tomás necesita una frontera de entrada estricta y un contrato de errores único que clientes, pasarelas y paneles de monitoreo entiendan sin documentación propietaria.

## El concepto

Aunque escribas el backend en TypeScript —incluso ejecutándolo directamente con el *type stripping* nativo, estable desde Node.js 25.2 y disponible en Node.js 26 LTS—, los tipos desaparecen en tiempo de ejecución. Todo lo que entra por HTTP (`req.body`, `req.query`, `req.params`, cabeceras, webhooks y mensajes de colas) es `unknown` hasta que un validador lo comprueba. El principio **parse, don't validate** consiste en transformar esa entrada sin confianza en un objeto tipado y normalizado justo en la capa de entrada, antes de que toque casos de uso o la base de datos.

**Zod 4** es hoy el validador de referencia en el ecosistema TypeScript. Reescribió su núcleo con mejoras de rendimiento notables, unificó el formato de errores, añadió exportación nativa a JSON Schema con `z.toJSONSchema()` para documentar OpenAPI y ofrece `zod/mini` para clientes y funciones *edge* donde cada kilobyte cuenta. La versión 4.5 (agosto de 2026) incorporó compilación de esquemas para rutas calientes y la 4.6 sumó validación de propiedades en instancias de clases y `z.iban()`.

Frente a las claves no declaradas, Zod 4 ofrece tres políticas que debes elegir de forma explícita:

| Política | Comportamiento | Cuándo usarla |
|---|---|---|
| `z.object(...)` (defecto) | Elimina claves desconocidas (*strip*) | Payloads flexibles o clientes antiguos |
| `z.strictObject(...)` | Rechaza cualquier clave extra con un error | Contratos públicos, pagos y permisos |
| `z.looseObject(...)` | Conserva las claves desconocidas | Reenvío de metadatos opacos o webhooks firmados |

En los controladores conviene usar `safeParse()` en lugar de `parse()`: una entrada inválida del cliente es un flujo esperado, no una excepción del servidor.

La segunda mitad del contrato es el error. **RFC 9457** (*Problem Details for HTTP APIs*) sustituye al RFC 7807 y define el tipo `application/problem+json` con estos miembros:

| Miembro | Rol | Ejemplo |
|---|---|---|
| `type` | URI estable de la categoría del error (`about:blank` por defecto) | `https://api.example.com/problems/validation-error` |
| `title` | Resumen corto e invariable para ese `type` | `Validation failed` |
| `status` | Código HTTP, idéntico al de la respuesta | `422` |
| `detail` | Explicación de esta ocurrencia concreta | `2 validation issue(s) found` |
| `instance` | URI de la ocurrencia (ruta o identificador) | `/v1/orders` |
| Extensiones | Campos propios del dominio | `errors: [{ field, code }]` |

La distinción entre códigos es parte del contrato: `400 Bad Request` para JSON mal formado o un tipo raíz incorrecto, y `422 Unprocessable Content` para JSON válido que incumple las reglas del esquema.

## Ejemplo trabajado

Tomás define el esquema del pedido con política estricta y normalización incluida:

```ts
import { z } from 'zod';

const createOrderSchema = z.strictObject({
  customerEmail: z.email().trim().toLowerCase(),
  currency: z.enum(['USD', 'EUR', 'MXN']),
  amountCents: z.int().min(100).max(10_000_000),
});

const parsed = createOrderSchema.safeParse(req.body);
if (!parsed.success) {
  return problem(res, 422, 'validation-error', parsed.error.issues);
}
await orders.create(parsed.data);
```

Ahora el payload del atacante, `{ customerEmail: "ana@shop.mx", currency: "MXN", amountCents: 50, discount: 99 }`, ya no llega al caso de uso. La respuesta es un `422` con `Content-Type: application/problem+json`, `detail: "2 validation issue(s) found"` y dos entradas en `errors`: `amountCents` con código `invalid_amount` (50 está por debajo del mínimo de 100) y `discount` con código `unrecognized_key`.

Para los errores inesperados, Tomás crea un manejador global que responde siempre `500` con `type: "about:blank"`, `title: "Internal Server Error"` y un `detail` genérico, mientras registra la excepción completa en logs estructurados con el `traceparent` de la petición. El equipo móvil mapea cada `type` a un mensaje localizado en español e inglés, y los paneles de monitoreo agrupan los errores por `type` en lugar de por texto libre. En dos semanas, los tickets de soporte por «error desconocido» bajan un 60 %.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| Copiar `req.body` al modelo de base de datos | Asignación masiva (API3:2023 de OWASP API Security) | Esquema estricto y mapeo explícito de campos |
| Confiar en los tipos de TypeScript para datos externos | Los tipos no existen en tiempo de ejecución | Validar con Zod en la frontera |
| Responder `200` con `{ ok: false }` | Proxies, monitoreo y SDKs no detectan el fallo | Código HTTP correcto + `application/problem+json` |
| Devolver `err.stack` o errores SQL en un `500` | Revela tablas, rutas y versiones (A10:2025 de OWASP) | `detail` genérico y traza solo en logs |
| Usar `parse()` y dejar que la excepción burbujee | Errores de cliente acaban como `500` | `safeParse()` y respuesta `422` controlada |
| Cambiar el texto de `title` en cada ocurrencia | Rompe la agrupación y la traducción en clientes | `title` fijo por `type`; lo variable va en `detail` |

## Criterio profesional

La frontera de entrada es el único sitio donde la validación es obligatoria; dentro del dominio trabajas con objetos que ya son confiables. Esto simplifica las capas internas y concentra la seguridad en un punto auditable. Elige la política de claves según el riesgo: `strictObject` para todo lo que toque dinero, permisos o identidades; `object` cuando necesites tolerar clientes antiguos; `looseObject` solo para reenviar datos que no interpretas.

Trata los `type` de RFC 9457 como parte de tu API pública: documéntalos, versiónalos y no los cambies sin aviso, porque los clientes construyen lógica sobre ellos. Genera la documentación OpenAPI desde los mismos esquemas de Zod para que contrato y validación no se desincronicen.

Por último, separa siempre lo que ve el cliente de lo que ve el equipo. El cliente recibe información suficiente para corregir su petición; el equipo recibe la traza completa, correlacionada con `requestId` o `traceparent`. Esa separación es la diferencia entre un error útil y una fuga de información.

## Checklist

- [ ] Toda entrada externa pasa por un esquema en tiempo de ejecución antes del dominio.
- [ ] Uso `strictObject` en contratos de pagos, permisos e identidad.
- [ ] Distingo `400` de `422` y respondo con `application/problem+json`.
- [ ] Los errores `5xx` no exponen trazas ni detalles internos.
- [ ] Cada `type` de error está documentado y tiene un `title` estable.

:::callout[Idea clave]{type="key"}
Parsea en la frontera y responde en un formato estándar: un esquema estricto convierte datos sin confianza en objetos fiables, y RFC 9457 convierte cada fallo en un contrato que clientes y monitoreo entienden sin revelar nada interno.
:::
