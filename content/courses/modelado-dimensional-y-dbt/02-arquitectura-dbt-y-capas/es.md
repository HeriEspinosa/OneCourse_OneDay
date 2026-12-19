---
title: Arquitectura dbt v2/Fusion y capas ELT
slug: arquitectura-dbt-y-capas
objective: Estructurar proyectos ELT en dbt v2/Fusion seleccionando la capa, dependencia y materialización adecuada para cada modelo.
minutes: 45
---

## Del flujo ETL al ELT gobernado con dbt

En un pipeline **ELT** moderno, las herramientas de ingesta cargan los datos crudos (*raw*) en el warehouse sin transformarlos. **dbt** (*data build tool*) asume la **T** (transformación) ejecutando SQL versionado en Git como ingeniería de software: cada archivo `.sql` define un modelo (`SELECT`) que dbt materializa como vista o tabla en orden topológico según su grafo de dependencias (**DAG**).

## dbt Core v2.0 y el motor Fusion en Rust

A finales de 2026, **dbt Core v2.0** integra el motor **Fusion**, reescrito en **Rust** bajo licencia **Apache 2.0**, con soporte nativo para DuckDB y los principales warehouses (PostgreSQL, Snowflake, BigQuery, Databricks y Redshift).

El cambio técnico clave frente al motor legado en Python es el **análisis estático de SQL sensible al dialecto**: Fusion parsea el SQL compilado antes de enviarlo al warehouse y detecta en milisegundos columnas inexistentes, tipos incompatibles y referencias rotas sin consumir cómputo en la nube ni esperar fallos en tiempo de ejecución.

## Las tres capas del proyecto

Separar responsabilidades evita duplicar reglas de negocio y mantiene el DAG comprensible al escalar el equipo:

| Capa | Prefijo | Función principal | Entrada permitida | Materialización típica |
|---|---|---|---|---|
| **Staging** | `stg_` | Limpieza 1:1 por tabla origen: renombrado, tipos y zonas horarias | Solo `source()` | `view` |
| **Intermediate** | `int_` | Joins complejos, deduplicación y preagregaciones reutilizables | Solo `ref()` | `ephemeral` o `view` |
| **Marts** | `fct_`, `dim_` | Esquema estrella listo para BI, métricas y consumo final | Solo `ref()` | `table` o `incremental` |

En **staging** no hagas joins entre sistemas ni reglas de KPI: cada modelo refleja una sola tabla cruda en limpio. En **intermediate** concentra la lógica compartida entre varios marts para no repetir subconsultas.

## `source()` y `ref()`: el DAG como contrato

Nunca escribas nombres físicos fijos (`FROM raw.pedidos` o `FROM analytics.stg_pedidos`):

- **`source('erp', 'pedidos')`** lee tablas crudas declaradas en YAML, desacopla base/esquema físico y habilita chequeos de frescura (`freshness`).
- **`ref('stg_erp__pedidos')`** enlaza modelos internos, construye el DAG automático y resuelve el esquema según el entorno (`dev`, `ci`, `prod`).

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

## Cómo elegir la materialización correcta

- **`view`:** sin costo de almacenamiento y siempre actualizada; ideal en `staging`, lenta si se encadenan muchas vistas pesadas.
- **`ephemeral`:** se inyecta como CTE en el modelo hijo sin crear objeto en la base; útil en transformaciones intermedias que nadie consulta directamente.
- **`table`:** lecturas rápidas para BI; se reconstruye completa en cada ejecución.
- **`incremental`:** inserta o actualiza solo filas nuevas en hechos muy grandes; exige diseño idempotente.

**✗ Antipatrón:** leer `source()` directamente en tres marts distintos repitiendo el mapeo de estados. **✓ Patrón seguro:** limpiar una vez en `stg_erp__pedidos` y reutilizarlo con `ref()`.

:::callout[Análisis estático no equivale a calidad de datos]{type="info"}
El motor Fusion valida sintaxis, columnas y tipos antes de ejecutar SQL, pero no puede saber si el ERP duplicó un pedido o dejó una clave foránea huérfana; para eso existen las pruebas de datos y contratos del siguiente concepto.
:::
