---
title: Rankings y top-N por grupo con funciones de ventana
slug: funciones-de-ventana
objective: Calcular rankings y selecciones top-N por grupo con ROW_NUMBER, RANK y DENSE_RANK en SQL.
minutes: 55
---

## Situación real

En el cierre trimestral de ventas, la dirección comercial te pide mostrar **exactamente una venta estrella por cada vendedor**: su operación de mayor monto, junto con el `id` de la factura para auditarla en el CRM. Con `GROUP BY vendedor` y `MAX(monto)` obtienes el monto máximo, pero en cuanto intentas añadir `id` al `SELECT`, PostgreSQL te detiene: `GROUP BY` colapsa las filas y destruye el detalle individual de qué transacción específica produjo ese máximo.

Peor aún: si haces un `JOIN` contra `MAX(monto)`, cuando Luis cierra dos ventas empatadas en `300`, aparecen **dos** filas para Luis y el reporte de comisiones le duplica el premio. La herramienta diseñada exactamente para resolver rankings y selecciones top-N por grupo sin colapsar filas son las **funciones de ventana (`ROW_NUMBER`, `RANK`, `DENSE_RANK`)**.

## El concepto

Una **función de ventana (*window function*)** calcula un valor a lo largo de un conjunto de filas relacionadas (**la ventana**, definida con `OVER (...)`) **sin colapsar las filas originales** como hace `GROUP BY`. Cada fila conserva todas sus columnas (`id`, `vendedor`, `monto`) y recibe una columna adicional calculada sobre su partición.

La cláusula `OVER` admite dos piezas fundamentales para rankings:

- **`PARTITION BY columna`:** divide la tabla en grupos independientes (por ejemplo, un ranking separado por cada `vendedor`). Si la omites, toda la tabla forma una sola partición.
- **`ORDER BY criterio`:** ordena las filas dentro de cada partición antes de asignar puestos.

Existen tres funciones de ranking estándar cuya única diferencia es **cómo tratan los empates** (supón montos `300, 300, 150`):

| Función | Puestos para `300, 300, 150` | Cuándo usarla |
| --- | --- | --- |
| **`ROW_NUMBER()`** | `1, 2, 3` | Necesitas **exactamente 1 fila** (o exactamente *N*) por grupo, desempatando con una clave determinista (`id ASC`) |
| **`RANK()`** | `1, 1, 3` | Quieres premiar empates y dejar huecos como en un podio olímpico |
| **`DENSE_RANK()`** | `1, 1, 2` | Quieres «los 3 valores distintos más altos» sin saltarte el puesto 2 tras un empate |

Por el orden lógico de ejecución de SQL (`FROM → WHERE → GROUP BY → HAVING → SELECT/ventanas → ORDER BY`), **no puedes usar `ROW_NUMBER()` directamente en `WHERE`**. El patrón canónico es calcular el puesto dentro de una **CTE (`WITH`)** y filtrar `WHERE puesto = 1` (o `<= 3`) en el `SELECT` externo.

## Ejemplo trabajado

Obtengamos la venta de mayor monto de cada vendedor, desempatando de forma determinista por el menor `id` y ordenando el listado final por `vendedor`:

```sql
WITH ventas_rankeadas AS (
  SELECT
    vendedor,
    id,
    monto,
    ROW_NUMBER() OVER (
      PARTITION BY vendedor
      ORDER BY monto DESC, id ASC
    ) AS puesto
  FROM ventas
)
SELECT
  vendedor,
  id,
  monto
FROM ventas_rankeadas
WHERE puesto = 1
ORDER BY vendedor ASC;
```

Comprueba por qué cada cláusula es indispensable:

1. `PARTITION BY vendedor` reinicia la numeración `1, 2, 3...` para Ana, Luis y Sofía por separado.
2. `ORDER BY monto DESC, id ASC` garantiza que ante dos ventas empatadas en `300` para Luis (`id = 2` e `id = 4`), la fila con `id = 2` reciba siempre `puesto = 1` sin depender del orden físico en disco.
3. Filtrar `WHERE puesto = 1` fuera de la CTE selecciona exactamente una fila por vendedor, y `ORDER BY vendedor ASC` al final garantiza una salida determinista (nunca confíes en el orden implícito de la ventana).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Escribir `WHERE ROW_NUMBER() OVER (...) = 1` en la misma consulta | PostgreSQL lanza `window functions are not allowed in WHERE` | Calcula la ventana dentro de una CTE (`WITH`) y filtra `WHERE puesto = 1` en la consulta externa |
| Omitir el criterio de desempate en `ORDER BY monto DESC` dentro de `ROW_NUMBER()` | El resultado cambia aleatoriamente entre ejecuciones o después de un `VACUUM` | Añade siempre una columna única de desempate (`ORDER BY monto DESC, id ASC`) |
| Usar `RANK()` cuando el negocio pide «exactamente una fila por vendedor» | Dos ventas con el mismo máximo reciben `puesto = 1` y duplican al vendedor en el reporte | Usa `ROW_NUMBER()` con desempate explícito cuando requieras 1 fila exacta por grupo |
| Olvidar `PARTITION BY vendedor` | La consulta devuelve solo 1 fila en toda la tabla en vez de 1 por vendedor | Incluye `PARTITION BY` con la(s) columna(s) que definen cada grupo |
| Asumir que `ORDER BY` dentro de `OVER (...)` ordena el resultado final | Las filas salen en orden inesperado cuando el planificador usa hash o nodos paralelos | Incluye siempre un `ORDER BY` final explícito en el `SELECT` externo |

## Criterio profesional

A la hora de elegir entre `ROW_NUMBER`, `RANK` y `DENSE_RANK`, pregúntale siempre al negocio **qué debe ocurrir ante un empate**:
- Para **deduplicación** («último estado de cada pedido», «mejor venta única por agente») usa siempre **`ROW_NUMBER()`** con clave única de desempate.
- Para **top-3 salarial o de productos** donde todos los empatados merecen reconocimiento, usa **`DENSE_RANK()`** (o `RANK()` si el reglamento exige huecos).

Nota de rendimiento y compatibilidad: PostgreSQL posee además la extensión `DISTINCT ON (vendedor) ... ORDER BY vendedor, monto DESC, id` (que profundizarás en PostgreSQL avanzado) para top-1 muy rápido, pero **`ROW_NUMBER()` en una CTE** es SQL ANSI estándar y además escala sin reescribir nada cuando mañana te pidan «las 3 mejores ventas por vendedor» (`WHERE puesto <= 3`).

## Checklist

- [ ] Elegiste conscientemente entre `ROW_NUMBER`, `RANK` y `DENSE_RANK` según la regla de empates del negocio.
- [ ] Incluiste `PARTITION BY` con la clave de agrupación correcta.
- [ ] Añadiste un criterio determinista de desempate (como `id ASC`) dentro del `ORDER BY` de `ROW_NUMBER()`.
- [ ] Envolviste la función de ventana en una CTE antes de filtrar `WHERE puesto = 1` (o `<= N`).
- [ ] Declaraste un `ORDER BY` final explícito fuera de la CTE.

:::callout[Idea clave]{type="key"}
Las funciones de ventana asignan rankings **por partición sin colapsar filas**: combina `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ..., id)` con una CTE y resolverás cualquier top-N por grupo de forma determinista y portable.
:::
