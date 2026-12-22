---
title: Combinar resultados con UNION y EXCEPT
slug: conjuntos-y-union
objective: Unificar y contrastar conjuntos de resultados compatibles con UNION ALL, UNION y EXCEPT preservando o eliminando duplicados según el caso.
minutes: 50
---

## Situación real

Trabajas como analista en una cadena minorista que heredó dos sistemas de punto de venta: el comercio electrónico escribe en `ventas_web` y las tiendas físicas escriben en `ventas_tienda`. Al cierre del día, tesorería necesita consolidar en un solo listado todas las ventas completadas de ambos canales mostrando el canal (`'web'` o `'tienda'`), el `sku` y el `monto`. Un desarrollador junta las dos consultas con `UNION`. Esa semana se venden en tienda 140 auriculares idénticos al mismo precio (`SKU-104`, `79.90 USD`), pero el reporte consolidado solo muestra **uno**: `UNION` eliminó en silencio 139 ventas legítimas por tener los mismos valores de columna, causando un descuadre de más de 11 000 USD.

## El concepto

Mientras **`JOIN`** combina tablas **horizontalmente** (añade columnas de otra tabla a la misma fila), los **operadores de conjuntos** combinan resultados de dos o más consultas `SELECT` **verticalmente** (apilan o contrastan filas):

| Operador | Qué devuelve | ¿Elimina duplicados? |
|---|---|---|
| **`UNION ALL`** | Todas las filas de la consulta A seguidas de todas las filas de la consulta B | **No** (conserva cada fila tal cual; más rápido) |
| **`UNION`** | Filas de A y B, deduplicando filas exactamente idénticas | **Sí** (ordena o hashea todo el resultado) |
| **`INTERSECT`** | Solo las filas presentes tanto en A como en B | **Sí** (salvo `INTERSECT ALL`) |
| **`EXCEPT`** | Filas presentes en A que **no** aparecen en B (útil para auditorías de faltantes) | **Sí** (salvo `EXCEPT ALL`) |

Para que dos consultas puedan combinarse con un operador de conjuntos deben cumplir tres reglas estructurales en PostgreSQL:

1. **Mismo número de columnas** en cada `SELECT`.
2. **Tipos compatibles por posición** (la columna 1 con la columna 1, la 2 con la 2, etc.).
3. **Nombres de salida y orden final:** los nombres de las columnas resultantes los define el **primer `SELECT`**, y una única cláusula **`ORDER BY`** al final ordena el conjunto combinado completo (no se coloca `ORDER BY` suelto en medio de cada rama).

Además, es buena práctica incluir una columna literal constante (`'web' AS canal` y `'tienda' AS canal`) para rastrear el origen de cada fila tras consolidar.

## Ejemplo trabajado

Supongamos las tablas `ventas_web` y `ventas_tienda`:

```sql
CREATE TABLE ventas_web (
  id     int PRIMARY KEY,
  sku    text NOT NULL,
  monto  numeric(10,2) NOT NULL,
  estado text NOT NULL -- 'completada' | 'cancelada'
);

CREATE TABLE ventas_tienda (
  id     int PRIMARY KEY,
  sku    text NOT NULL,
  monto  numeric(10,2) NOT NULL,
  estado text NOT NULL -- 'completada' | 'devuelta'
);
```

Datos de ejemplo:

| ventas_web (`id`, `sku`, `monto`, `estado`) | ventas_tienda (`id`, `sku`, `monto`, `estado`) |
|---|---|
| `(1, 'SKU-104', 80.00, 'completada')` | `(1, 'SKU-104', 80.00, 'completada')` |
| `(2, 'SKU-200', 150.00, 'cancelada')` | `(2, 'SKU-104', 80.00, 'completada')` |
| `(3, 'SKU-305', 45.00, 'completada')` | `(3, 'SKU-500', 120.00, 'devuelta')` |

Nota que en `ventas_tienda` hay **dos ventas completadas distintas** (`id = 1` e `id = 2`) con el mismo `sku` (`SKU-104`) y el mismo `monto` (`80.00`). Para consolidar el libro diario sin perder ninguna transacción usamos **`UNION ALL`**:

