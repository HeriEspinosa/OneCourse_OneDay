---
title: Totales acumulados y variaciones entre periodos con SUM OVER y LAG
slug: acumulados-y-comparaciones-temporales
objective: Calcular totales acumulados y variaciones entre periodos con ventanas SUM OVER y LAG en SQL.
minutes: 55
---

## Situación real

Trabajas en el equipo de control financiero de una fintech. Tesorería necesita un estado de movimientos por cuenta que muestre, junto a cada movimiento ordenado cronológicamente, dos métricas críticas: el **saldo acumulado** (*running total*) tras cada movimiento y la **variación respecto al movimiento inmediatamente anterior** de esa misma cuenta.

Resolver esto en SQL clásico con un `SELF JOIN` (`t2.id <= t1.id`) multiplica el coste a `O(n²)`: con 200 000 movimientos el reporte tarda minutos y bloquea recursos. En SQL moderno puedes calcular ambos valores en una sola pasada lineal usando **agregados de ventana con marco (`SUM() OVER (...)`)** y funciones de desplazamiento (**`LAG` / `LEAD`**).

## El concepto

Además de asignar puestos (`ROW_NUMBER`), las funciones de ventana permiten analizar **series ordenadas** sin auto-joins mediante dos familias clave:

1. **Agregados acumulados (`SUM`, `AVG`, `COUNT` sobre un *window frame*):**
   ```sql
   SUM(monto) OVER (
     PARTITION BY cuenta
     ORDER BY id
     ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
   )
   ```
   - `PARTITION BY cuenta` mantiene un acumulado independiente para cada cuenta (al cambiar de cuenta el saldo vuelve a empezar desde cero).
   - `ORDER BY id` define la cronología exacta.
   - `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` especifica el **marco de ventana** (*frame*): suma exactamente desde la primera fila de la partición hasta la fila actual. Declarar `ROWS` (en lugar de confiar en el predeterminado `RANGE`) evita una trampa clásica: con `RANGE`, si dos filas empataran en la columna de ordenación, ambas sumarían el total conjunto en vez de avanzar fila a fila.

2. **Funciones de navegación (`LAG` y `LEAD`):**
   - **`LAG(monto, 1)`** lee el valor de `monto` de la fila **anterior** dentro de la misma partición (y devuelve `NULL` en la primera fila, salvo que pases un tercer argumento por defecto como `LAG(monto, 1, 0)`).
   - **`LEAD(monto, 1)`** lee el valor de la fila **siguiente** (útil para calcular tiempo hasta el próximo evento o próxima fecha de renovación).
   - La variación entre periodos consecutivos es simplemente `monto - LAG(monto) OVER (PARTITION BY cuenta ORDER BY id)`. En el primer periodo de cada cuenta no existe periodo previo, por lo que el resultado honesto y estándar es `NULL`.

## Ejemplo trabajado

Calculemos el saldo acumulado y la variación respecto al movimiento anterior para cada cuenta del libro `movimientos_mensuales`:

```sql
SELECT
  cuenta,
  id,
  monto,
  SUM(monto) OVER (
    PARTITION BY cuenta
    ORDER BY id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS acumulado,
  monto - LAG(monto) OVER (
    PARTITION BY cuenta
    ORDER BY id
  ) AS variacion
FROM movimientos_mensuales
ORDER BY cuenta ASC, id ASC;
```

Sigue los números en un ejemplo concreto:

| `cuenta` | `id` | `monto` | `acumulado` | `variacion` |
| --- | --- | --- | --- | --- |
| `norte` | 1 | `100` | `100` | `NULL` |
| `norte` | 3 | `150` | `250` | `50` |
| `sur` | 2 | `200` | `200` | `NULL` |
| `sur` | 4 | `120` | `320` | `-80` |

Observa cómo `norte` y `sur` permanecen completamente aislados gracias a `PARTITION BY cuenta`: el primer movimiento de `sur` (`id = 2`) arranca en `acumulado = 200` y `variacion = NULL` —jamás resta el movimiento de `norte` aunque `id = 1` sea anterior globalmente. Además, las variaciones negativas (`120 - 200 = -80`) y los montos negativos (reembolsos) se calculan sin ninguna lógica condicional extra.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Olvidar `PARTITION BY cuenta` en `SUM() OVER` o `LAG()` | El acumulado de la segunda cuenta arranca sumando el total de la primera y su primera `variacion` no es `NULL` | Incluye `PARTITION BY cuenta` en **todas** las ventanas que operan por entidad |
| Escribir `SUM(monto) OVER (PARTITION BY cuenta)` sin `ORDER BY` | Todas las filas muestran el gran total de la cuenta en vez del acumulado progresivo | Añade `ORDER BY id` (y el marco `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`) |
| Confiar en el frame por defecto (`RANGE`) cuando hay empates en la fecha u orden | Dos ventas del mismo día muestran el mismo acumulado saltándose el valor intermedio | Declara explícitamente `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` y añade un desempate (`fecha, id`) |
| Poner `LAG(monto, 1, 0)` cuando el negocio quiere distinguir «sin periodo previo» de «periodo previo igual a 0» | El primer mes muestra `+100` de variación falsa como si el mes anterior hubiera facturado `0` | Deja el valor por defecto en `NULL` para el primer registro salvo que el negocio pida explícitamente `0` |
| Calcular medias móviles con `ROWS BETWEEN 3 PRECEDING AND CURRENT ROW` creyendo que son 3 filas | Incluye 3 anteriores **más** la actual (4 filas en total) | Para una media móvil de 3 periodos usa `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` |

## Criterio profesional

Cuando escribas dos o más ventanas idénticas en la misma consulta (`SUM`, `LAG`, `AVG` sobre la misma partición y orden), PostgreSQL permite factorizarlas con la cláusula estándar **`WINDOW w AS (PARTITION BY cuenta ORDER BY id)`** al final del `FROM`/`WHERE` y escribir `SUM(monto) OVER (w ROWS BETWEEN ...)` y `LAG(monto) OVER w`: menos repetición, menos bugs al refactorizar y un único ordenamiento en el plan de ejecución.

Ten cuidado también con **huecos temporales** en series de meses o días: `LAG(ingresos)` siempre mira la **fila anterior existente** en la tabla, no necesariamente «el mes calendario anterior». Si una cuenta no tuvo ventas en febrero, `LAG` sobre marzo leerá enero; cuando los huecos importen para el negocio, genera primero un calendario continuo con `generate_series` y cruza con `LEFT JOIN` antes de aplicar `LAG`.

## Checklist

- [ ] Declaraste `PARTITION BY` y `ORDER BY` de forma consistente en tanto `SUM() OVER` como `LAG()`.
- [ ] Especificaste el marco `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` para acumulados exactos fila a fila.
- [ ] Respetaste `NULL` en el primer registro de cada partición para `LAG` (sin mezclar datos entre cuentas).
- [ ] Validaste el comportamiento con variaciones negativas, reembolsos y cuentas de un solo movimiento.
- [ ] Incluiste `ORDER BY cuenta, id` explícito en el `SELECT` final.

:::callout[Idea clave]{type="key"}
`SUM() OVER (PARTITION BY ... ORDER BY ... ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` y **`LAG()`** resuelven saldos acumulados y variaciones entre periodos en una sola pasada lineal, sin self-joins costosos ni pérdida de detalle.
:::
