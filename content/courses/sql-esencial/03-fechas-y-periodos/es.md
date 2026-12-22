---
title: Filtrar periodos y fechas en SQL
slug: fechas-y-periodos
objective: Filtrar registros por periodos exactos con rangos semiabiertos y funciones de fecha de PostgreSQL sin perder registros límite.
minutes: 50
---

## Situación real

Trabajas como analista en una empresa SaaS que emite miles de facturas automáticas con marca de tiempo (`timestamp`) a lo largo del mes. El 1 de abril contabilidad cierra el primer trimestre (Q1 2026) y descubre que faltan 184 000 USD respecto al cobro bancario. Al auditar la consulta del reporte encuentras `WHERE emitida_en BETWEEN '2026-01-01' AND '2026-03-31'`. El problema es clásico: en PostgreSQL, `'2026-03-31'` sin hora se interpreta como las **00:00:00** de ese día, de modo que todas las facturas emitidas el 31 de marzo entre las 00:00:01 y las 23:59:59 desaparecieron en silencio del cierre trimestral.

## El concepto

Las fechas y marcas de tiempo en PostgreSQL distinguen dos tipos principales: **`date`** (solo año-mes-día, sin hora) y **`timestamp`** / **`timestamptz`** (fecha con hora y precisión de microsegundos). La regla de oro profesional para filtrar cualquier periodo —funcione sobre `date` o sobre `timestamp`— es usar un **rango semiabierto**:

```sql
WHERE emitida_en >= '2026-01-01'
  AND emitida_en <  '2026-04-01'
```

Un rango semiabierto `[inicio, fin)` incluye el instante exacto de apertura (`>= '2026-01-01 00:00:00'`) y excluye el primer instante del periodo siguiente (`< '2026-04-01 00:00:00'`). Tiene cuatro ventajas decisivas frente a `BETWEEN` y frente a envolver columnas en funciones:

1. **No pierde los últimos registros del último día:** captura `2026-03-31 23:59:59.999999` con total exactitud sin depender de cuántos decimales de segundo guarde la base.
2. **Evita meses bisiestos o de 28/30/31 días:** el límite superior de febrero siempre es `< '2026-03-01'`, nunca tienes que recordar si el año es bisiesto.
3. **Permite periodos contiguos sin solapamiento:** Q1 termina en `< '2026-04-01'` y Q2 empieza en `>= '2026-04-01'`; ningún registro se cuenta dos veces ni cae en el vacío.
4. **Mantiene usable el índice (*sargable*):** a diferencia de `WHERE EXTRACT(YEAR FROM emitida_en) = 2026` o `WHERE emitida_en::date BETWEEN ...`, dejar la columna limpia a la izquierda del operador permite a PostgreSQL recorrer un índice B-tree directamente.

Para formatear o derivar columnas de salida (ya en `SELECT`, nunca bloqueando el índice en `WHERE`), PostgreSQL ofrece `TO_CHAR(emitida_en, 'YYYY-MM')`, `DATE_TRUNC('month', emitida_en)` y `EXTRACT(MONTH FROM emitida_en)`.

## Ejemplo trabajado

Supongamos la tabla `facturas` de una plataforma de suscripciones:

```sql
CREATE TABLE facturas (
  id         int PRIMARY KEY,
  cliente    text NOT NULL,
  emitida_en timestamp NOT NULL,
  total      numeric(10,2) NOT NULL,
  estado     text NOT NULL -- 'emitida' | 'borrador' | 'anulada'
);
```

Observa estas seis filas alrededor de los bordes de Q1 2026:

| id | cliente | emitida_en | total | estado | ¿Entra en Q1 2026? |
|---|---|---|---|---|---|
| 1 | Alfa SA | 2025-12-31 23:59:59 | 500.00 | emitida | No (Q4 2025) |
| 2 | Beta SRL | 2026-01-01 00:00:00 | 320.00 | emitida | Sí (inicio exacto) |
| 3 | Gamma SA | 2026-02-14 11:30:00 | 450.00 | anulada | No (estado anulada) |
| 4 | Delta Co | 2026-03-31 00:00:00 | 210.00 | emitida | Sí |
| 5 | Épsilon | 2026-03-31 22:45:00 | 890.00 | emitida | Sí (se perdería con `BETWEEN`) |
| 6 | Zeta SA | 2026-04-01 00:00:00 | 600.00 | emitida | No (Q2 2026) |

