---
title: Filtrar y ordenar con SELECT y WHERE
slug: select-y-where
objective: Filtrar filas con SELECT, WHERE y lógica booleana exacta devolviendo un orden determinista con ORDER BY.
minutes: 50
---

## Situación real

Trabajas como analista de datos en un comercio minorista omnicanal que procesa 45 000 pedidos al mes entre web, aplicación móvil y clientes mayoristas (`b2b`). Finanzas te pide urgentemente el listado de pedidos **pagados** que requieren revisión prioritaria: todos los pedidos pagados con importe **estrictamente mayor que 100** o que pertenezcan al canal **`b2b`** (sin importar el monto). El gerente ejecuta una consulta rápida con `WHERE estado = 'pagado' AND total > 100 OR canal = 'b2b'`, y el reporte se llena de pedidos mayoristas cancelados y pendientes, inflando la previsión de ingresos en un 28 %. Comprender cómo evalúa SQL los filtros booleanos, las fronteras numéricas y el orden determinista evita errores costosos en producción.

## El concepto

En una base de datos relacional como **PostgreSQL**, la información se almacena en **tablas** estructuradas en filas (registros) y columnas tipadas (`int`, `numeric`, `text`, `boolean`). SQL es un lenguaje **declarativo**: no escribes bucles para recorrer filas, sino que defines el conjunto exacto de filas y columnas que deseas obtener y el motor decide el plan de ejecución más eficiente.

Una consulta de selección se evalúa en un orden lógico concreto:

1. **`FROM`**: identifica la tabla origen.
2. **`WHERE`**: conserva únicamente las filas donde la expresión booleana evalúa a verdadero (*true*).
3. **`SELECT`**: proyecta únicamente las columnas solicitadas (evitando `SELECT *` en producción).
4. **`ORDER BY`**: ordena el resultado final; sin esta cláusula, el motor no garantiza ningún orden estable entre ejecuciones.

Dentro de `WHERE`, tres reglas determinan la exactitud del filtro:

- **Precedencia lógica:** `AND` tiene mayor precedencia que `OR` (igual que la multiplicación respecto a la suma). Cuando combinas ambos operadores, los **paréntesis son obligatorios** para expresar tu intención real.
- **Operadores de comparación y frontera:** `>` excluye el límite y `>=` lo incluye; `<>` (o `!=`) niega igualdad; `IN ('web', 'app')` reemplaza múltiples `OR` sobre la misma columna; `ILIKE` (en PostgreSQL) realiza búsqueda de texto insensible a mayúsculas.
- **Desempate determinista en `ORDER BY`:** si ordenas por `total DESC` y dos pedidos tienen el mismo importe, añade siempre una clave única como segundo criterio (`ORDER BY total DESC, id ASC`) para que el orden jamás varíe entre consultas.

## Ejemplo trabajado

Partamos de esta tabla `pedidos` en PostgreSQL:

```sql
CREATE TABLE pedidos (
  id      int PRIMARY KEY,
  cliente text NOT NULL,
  canal   text NOT NULL, -- 'web' | 'app' | 'b2b'
  total   numeric(10,2) NOT NULL,
  estado  text NOT NULL  -- 'pagado' | 'pendiente' | 'cancelado'
);
```

Con cinco filas de ejemplo:

| id | cliente | canal | total | estado |
|---|---|---|---|---|
| 1 | Ana | web | 250.00 | pagado |
| 2 | Luis | b2b | 80.00 | pagado |
| 3 | Marta | b2b | 400.00 | cancelado |
| 4 | Diego | app | 100.00 | pagado |
| 5 | Sofía | web | 250.00 | pagado |

Si escribes `WHERE estado = 'pagado' AND total > 100 OR canal = 'b2b'`, PostgreSQL lo interpreta como `(estado = 'pagado' AND total > 100) OR canal = 'b2b'`, por lo que la fila `3` (Marta, `b2b` pero `cancelado`) entra indebidamente.

