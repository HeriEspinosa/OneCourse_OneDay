---
title: Lógica NULL, COALESCE y clasificación con CASE
slug: null-y-case
objective: Tratar valores NULL con COALESCE e IS NULL y clasificar filas con expresiones CASE en SQL.
minutes: 50
---

## Situación real

Eres analista de datos en una empresa de tecnología con 450 empleados. Recursos Humanos te pide el reporte anual de compensación total (`salario + bono`) clasificado en tres bandas (`alto`, `medio`, `base`) para planificar revisiones salariales. Escribes `salario + bono` y un `CASE` rápido, exportas el resultado y lo envías.

Una hora después, la directora de compensación detecta un desastre: 140 empleados que no recibieron bono —y tenían `bono = NULL` en la tabla— aparecieron con `ingreso_total = NULL` y cayeron todos en la banda `base` aunque varios ganaran `4500` de salario fijo. El culpable es la **lógica de tres valores de SQL**, donde `NULL` no equivale a cero ni a vacío: significa **valor desconocido**.

## El concepto

En SQL, **`NULL`** representa ausencia de dato o valor desconocido, y se rige por **lógica trivaluada** (*true*, *false*, *unknown*):

1. **Aritmética y concatenación contagiosas:** cualquier operación aritmética con `NULL` produce `NULL`. Por eso `4200 + NULL` no da `4200`, sino `NULL`.
2. **Comparaciones siempre devuelven *unknown*:** `bono = NULL`, `bono != NULL` y `NULL = NULL` nunca son verdaderas; en un `WHERE`, tanto *false* como *unknown* descartan la fila. Para detectar ausencias se usa **`IS NULL`**, **`IS NOT NULL`** o, en PostgreSQL cuando comparas dos columnas potencialmente nulas, **`IS DISTINCT FROM`**.
3. **`COALESCE(a, b, ...)`:** devuelve el **primer argumento distinto de `NULL`**. Escribir `salario + COALESCE(bono, 0)` convierte explícitamente un bono ausente en `0` antes de sumar.
4. **Expresiones `CASE WHEN ... THEN ... ELSE ... END`:** evalúan condiciones **de arriba hacia abajo** y devuelven el resultado de la **primera rama verdadera** (cortocircuito). Si ninguna condición coincide y omites `ELSE`, `CASE` devuelve `NULL` silenciosamente.

En agregaciones, recuerda además una asimetría vital: `SUM`, `AVG`, `MIN`, `MAX` y `COUNT(columna)` **ignoran los `NULL`**, mientras `COUNT(*)` cuenta todas las filas. Eso significa que `AVG(bono)` promedia solo entre quienes tuvieron bono, mientras `AVG(COALESCE(bono, 0))` promedia sobre toda la plantilla.

## Ejemplo trabajado

Calculemos el ingreso total de cada empleado y su banda salarial sin perder a nadie que tenga `bono IS NULL`, ordenando con desempate determinista por `id`:

```sql
SELECT
  id,
  nombre,
  salario + COALESCE(bono, 0) AS ingreso_total,
  CASE
    WHEN salario + COALESCE(bono, 0) >= 4000 THEN 'alto'
    WHEN salario + COALESCE(bono, 0) >= 2800 THEN 'medio'
    ELSE 'base'
  END AS nivel
FROM empleados
ORDER BY ingreso_total DESC, id;
```

Observa tres detalles de calidad profesional en esta consulta:

- El orden de las ramas `WHEN` es **estrictamente descendente** (`>= 4000` antes que `>= 2800`): si hubieras puesto `>= 2800` primero, un empleado con `4500` habría quedado atrapado en `'medio'`.
- Se aplica `COALESCE(bono, 0)` **tanto** en la columna proyectada como dentro del `CASE` (o se calcula una sola vez en una CTE para no repetir la expresión), evitando que `4200 + NULL >= 4000` evalúe a *unknown* y salte directo al `ELSE 'base'`.
- El `ORDER BY ingreso_total DESC, id` garantiza un orden reproducible ante empates; y recuerda que en PostgreSQL `ORDER BY col DESC` coloca los `NULL` primero por defecto, por lo que cuando una columna pueda seguir siendo nula conviene especificar `NULLS LAST`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Filtrar con `WHERE bono = NULL` o `WHERE bono != NULL` | La consulta devuelve 0 filas aunque la tabla tenga registros nulos y no nulos | Usa `WHERE bono IS NULL` o `WHERE bono IS NOT NULL` |
| Sumar columnas nulables sin proteger (`salario + bono`) | Filas con buen salario aparecen con total `NULL` y clasifican en `ELSE` | Envuelve cada columna potencialmente nula con `COALESCE(bono, 0)` |
| Invertir el orden de umbrales en `CASE` (`>= 2800` antes de `>= 4000`) | Ninguna fila llega a `'alto'` aunque supere 4000 | Ordena los umbrales del más restrictivo al menos restrictivo (o escribe rangos cerrados) |
| Omitir `ELSE` en un `CASE` que debería cubrir todos los casos | Aparecen filas con `nivel = NULL` en los dashboards aguas abajo | Declara siempre un `ELSE` explícito (por ejemplo `ELSE 'base'` o `ELSE 'desconocido'`) |
| Usar `NOT IN (SELECT col FROM otra)` cuando la subconsulta puede devolver `NULL` | La consulta externa devuelve 0 filas sin lanzar error | Filtra `WHERE col IS NOT NULL` en la subconsulta o prefiere `NOT EXISTS` |

## Criterio profesional

No rellenes `NULL` con `0` por reflejo automático sin preguntarte **qué significa el `NULL` en el negocio**. En un bono opcional, `NULL` significa «no hubo bono» (`0` para sumar al ingreso total); en cambio, en una encuesta de satisfacción (escala 1 a 5), un `NULL` significa «no respondió»: sustituirlo por `0` desplomaría falsamente el promedio del equipo.

Cuando necesites repetir una expresión compleja con `COALESCE` en varias columnas del `SELECT` y en varios `WHEN` del `CASE`, encapsúlala en una CTE o `LATERAL` (en PostgreSQL) para que la regla de negocio viva en un único sitio. Así reduces la probabilidad de corregir una fórmula en el `SELECT` y olvidarla en el `CASE`.

## Checklist

- [ ] Revisaste qué columnas del esquema admiten `NULL` antes de escribir operaciones aritméticas o filtros.
- [ ] Usas `IS NULL` / `IS NOT NULL` (nunca `= NULL` ni `!= NULL`) en cláusulas `WHERE` y `CASE`.
- [ ] Envolviste con `COALESCE` las columnas nulables antes de sumar, restar o evaluar umbrales.
- [ ] Ordenaste los `WHEN` del `CASE` de mayor a menor especificidad e incluiste un `ELSE` explícito.
- [ ] Verificaste cómo se comportan los empates en `ORDER BY` y el impacto de `NULL` en `AVG` o `COUNT`.

:::callout[Idea clave]{type="key"}
En SQL, `NULL` significa **desconocido**, no cero: trátalo siempre de forma explícita con `IS NULL` y `COALESCE`, y diseña cada `CASE` con umbrales bien ordenados y un `ELSE` claro.
:::
