---
title: Arquitectura dbt v2/Fusion y capas ELT
slug: arquitectura-dbt-y-capas
objective: Estructurar proyectos ELT en dbt v2/Fusion seleccionando la capa, dependencia y materialización adecuada para cada modelo.
minutes: 50
---

## Situación real

Nuria lidera la ingeniería de datos de una cadena de supermercados. La analítica dependía de 140 procedimientos almacenados que se ejecutaban cada noche en un orden que solo conocía una persona. El mapeo de los estados de pedido del ERP («P», «PG», «CAN») estaba copiado en once procedimientos distintos, y cuando el ERP añadió el estado «DEV», tres informes lo trataron como pagado y ocho lo ignoraron.

La dirección aprobó migrar a dbt. La tentación era traducir cada procedimiento a un modelo y acabar cuanto antes. Nuria sabía que así solo cambiaría de herramienta el mismo desorden. Antes de escribir una línea, definió dónde debía vivir cada tipo de lógica.

## El concepto

### Del ETL al ELT gobernado con dbt

En un *pipeline* **ELT**, las herramientas de ingesta cargan los datos crudos en el *warehouse* sin transformarlos. **dbt** se encarga de la transformación ejecutando SQL versionado en Git: cada archivo `.sql` define un modelo (`SELECT`) que dbt materializa como vista o tabla en el orden de su grafo de dependencias (**DAG**).

### dbt v1 y dbt v2

Desde septiembre de 2026, dbt es un único motor con dos versiones. **dbt v1** es dbt Core, la implementación en Python. **dbt v2**, la antigua Fusion, es una reescritura completa en **Rust**, ya de disponibilidad general, que analiza proyectos grandes hasta diez veces más rápido. Ambas mantienen la licencia **Apache 2.0**.

La diferencia práctica de dbt v2 es que **comprende el SQL**: lo analiza antes de enviarlo al *warehouse* y detecta columnas inexistentes, tipos incompatibles y referencias rotas sin gastar cómputo ni esperar a que falle la ejecución. Esto acelera el desarrollo, pero no sustituye a las pruebas de datos.

### Las tres capas del proyecto

| Capa | Prefijo | Función | Entrada permitida | Materialización típica |
|---|---|---|---|---|
| **Staging** | `stg_` | Limpieza 1:1 por tabla de origen: nombres, tipos y zonas horarias | Solo `source()` | `view` |
| **Intermediate** | `int_` | Uniones complejas, deduplicación y preagregaciones reutilizables | Solo `ref()` | `ephemeral` o `view` |
| **Marts** | `fct_`, `dim_` | Esquema estrella listo para BI y consumo final | Solo `ref()` | `table` o `incremental` |

En **staging** no se unen sistemas ni se calculan KPI: cada modelo refleja una sola tabla cruda en limpio. En **intermediate** se concentra la lógica que comparten varios *marts*.

### `source()` y `ref()`: el DAG como contrato

Nunca escribas nombres físicos (`FROM raw.pedidos`). **`source('erp', 'pedidos')`** lee tablas crudas declaradas en YAML, desacopla el esquema físico y permite comprobar su frescura. **`ref('stg_erp__pedidos')`** enlaza modelos, construye el DAG y resuelve el esquema según el entorno (`dev`, `ci`, `prod`).

### Elegir la materialización

- **`view`:** sin almacenamiento y siempre actualizada; lenta si se encadenan muchas vistas pesadas.
- **`ephemeral`:** se inyecta como CTE en el modelo hijo sin crear objeto; útil para pasos que nadie consulta.
- **`table`:** lecturas rápidas; se reconstruye entera en cada ejecución.
- **`incremental`:** procesa solo filas nuevas o cambiadas en hechos grandes; exige diseño idempotente.

## Ejemplo trabajado

Nuria empezó por el origen más usado, los pedidos del ERP. Creó `stg_erp__pedidos` como vista: renombró columnas, convirtió céntimos a euros y tradujo los estados una sola vez a `pagado`, `pendiente`, `cancelado` y `devuelto`. Los once procedimientos que copiaban el mapeo pasaron a leer ese modelo con `ref()`.

La lógica de pagos parciales, que necesitaban tres *marts*, fue a `int_pagos_por_pedido`. El *mart* final quedó corto y legible:

```sql
{{ config(materialized='table') }}

WITH pedidos AS (
  SELECT * FROM {{ ref('stg_erp__pedidos') }}
),
pagos AS (
  SELECT * FROM {{ ref('int_pagos_por_pedido') }}
)
SELECT p.pedido_id, p.cliente_sk, p.fecha_pedido,
       COALESCE(pg.total_pagado, 0) AS total_pagado
FROM pedidos p
LEFT JOIN pagos pg ON pg.pedido_id = p.pedido_id
```

Con dbt v2, un compañero que escribió `p.fecha_creacion` en lugar de `p.fecha_pedido` vio el error en el editor antes de ejecutar nada. Tres meses después, cuando el ERP añadió el estado «REE» (reembolso parcial), el cambio se hizo en un solo modelo de *staging* y todos los informes lo recogieron a la vez.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Leer `source()` directamente en varios *marts* | Reglas de limpieza duplicadas y divergentes | Limpiar una vez en *staging* y usar `ref()` |
| Unir sistemas en *staging* | Capas que mezclan responsabilidades | Uniones en *intermediate* |
| Nombres físicos fijos en el SQL | Modelos que no cambian de entorno | `source()` y `ref()` siempre |
| Todo materializado como `table` | Costes y tiempos de ejecución innecesarios | Vistas en *staging*, tablas en *marts* |
| Confiar en el análisis estático para la calidad | Duplicados y huérfanos sin detectar | Pruebas de datos y contratos |

## Criterio profesional

Una migración a dbt es una oportunidad de rediseño, no una traducción. Cada regla de negocio debe tener un único hogar en el DAG; si la ves repetida, está en la capa equivocada.

Elige la materialización por patrones de uso y coste, no por costumbre. Y aprovecha la comprensión de SQL de dbt v2 para detectar errores antes, sabiendo que valida la estructura del SQL, no si los datos son correctos.

## Checklist

- [ ] Cada tabla cruda tiene un único modelo de *staging*.
- [ ] Solo *staging* usa `source()`; el resto usa `ref()`.
- [ ] La lógica compartida vive en *intermediate*.
- [ ] Los *marts* siguen el esquema estrella con prefijos `fct_` y `dim_`.
- [ ] Cada modelo tiene una materialización justificada.
- [ ] No hay nombres físicos fijos en el SQL.

:::callout[Idea clave]{type="key"}
Las capas dan a cada regla un único hogar: *staging* limpia, *intermediate* combina y los *marts* sirven. `source()` y `ref()` convierten el DAG en un contrato, y dbt v2 detecta errores de SQL antes de ejecutar, pero la calidad de los datos se sigue probando.
:::