```sql
SELECT 'web' AS canal, sku, monto
FROM ventas_web
WHERE estado = 'completada'
UNION ALL
SELECT 'tienda' AS canal, sku, monto
FROM ventas_tienda
WHERE estado = 'completada'
ORDER BY monto DESC, canal ASC, sku ASC;
```

Resultado exacto:

| canal | sku | monto |
|---|---|---|
| tienda | SKU-104 | 80.00 |
| tienda | SKU-104 | 80.00 |
| web | SKU-104 | 80.00 |
| web | SKU-305 | 45.00 |

Si hubieras escrito `UNION` en vez de `UNION ALL`, las dos filas de `tienda | SKU-104 | 80.00` habrían colapsado en una sola y habrías perdido 80.00 USD del cierre.

En cambio, si marketing preguntara «¿qué SKUs se vendieron en web pero **nunca** en tienda?», usarías **`EXCEPT`**:

```sql
SELECT sku FROM ventas_web WHERE estado = 'completada'
EXCEPT
SELECT sku FROM ventas_tienda WHERE estado = 'completada';
-- Devuelve: SKU-305
```

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar `UNION` por costumbre en consolidaciones transaccionales | Faltan montos en el total diario cuando dos clientes compran el mismo SKU al mismo precio | Usa `UNION ALL` por defecto; reserva `UNION` solo cuando el requisito pida deduplicar explícitamente |
| Escribir `ORDER BY` antes de `UNION ALL` | PostgreSQL devuelve `syntax error at or near "UNION"` | Coloca un único `ORDER BY` al final de toda la consulta combinada usando los alias del primer `SELECT` |
| Aplicar `WHERE` solo en la segunda consulta pensando que filtra todo | Las filas `cancelada` de la primera tabla aparecen mezcladas en el resultado | Recuerda que cada rama `SELECT` es independiente y lleva su propio `WHERE` |
| Desalinear el orden de columnas (`sku, monto` arriba y `monto, sku` abajo) | PostgreSQL lanza error de tipos incompatibles o, si ambos son `text`, mezcla columnas en silencio | Alinea exactamente la posición, el tipo y la semántica de cada columna en todas las ramas |
| Usar `UNION` en vez de `UNION ALL` cuando ya sabes que los conjuntos son disjuntos | Planes de ejecución lentos con nodos `HashAggregate` o `Unique` innecesarios | Si añadiste una etiqueta única por origen y no hay duplicados internos, `UNION ALL` evita ordenar millones de filas |

## Criterio profesional

La regla de oro en ingeniería de datos es: **empieza siempre por `UNION ALL` y justifica cada uso de `UNION`**. `UNION ALL` es tanto más seguro en métricas financieras (jamás destruye transacciones repetidas) como significativamente más rápido, ya que no obliga a PostgreSQL a ordenar o construir una tabla hash en memoria sobre el resultado completo.

¿Cuándo sí elegir `UNION` o `EXCEPT`?
- **`UNION`**: cuando construyes un catálogo maestro de entidades únicas a partir de varias fuentes (por ejemplo, todos los correos suscritos entre newsletter y checkout sin enviar duplicados).
- **`EXCEPT`**: cuando auditas diferencias entre dos tablas o migraciones (por ejemplo, qué SKUs del catálogo activo nunca registraron ventas en el trimestre), manteniendo presente que `EXCEPT` es **asimétrico**: `A EXCEPT B` no es igual que `B EXCEPT A`.

## Checklist

- [ ] Elegí `UNION ALL` para conservar transacciones idénticas y `UNION` solo cuando se requiere deduplicación explícita.
- [ ] Verifiqué que todas las ramas tienen exactamente el mismo número, orden y tipo compatible de columnas.
- [ ] Apliqué el filtro `WHERE` correspondiente en **cada** rama `SELECT` de forma independiente.
- [ ] Añadí una etiqueta constante de origen (`'web' AS canal`, `'tienda' AS canal`) definida en el primer `SELECT`.
- [ ] Coloqué un único `ORDER BY` determinista al final de toda la consulta combinada.

:::callout[Idea clave]{type="key"}
`JOIN` ensancha filas combinando columnas; `UNION ALL`, `UNION` y `EXCEPT` apilan o contrastan conjuntos verticalmente. Usa `UNION ALL` por defecto para no perder filas legítimas ni pagar deduplicaciones innecesarias.
:::
