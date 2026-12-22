---
title: Pivotes y agregación condicional con CASE y NULLIF
slug: pivotes-y-agregacion-condicional
objective: Construir reportes pivotados y tasas seguras con agregación condicional CASE y NULLIF en SQL.
minutes: 50
---

## Situación real

Finanzas te pide un resumen mensual por región con tres columnas en una sola fila: el monto total de facturas pagadas, el monto de facturas pendientes y la **tasa de cobro** (`pagadas / (pagadas + pendientes)` expresada en porcentaje), excluyendo facturas anuladas del denominador. El analista anterior ejecutó tres consultas separadas, pegó los resultados en una hoja de cálculo y rompió la fórmula cada vez que una región nueva solo tenía facturas anuladas (error `#DIV/0!`).

En SQL profesional puedes calcular todas esas columnas en **un único recorrido de la tabla** combinando **agregación condicional (`SUM(CASE WHEN ...)`)** con **`NULLIF(..., 0)`** para proteger cualquier división por cero.

## El concepto

La **agregación condicional** inserta una expresión `CASE` dentro de una función agregada (`SUM`, `COUNT`, `AVG`) para que cada columna resuma únicamente las filas que cumplen un criterio distinto, manteniendo intacto un único `GROUP BY`:

```sql
SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END) AS total_pagado
```

Así conviertes valores de una columna categórica (`estado`: `'pagada'`, `'pendiente'`, `'anulada'`) en columnas separadas de un reporte **pivotado** —con SQL 100 % estándar que funciona en PostgreSQL, MySQL, SQL Server, BigQuery y Snowflake por igual.

El segundo pilar de cualquier métrica de negocio (tasas de conversión, cobro, retención o margen) es **proteger el denominador contra cero** mediante **`NULLIF(denominador, 0)`**:

- `NULLIF(a, b)` devuelve `NULL` cuando `a = b`, y devuelve `a` en caso contrario.
- Al escribir `numerador / NULLIF(denominador, 0)`, si el denominador es `0`, la división produce `NULL` en lugar de abortar toda la consulta con `ERROR: division by zero`.
- Envolviendo el resultado en `COALESCE(ROUND(..., 1), 0)` decides explícitamente si mostrar `0` o `NULL` cuando no hubo actividad válida.

Por último, en PostgreSQL dividir dos enteros (`1 / 3`) hace **división entera (`0`)**. Multiplicar por un decimal explícito como `100.0 * numerador` o convertir con `::numeric` asegura precisión decimal real antes de redondear con `ROUND(..., 1)`.

## Ejemplo trabajado

Construyamos el tablero de cobranza por región usando SQL estándar con `SUM(CASE WHEN ...)`, `NULLIF` y `COALESCE`:

```sql
SELECT
  region,
  SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END) AS total_pagado,
  SUM(CASE WHEN estado = 'pendiente' THEN monto ELSE 0 END) AS total_pendiente,
  COALESCE(
    ROUND(
      100.0 * SUM(CASE WHEN estado = 'pagada' THEN monto ELSE 0 END)
      / NULLIF(SUM(CASE WHEN estado IN ('pagada', 'pendiente') THEN monto ELSE 0 END), 0),
      1
    ),
    0
  ) AS tasa_cobro_pct
FROM facturas
GROUP BY region
ORDER BY region;
```

Analicemos qué ocurre en los casos difíciles de producción:

1. Si la región `'este'` solo tiene facturas `'anulada'`, tanto `total_pagado` como `total_pendiente` valen `0` gracias al `ELSE 0` (si hubieras omitido `ELSE 0`, `SUM` devolvería `NULL`).
2. El denominador `SUM(CASE WHEN estado IN ('pagada', 'pendiente') ...)` vale `0`, así que `NULLIF(..., 0)` lo convierte en `NULL`, evita el crash `division by zero` y `COALESCE(..., 0)` entrega `0` limpio en `tasa_cobro_pct`.
3. La tabla `facturas` se escanea **una sola vez**, a diferencia de hacer tres `LEFT JOIN` sobre tres subconsultas agregadas por estado.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Dividir directamente sin `NULLIF(..., 0)` | La consulta funciona hoy y explota en producción el día que una región tiene 0 facturas válidas | Envuelve siempre todo denominador calculado con `NULLIF(denominador, 0)` |
| Omitir `ELSE 0` dentro de `SUM(CASE WHEN ...)` | Regiones sin facturas pagadas muestran `NULL` en lugar de `0` y contagian restas o sumas posteriores | Escribe explícitamente `ELSE 0` en `SUM(CASE ...)` (en `COUNT(CASE ...)`, en cambio, sí se usa `ELSE NULL` o se omite) |
| Usar `COUNT(CASE WHEN estado = 'pagada' THEN 1 ELSE 0 END)` | `COUNT` cuenta **todos** los no nulos, incluido el `0`, devolviendo el total de filas | Para contar condicionalmente usa `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` o `COUNT(CASE WHEN ... THEN 1 END)` |
| Multiplicar por `100` entero sobre dos `COUNT` enteros (`100 * pagadas / total`) | La tasa sale truncada sin decimales (`33` en vez de `33.3`) | Multiplica por `100.0` (decimal) o convierte explícitamente a `numeric` antes de dividir |
| Filtrar `WHERE estado != 'anulada'` antes de agrupar cuando el reporte debe incluir todas las regiones | Una región que solo tuvo anulaciones desaparece por completo del reporte | Mantén todas las filas en `FROM` y aplica las condiciones dentro de `SUM(CASE WHEN ...)` |

## Criterio profesional

La agregación condicional es el estándar de oro cuando el número de columnas pivotadas es **fijo y conocido de antemano** (estados de pedido, trimestres Q1–Q4, canales web/móvil/tienda, métricas de embudo). Evita los múltiples `LEFT JOIN` sobre la misma tabla, reduce I/O a un solo escaneo y mantiene el resultado 100 % portable entre motores SQL.

¿Cuándo **no** usar pivotes en SQL? Cuando las columnas de salida son **dinámicas** (por ejemplo, una columna por cada cliente o por cada etiqueta nueva creada hoy): SQL exige conocer el esquema de columnas antes de ejecutar la consulta. En ese escenario devuelve datos en formato largo (`region, mes, monto`) y deja que la capa de BI o la aplicación pivoten la tabla dinámicamente. Además, en PostgreSQL existe la cláusula específica `FILTER (WHERE ...)` —que verás en PostgreSQL avanzado—; dominar `CASE WHEN` primero garantiza que tus consultas funcionen en cualquier base de datos del mercado.

## Checklist

- [ ] Cada columna pivotada usa `SUM(CASE WHEN ... THEN monto ELSE 0 END)` para evitar `NULL` en grupos vacíos.
- [ ] Al contar filas condicionalmente usas `SUM(CASE WHEN ... THEN 1 ELSE 0 END)` o `COUNT(CASE WHEN ... THEN 1 END)`, nunca `COUNT` con `ELSE 0`.
- [ ] Todo denominador está protegido con `NULLIF(..., 0)` para eliminar errores de división por cero.
- [ ] Usas `100.0` (o `::numeric`) para evitar división entera silenciosa antes de `ROUND(..., 1)`.
- [ ] Verificaste el comportamiento cuando un grupo solo tiene filas excluidas del denominador (como facturas anuladas).

:::callout[Idea clave]{type="key"}
Combinar **`SUM(CASE WHEN ...)`** con **`NULLIF(denominador, 0)`** convierte tablas transaccionales en reportes pivotados de una sola pasada, rápidos, portables e inmunes a divisiones por cero.
:::
