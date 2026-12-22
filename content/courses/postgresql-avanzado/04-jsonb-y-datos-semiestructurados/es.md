---
title: Consultas y agregaciones sobre JSONB en PostgreSQL
slug: jsonb-y-datos-semiestructurados
objective: Consultar y agregar documentos JSONB en PostgreSQL usando operadores de ruta, contención @> y conversiones.
minutes: 50
---

## Situación real

Operas la plataforma de eventos de pago de un SaaS global. Cada pasarela envía metadatos ligeramente distintos en cada cobro —plan, país, atributos de fraude, etiqueta `verified`— almacenados en una columna `payload jsonb` de la tabla `eventos_pago`. Finanzas te pide un informe diario por `plan` con el total de eventos verificados y la suma de `amount`, pero dos desarrolladores anteriores cometieron errores costosos: uno eligió tipo `json` (texto plano) en lugar de `jsonb` e impidió indexarlo; el otro extrajo `payload->'plan'` (con una sola flecha) en vez de `payload->>'plan'`, obteniendo cadenas con comillas dobles literales (`"pro"`) y rompiendo el cast a `numeric`.

Dominar **`JSONB`**, sus operadores de extracción y contención (`->`, `->>`, `@>`, `?`) y su estrategia de indexación con **GIN** te permite combinar la flexibilidad documental con el rigor relacional de PostgreSQL.

## El concepto

PostgreSQL ofrece dos tipos para datos JSON, pero en producción la regla es inequívoca: **usa casi siempre `jsonb`**, salvo que necesites preservar espacios en blanco o el orden exacto de claves del texto original (auditoría de firma cruda). A diferencia de `json` (que guarda texto y lo vuelve a parsear en cada consulta), **`jsonb` almacena un formato binario descompuesto**, elimina claves duplicadas (gana la última) y soporta índices **GIN** ultrarrápidos.

Los cuatro operadores esenciales para consultar `jsonb` sin sorpresas son:

1. **`->` (devuelve `jsonb`):** navega por clave o índice conservando el tipo JSONB (por ejemplo, `payload->'meta'->'country'`). Si lo usas sobre un texto, devuelve `"pro"` con comillas JSON, **no** `text`.
2. **`->>` (devuelve `text`):** extrae el valor escalar como texto SQL plano (`'pro'`, `'120.50'`), listo para comparar con `=`, agrupar con `GROUP BY` o convertir con `::numeric`, `::int` o `::boolean`.
3. **`@>` (contención de documentos):** `payload @> '{"verified": true}'::jsonb` comprueba si el documento izquierdo contiene la estructura derecha —respetando tipos JSON (booleano `true`, no texto `"true"`) y, sobre todo, **aprovechando directamente índices GIN** (`CREATE INDEX ON eventos_pago USING GIN (payload jsonb_path_ops)`).
4. **`?`, `?|`, `?&` (existencia de claves de primer nivel):** comprueban si una clave existe (o cualquiera/todas de un array de claves), útil para distinguir «clave ausente» de «clave con valor `null`».

Además, PostgreSQL moderno (12–18) incorpora funciones SQL/JSON estándar (`jsonb_path_exists`, `jsonb_path_query_first`, y `JSON_TABLE` desde PostgreSQL 17) para búsquedas de rutas profundas y arrays anidados.

## Ejemplo trabajado

Calculemos los eventos de cobro (`tipo = 'charge'`) verificados (`{"verified": true}`) agrupados por `plan`, manejando payloads incompletos con `COALESCE` y convirtiendo `amount` a `numeric`:

```sql
SELECT
  COALESCE(payload->>'plan', 'sin_plan') AS plan,
  COUNT(*) AS eventos,
  SUM(COALESCE((payload->>'amount')::numeric, 0)) AS total
FROM eventos_pago
WHERE tipo = 'charge'
  AND payload @> '{"verified": true}'::jsonb
GROUP BY COALESCE(payload->>'plan', 'sin_plan')
ORDER BY total DESC, plan ASC;
```

Fíjate en por qué cada operador fue elegido con precisión:

