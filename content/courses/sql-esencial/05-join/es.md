---
title: Combinar tablas con INNER y LEFT JOIN
slug: combinar-tablas-con-join
objective: Combinar tablas relacionadas con INNER JOIN y LEFT JOIN agrupando por clave primaria para conservar filas sin coincidencias.
minutes: 55
---

## Situación real

Trabajas en el área de Customer Success de una empresa de software y retail B2B. Dirección te pide un reporte mensual de **todas** las cuentas registradas (`clientes`) con la cantidad de pedidos **pagados** y el monto total facturado, justamente para contactar a las cuentas inactivas (0 pedidos pagados) antes de que cancelen su suscripción. El primer borrador usa `LEFT JOIN pedidos p ON p.cliente_id = c.id WHERE p.estado = 'pagado'`. Al abrir el reporte faltan 380 clientes sin compras y otros 45 que solo tenían pedidos cancelados: poner un filtro de la tabla derecha en el `WHERE` destruyó silenciosamente el `LEFT JOIN` y ocultó precisamente a los clientes en riesgo.

## El concepto

En una base relacional normalizada los datos no se duplican en una sola tabla gigante: cada entidad vive en su tabla (`clientes`, `pedidos`) y se relaciona mediante **claves primarias** (`clientes.id`) y **claves foráneas** (`pedidos.cliente_id`). La cláusula **`JOIN`** reconstruye esas relaciones al consultar:

- **`INNER JOIN`** (o simplemente `JOIN`): devuelve únicamente los pares de filas que coinciden en ambas tablas. Cualquier cliente sin pedidos desaparece del resultado.
- **`LEFT JOIN`** (o `LEFT OUTER JOIN`): conserva **todas** las filas de la tabla izquierda (`clientes`). Cuando no existe coincidencia en la tabla derecha (`pedidos`), PostgreSQL mantiene al cliente y rellena las columnas de `pedidos` con `NULL`.

Al combinar `LEFT JOIN` con filtros y agregaciones, tres reglas separan una consulta confiable de un fallo silencioso:

1. **Los filtros sobre la tabla derecha van en `ON`, no en `WHERE`:** si escribes `LEFT JOIN pedidos p ON p.cliente_id = c.id AND p.estado = 'pagado'`, el cliente sigue apareciendo aunque solo tenga pedidos cancelados o ninguno. Si pones `WHERE p.estado = 'pagado'`, toda fila con `p.estado IS NULL` queda eliminada y tu `LEFT JOIN` se convierte en `INNER JOIN`.
2. **Cuenta con `COUNT(p.id)`, jamás con `COUNT(*)`:** tras un `LEFT JOIN`, un cliente sin pedidos produce **una** fila con `p.id = NULL`. `COUNT(*)` devolvería `1` (falso); `COUNT(p.id)` ignora el `NULL` y devuelve `0`.
3. **Agrupa siempre por clave primaria (`GROUP BY c.id, c.nombre`):** dos clientes distintos pueden llamarse igual («Ana» en Lima y «Ana» en Quito). Agrupar solo por `c.nombre` mezclaría sus ventas como si fueran una sola persona.

## Ejemplo trabajado

Consideremos estas dos tablas relacionadas:

```sql
CREATE TABLE clientes (
  id     int PRIMARY KEY,
  nombre text NOT NULL,
  ciudad text NOT NULL
);

CREATE TABLE pedidos (
  id         int PRIMARY KEY,
  cliente_id int NOT NULL,
  total      numeric(10,2) NOT NULL,
  estado     text NOT NULL -- 'pagado' | 'cancelado'
);
```

Datos de muestra:

| clientes (`id`, `nombre`, `ciudad`) | pedidos (`id`, `cliente_id`, `total`, `estado`) |
|---|---|
| `(1, 'Ana', 'Lima')` | `(10, 1, 120.00, 'pagado')` |
| `(2, 'Ana', 'Quito')` | `(11, 1, 80.00, 'pagado')` |
| `(3, 'Luis', 'Bogotá')` | `(12, 2, 50.00, 'cancelado')` |
| `(4, 'Marta', 'CDMX')` | `(13, 99, 500.00, 'pagado')` *(huérfano)* |

Observa los cuatro casos reales presentes: Ana `1` tiene 2 pedidos pagados; Ana `2` (homónima) tiene 1 pedido pero cancelado; Luis y Marta no tienen pedidos; y el pedido `13` apunta a un cliente `99` inexistente.

