---
title: Resumir datos con GROUP BY
slug: resumir-con-group-by
objective: Calcular totales por grupo con GROUP BY, funciones de agregación y HAVING.
minutes: 45
---

## De mil filas a una respuesta

Las preguntas de negocio rara vez piden filas sueltas: piden **resúmenes**. ¿Cuánto vendió cada cliente? ¿Cuántos pedidos hubo por estado? Para eso existen las **funciones de agregación**:

| Función | Devuelve |
|---|---|
| `COUNT(*)` | Cuántas filas hay |
| `SUM(total)` | La suma de una columna |
| `AVG(total)` | El promedio |
| `MIN` / `MAX` | El menor y el mayor valor |

## GROUP BY: un resumen por grupo

```sql
SELECT cliente, COUNT(*) AS pedidos, SUM(total) AS total
FROM pedidos
GROUP BY cliente;
```

`GROUP BY cliente` junta todas las filas del mismo cliente y calcula las agregaciones **para cada grupo**. La regla de oro: toda columna del `SELECT` que no esté dentro de una agregación debe aparecer en el `GROUP BY`.

## WHERE filtra filas; HAVING filtra grupos

El orden en que la base de datos procesa la consulta explica la diferencia:

1. `FROM`: toma la tabla.
2. `WHERE`: descarta **filas** (por ejemplo, los pedidos no pagados).
3. `GROUP BY`: forma los grupos.
4. `HAVING`: descarta **grupos** (por ejemplo, los clientes con menos de 2 pedidos).
5. `SELECT` y `ORDER BY`: calcula y ordena el resultado.

```sql
SELECT cliente, COUNT(*) AS pedidos, SUM(total) AS total
FROM pedidos
WHERE estado = 'pagado'
GROUP BY cliente
HAVING COUNT(*) >= 2
ORDER BY total DESC, cliente;
```

:::callout[Error clásico]{type="warning"}
Poner `COUNT(*) >= 2` en el `WHERE` no funciona: cuando se evalúa el `WHERE`, los grupos todavía no existen. Las condiciones sobre agregaciones van siempre en `HAVING`.
:::

## Contar bien: tres formas de COUNT

Con esta tabla de pedidos:

| id | cliente | cupon |
|---|---|---|
| 1 | Ana | VERANO |
| 2 | Ana | NULL |
| 3 | Luis | VERANO |
| 4 | Ana | VERANO |

| Expresión | Resultado | Qué cuenta |
|---|---|---|
| `COUNT(*)` | 4 | Filas |
| `COUNT(cupon)` | 3 | Filas donde `cupon` **no es NULL** |
| `COUNT(DISTINCT cliente)` | 2 | Valores distintos (Ana y Luis) |

Elegir mal cambia la respuesta de negocio: «¿cuántos **clientes** compraron?» es `COUNT(DISTINCT cliente)`, no `COUNT(*)`. Lo mismo pasa con `AVG`: ignora los `NULL`, así que el promedio se calcula solo sobre las filas con valor.

En la práctica resumirás los pedidos pagados por cliente. Los datos de prueba cambian en cada envío e incluyen clientes con un solo pedido y pedidos de otros estados.