1. `payload @> '{"verified": true}'::jsonb` evita `WHERE (payload->>'verified')::boolean = true` (que fallaría si un evento trajera `"verified": "si"` y no podría usar un índice GIN `jsonb_path_ops`).
2. `payload->>'plan'` extrae texto SQL limpio (`pro`, `enterprise`) sin comillas JSON; si la clave falta o es JSON `null`, devuelve SQL `NULL`, y `COALESCE(..., 'sin_plan')` lo normaliza.
3. `(payload->>'amount')::numeric` convierte primero el nodo a `text` (`->>`) antes de castear a `numeric` —nota que en PostgreSQL `(payload->'amount')::numeric` (con una sola flecha) sí funciona en versiones recientes sobre escalares JSONB numéricos, pero falla si el valor venía entre comillas; extraer con `->>` y proteger con `COALESCE(..., 0)` te deja el contrato claro y consistente.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Elegir columna `json` en lugar de `jsonb` | No puedes crear índices GIN ni usar `@>`, y cada lectura reparsea el texto entero | Usa siempre `jsonb` salvo requisitos legales de conservar el payload byte a byte |
| Confundir `->` con `->>` al comparar o agrupar (`payload->'plan' = 'pro'`) | Error de tipo (`operator does not exist: jsonb = unknown`) o textos con comillas `"pro"` en reportes | Usa `->` solo para pasos intermedios y `->>` en el nodo hoja para obtener `text` |
| Filtrar solo con `(payload->>'verified') = 'true'` sobre 40 millones de filas con índice GIN | `EXPLAIN ANALYZE` ignora el índice GIN y hace `Seq Scan` | Reescribe el predicado con contención `payload @> '{"verified": true}'::jsonb` (o crea un índice B-tree funcional sobre `(payload->>'plan')`) |
| Tratar JSON `null` (`{"plan": null}`) igual que SQL `NULL` usando `payload->'plan' IS NULL` | `payload->'plan'` devuelve el valor JSONB `'null'::jsonb`, que **no** es SQL `NULL`! | Usa `payload->>'plan' IS NULL` (que sí convierte JSON `null` en SQL `NULL`) |
| Meter todo el esquema relacional dentro de un único `payload jsonb` («antipatrón EAV/NoSQL en Postgres») | Pierdes claves foráneas, restricciones `NOT NULL`, estadísticas por columna y consultas simples se vuelven lentas | Modela en columnas relacionales todo lo estable y obligatorio (`id`, `tipo`, `cliente_id`, `creado_en`), y reserva `jsonb` para atributos variables o metadatos de terceros |

## Criterio profesional

Aplica el **diseño híbrido relacional + JSONB**: promueve a columnas SQL nativas cualquier atributo que participe en `JOIN`, restricciones `UNIQUE`/`FOREIGN KEY` o filtros frecuentes de negocio, y deja en `jsonb` los metadatos heterogéneos (payloads de webhooks, configuraciones personalizadas por tenant, atributos de catálogo variables por categoría).

Para indexar `jsonb`, elige entre los dos operadores GIN de PostgreSQL con criterio:
- **`GIN (payload)` (clase por defecto `jsonb_ops`):** soporta `@>`, `?`, `?|`, `?&` y rutas `jsonpath`, pero ocupa más disco.
- **`GIN (payload jsonb_path_ops)`:** soporta únicamente `@>` y consultas `jsonpath` compatibles, pero suele ser **2 a 3 veces más pequeño y más rápido** en contención.
Y si solo consultas una única clave escalar repetidamente (`payload->>'plan'`), un índice B-tree funcional `ON eventos_pago ((payload->>'plan'))` es aún más compacto y soporta `ORDER BY`.

## Checklist

- [ ] Las columnas semiestructuradas usan `jsonb` (no `json`) y las claves fijas críticas viven en columnas relacionales.
- [ ] Usas `->` para navegar objetos internos y `->>` en el valor final para obtener `text` y convertir tipos con seguridad.
- [ ] Prefieres el operador de contención `@>` en filtros que deben aprovechar índices GIN (`jsonb_path_ops`).
- [ ] Proteges claves ausentes o `null` JSON con `COALESCE` tras extraer con `->>`.
- [ ] Evitas convertir `jsonb` en un cajón de sastre sin validación: aplicas `CHECK` de esquema o validación en frontera.

:::callout[Idea clave]{type="key"}
En PostgreSQL, **`jsonb`** brilla como complemento del modelo relacional: navega con `->`, extrae escalares limpios con `->>`, filtra con contención **`@>`** indexable por **GIN** y protege siempre las claves opcionales con `COALESCE`.
:::