```sql
SELECT
  c.id,
  c.nombre,
  COUNT(p.id) AS pedidos_pagados,
  COALESCE(SUM(p.total), 0) AS total_pagado
FROM clientes c
LEFT JOIN pedidos p
  ON p.cliente_id = c.id
 AND p.estado = 'pagado'
GROUP BY c.id, c.nombre
ORDER BY total_pagado DESC, c.id ASC;
```

Resultado exacto:

| id | nombre | pedidos_pagados | total_pagado |
|---|---|---|---|
| 1 | Ana | 2 | 200.00 |
| 2 | Ana | 0 | 0 |
| 3 | Luis | 0 | 0 |
| 4 | Marta | 0 | 0 |

`COALESCE(SUM(p.total), 0)` convierte el `NULL` de los clientes sin compras en `0`, `COUNT(p.id)` devuelve `0` exacto para las filas sin coincidencia, ambas «Ana» permanecen separadas y el pedido huérfano `99` nunca contamina el listado de clientes.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Filtrar la tabla derecha en `WHERE` tras un `LEFT JOIN` (`WHERE p.estado = 'pagado'`) | El conteo total de filas devueltas es menor que el número de clientes en `clientes` | Mueve la condición de la tabla derecha a la cláusula `ON`: `ON p.cliente_id = c.id AND p.estado = 'pagado'` |
| Usar `COUNT(*)` en un `LEFT JOIN` para contar registros hijos | Clientes sin pedidos aparecen con `1` pedido y total `0` | Usa `COUNT(p.id)` (una columna `NOT NULL` de la tabla derecha) para contar solo coincidencias reales |
| Agrupar únicamente por `c.nombre` | Dos clientes homónimos se fusionan en una fila sumando ambos totales | Agrupa siempre incluyendo la clave primaria: `GROUP BY c.id, c.nombre` |
| Unir dos tablas «uno a muchos» en paralelo (`clientes` + `pedidos` + `devoluciones`) | `SUM(p.total)` se multiplica por el número de devoluciones (*fan-out*) | Agrega cada tabla hija por separado (en subconsultas o CTE) antes de unirlas |
| Omitir alias de tabla cuando ambas tienen columna `id` | PostgreSQL lanza `column reference "id" is ambiguous` | Asigna alias cortos claros (`c`, `p`) y califica toda columna (`c.id`, `p.id`) |

## Criterio profesional

Antes de dar cualquier `JOIN` por terminado, aplica la **auditoría de cardinalidad en tres preguntas**:

1. **¿Cuántas filas espero?** Si quiero una fila por cliente, el resultado de `SELECT COUNT(*)` de mi consulta debe coincidir exactamente con `SELECT COUNT(*) FROM clientes`.
2. **¿Qué ocurre con los ceros?** Verifica un cliente sin pedidos y otro con pedidos excluidos (por ejemplo `cancelado`): ambos deben aparecer con `0` pedidos y `0` en total.
3. **¿Se multiplicó alguna suma?** Compara la suma de `total_pagado` de tu consulta con `SELECT SUM(total) FROM pedidos WHERE estado = 'pagado'` (descontando huérfanos si los hubiera): si tu `JOIN` devuelve un total mayor, tienes una multiplicación de filas (*fan-out*).

Prefiere `LEFT JOIN` sobre `RIGHT JOIN`: leer siempre de izquierda a derecha manteniendo la tabla maestra en `FROM` hace que las consultas con tres o más tablas sean mucho más fáciles de revisar y mantener.

## Checklist

- [ ] Elegí `LEFT JOIN` cuando el requisito exige conservar filas sin coincidencia y `INNER JOIN` solo cuando se requieren pares válidos en ambos lados.
- [ ] Coloqué las condiciones de la tabla derecha dentro de `ON` para no convertir el `LEFT JOIN` en `INNER JOIN`.
- [ ] Conté coincidencias con `COUNT(p.id)` y convertí totales vacíos a cero con `COALESCE(SUM(p.total), 0)`.
- [ ] Agrupé por la clave primaria (`c.id, c.nombre`) para no mezclar registros con nombres repetidos.
- [ ] Calificué todas las columnas con alias de tabla y comprobé que no exista multiplicación de filas.

:::callout[Idea clave]{type="key"}
En un `LEFT JOIN`, los filtros de la tabla derecha pertenecen al `ON`, los conteos usan `COUNT(hija.id)` y las agrupaciones usan siempre la clave primaria: así conservas los ceros reales sin duplicar ni perder clientes.
:::