La consulta que obtiene el detalle de facturas emitidas en Q1 2026 con su mes en formato `YYYY-MM`, ordenadas cronológicamente con desempate por `id`:

```sql
SELECT id, cliente, TO_CHAR(emitida_en, 'YYYY-MM') AS mes, total
FROM facturas
WHERE estado = 'emitida'
  AND emitida_en >= '2026-01-01'
  AND emitida_en < '2026-04-01'
ORDER BY emitida_en ASC, id ASC;
```

Resultado exacto:

| id | cliente | mes | total |
|---|---|---|---|
| 2 | Beta SRL | 2026-01 | 320.00 |
| 4 | Delta Co | 2026-03 | 210.00 |
| 5 | Épsilon | 2026-03 | 890.00 |

Si alguien hubiera usado `BETWEEN '2026-01-01' AND '2026-03-31'`, la fila `5` (890.00 USD del 31 de marzo por la noche) habría desaparecido.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar `BETWEEN '2026-01-01' AND '2026-03-31'` sobre un `timestamp` | Faltan todas las filas del último día después de las `00:00:00` | Sustituye por rango semiabierto: `>= '2026-01-01' AND < '2026-04-01'` |
| Usar `<= '2026-03-31 23:59:59'` como límite superior | Se pierden registros con microsegundos (`23:59:59.450000`) en PostgreSQL | Usa siempre límite estricto menor al primer día del periodo siguiente (`< '2026-04-01'`) |
| Filtrar con `WHERE TO_CHAR(emitida_en, 'YYYY-MM') = '2026-03'` o `EXTRACT(...)` | La consulta hace un escaneo secuencial completo ignorando el índice sobre `emitida_en` | Deja la columna sin funciones en `WHERE` usando `>=` y `<`; usa `TO_CHAR` solo en `SELECT` |
| Escribir formatos ambiguos como `'04/01/2026'` | Según la configuración regional (`DateStyle`), el motor interpreta 4 de enero o 1 de abril | Usa siempre el estándar ISO 8601 (`'YYYY-MM-DD'` o `'YYYY-MM-DD HH:MI:SS'`) |
| Usar `<= '2026-04-01'` en Q1 y `>= '2026-04-01'` en Q2 | Las facturas emitidas exactamente a medianoche del 1 de abril se duplican en ambos trimestres | Mantén siempre `[inicio, fin)` consistente en todos los reportes |

## Criterio profesional

Incluso cuando una columna hoy es de tipo `date`, escribir tus filtros como **rangos semiabiertos (`>= inicio AND < fin_siguiente`)** protege tus consultas frente a futuras migraciones de `date` a `timestamp` sin romper una sola línea de SQL.

Cuando trabajes con usuarios distribuidos en múltiples husos horarios, almacena los eventos en **`timestamptz`** (UTC internamente) y define explícitamente en qué zona horaria cierra el día contable antes de calcular los límites del rango (por ejemplo, medianoche en `America/Mexico_City` convertida a UTC). Mezclar fechas locales sin zona con marcas UTC desplaza las ventas nocturnas al día equivocado.

Por último, recuerda la regla de rendimiento: **funciones en `SELECT` para presentar; comparaciones limpias sobre la columna en `WHERE` para filtrar**. Así tus consultas escalan de miles a cientos de millones de filas sin reescritura.

## Checklist

- [ ] Utilicé el formato ISO 8601 (`'YYYY-MM-DD'`) en todos los literales de fecha.
- [ ] Expresé el filtro temporal como rango semiabierto (`>= inicio AND < inicio_periodo_siguiente`).
- [ ] Evité envolver la columna de fecha en `TO_CHAR`, `EXTRACT` o `::date` dentro del `WHERE`.
- [ ] Verifiqué los bordes exactos: último segundo del periodo anterior, primer segundo del periodo actual, último segundo del periodo actual y primer segundo del siguiente.
- [ ] Incluí un criterio de desempate único en `ORDER BY` ante marcas de tiempo idénticas.

:::callout[Idea clave]{type="key"}
En SQL, los periodos se filtran siempre con rangos semiabiertos (`>= inicio` y `< fin_siguiente`) y fechas ISO 8601: así nunca pierdes registros del último día ni inutilizas los índices.
:::
