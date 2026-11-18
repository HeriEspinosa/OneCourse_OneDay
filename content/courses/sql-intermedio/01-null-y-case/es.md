---
title: NULL, COALESCE y CASE
slug: null-coalesce-y-case
objective: Calcular columnas derivadas que traten bien los NULL con COALESCE y clasifiquen filas con CASE.
minutes: 45
---

## NULL no es cero ni texto vacío

En SQL, `NULL` significa **valor desconocido o ausente**. No es `0`, no es `''` y no es `false`. Por eso se comporta distinto a cualquier otro valor:

- Cualquier operación aritmética con `NULL` da `NULL`: `3000 + NULL` es `NULL`.
- Cualquier comparación con `NULL` da *desconocido*, ni verdadero ni falso: `bono = NULL` **nunca** encuentra filas.
- Las funciones de agregación (`SUM`, `AVG`, `COUNT(columna)`) **ignoran** los `NULL`; `COUNT(*)` cuenta todas las filas.

Para preguntar por un `NULL` se usa `IS NULL` o `IS NOT NULL`:

```sql
SELECT nombre FROM empleados WHERE bono IS NULL;
```

## COALESCE: un valor por defecto

`COALESCE(a, b, c…)` devuelve el **primer argumento que no sea NULL**. Es la forma estándar de decir «si no hay dato, usa este otro»:

```sql
SELECT nombre, salario + COALESCE(bono, 0) AS ingreso_total
FROM empleados;
```

Sin `COALESCE`, el ingreso total de quien no tiene bono saldría `NULL` y desaparecería de cualquier suma o filtro posterior. Es uno de los errores más frecuentes en reportes reales.

## CASE: clasificar filas

`CASE` es el «si… entonces…» de SQL. Evalúa las condiciones **en orden** y devuelve el resultado de la primera que se cumpla:

```sql
CASE
  WHEN total >= 4000 THEN 'alto'
  WHEN total >= 2800 THEN 'medio'
  ELSE 'base'
END AS nivel
```

Como se evalúa en orden, la segunda condición solo se revisa si la primera falló: no hace falta escribir `total >= 2800 AND total < 4000`. Sin `ELSE`, las filas que no cumplen ninguna condición reciben `NULL`.

:::callout[Repite la expresión, no el alias]{type="warning"}
En PostgreSQL no puedes usar un alias del `SELECT` dentro de otra columna del mismo `SELECT`. Repite la expresión (`salario + COALESCE(bono, 0)`) dentro del `CASE`. En `ORDER BY`, en cambio, sí puedes usar el alias.
:::

En la práctica calcularás el ingreso total y el nivel de cada empleado. Los datos de prueba incluirán bonos ausentes, bonos en cero e ingresos justo en los límites de cada nivel.