La consulta correcta agrupa la disyunción entre paréntesis, respeta el límite estricto `> 100` (excluyendo la fila `4` de 100.00) y desempata las dos filas de `250.00` por `id ASC`:

```sql
SELECT id, cliente, canal, total
FROM pedidos
WHERE estado = 'pagado'
  AND (total > 100 OR canal = 'b2b')
ORDER BY total DESC, id ASC;
```

Resultado exacto:

| id | cliente | canal | total |
|---|---|---|---|
| 1 | Ana | web | 250.00 |
| 5 | Sofía | web | 250.00 |
| 2 | Luis | b2b | 80.00 |

Observa tres verificaciones clave: Marta (`cancelado`) desaparece, Diego (`100.00`) queda fuera por la desigualdad estricta, y Ana (`id = 1`) precede siempre a Sofía (`id = 5`).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Mezclar `AND` y `OR` sin paréntesis en `WHERE` | Aparecen registros con estados prohibidos (por ejemplo `cancelado`) cuando cumplen la rama derecha del `OR` | Encierra siempre cada grupo `OR` entre paréntesis explícitos: `A AND (B OR C)` |
| Confundir `>` con `>=` o `<` con `<=` | Un caso de prueba con valor exactamente en el umbral (como `100.00`) sobra o falta en el resultado | Verifica si el requisito dice «mayor que» (`>`) o «al menos / mayor o igual» (`>=`) |
| Usar comillas dobles `"pagado"` para cadenas de texto | PostgreSQL lanza `column "pagado" does not exist` | Usa comillas simples `'pagado'` para literales de texto; las dobles son solo para identificadores |
| Usar `SELECT *` en consultas de aplicación o reportes | Al añadir una columna nueva a la tabla se rompen integraciones o aumenta innecesariamente la red | Enumera explícitamente solo las columnas necesarias en el orden esperado |
| Omitir criterio de desempate en `ORDER BY` | Dos ejecuciones seguidas invierten filas con el mismo `total` y provocan pruebas intermitentes | Añade la clave primaria al final del `ORDER BY` (por ejemplo, `ORDER BY total DESC, id ASC`) |

## Criterio profesional

En entornos de producción, **cada consulta es un contrato**. Declarar columnas explícitas en `SELECT` protege a tu API y a tus tableros cuando el esquema evoluciona y permite que PostgreSQL aproveche *index-only scans* si existe un índice adecuado.

Cuando tengas más de dos valores alternativos sobre una misma columna, prefiere `canal IN ('web', 'app')` frente a cadenas repetitivas de `OR`: reduce errores de paréntesis y mejora la lectura en revisiones de código. Asimismo, en PostgreSQL ten presente que `=` sobre texto distingue mayúsculas de minúsculas (`'Pagado' <> 'pagado'`), por lo que conviene validar los valores normalizados del catálogo de estados antes de escribir el filtro.

Por último, prueba siempre tus consultas con casos límite construidos a propósito: un valor exactamente igual al umbral, una fila que cumpla la rama `OR` pero falle la condición principal del `AND`, un empate en la columna de ordenamiento y una tabla sin coincidencias.

## Checklist

- [ ] Enumeré explícitamente las columnas requeridas en `SELECT` y en el orden exacto del ticket.
- [ ] Agrupé con paréntesis todas las combinaciones de `AND` y `OR` en `WHERE`.
- [ ] Verifiqué los límites exactos (`>` frente a `>=`) y el uso de comillas simples para literales de texto.
- [ ] Añadí una columna única de desempate (como `id ASC`) al final de `ORDER BY`.
- [ ] Probé la consulta mentalmente contra empates, valores en el umbral y resultados vacíos.

:::callout[Idea clave]{type="key"}
Una consulta profesional nunca deja decisiones al azar: usa paréntesis explícitos al combinar `AND` con `OR`, valida las fronteras numéricas y cierra siempre `ORDER BY` con un criterio de desempate único.
:::
