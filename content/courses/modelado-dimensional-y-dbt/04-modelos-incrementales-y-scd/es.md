---
title: Modelos incrementales y SCD Tipo 2
slug: modelos-incrementales-y-scd
objective: Construir cargas incrementales idempotentes con watermarks y consultas temporales exactas sobre Dimensiones Lentamente Cambiantes (SCD Tipo 2).
minutes: 50
---

## Cuándo usar modelos incrementales en dbt

Reconstruir desde cero una tabla de hechos de cientos de millones de filas en cada corrida dispara costos y latencia. Con `materialized='incremental'`, dbt crea la tabla completa la primera vez (o con `--full-refresh`) y en corridas posteriores procesa solo las filas nuevas o modificadas mediante el bloque `{% if is_incremental() %}`.

No conviertas todo en incremental: si una tabla se reconstruye completa en pocos segundos, `table` evita la complejidad de gestionar datos tardíos, borrados y evolución de esquema. Cuando una tabla incremental cambia de columnas en producción, define explícitamente `on_schema_change` (`'fail'` para proteger contratos estrictos, `'append_new_columns'` o `'sync_all_columns'` para propagar columnas) y ejecuta `dbt run --full-refresh` cuando necesites recalcular el histórico completo tras un cambio de lógica.

## Estrategias incrementales

Elegir mal la estrategia corrompe métricas en el primer reintento automático del orquestador:

| Estrategia | Cómo escribe | Riesgo principal | Cuándo usarla |
|---|---|---|---|
| `append` | Inserta filas sin revisar existentes | Duplica datos si la corrida se repite | Logs inmutables con filtro estricto sin reintentos |
| `merge` | Upsert por `unique_key` (SQL `MERGE`) | Escaneo alto sin `incremental_predicates` | Estándar en hechos mutables (PG 15+, Snowflake, BigQuery) |
| `delete+insert` | Borra filas por `unique_key` y re-inserta | Bloqueos si el lote es muy grande | Alternativa transaccional simple cuando `MERGE` no conviene |

## Marcas de agua (watermarks) y datos tardíos

Filtrar con `WHERE actualizado_en > (SELECT MAX(actualizado_en) FROM {{ this }})` deja fuera los **datos tardíos** (*late-arriving data*): eventos generados ayer que llegan hoy por retrasos de red o correcciones retroactivas de pagos.

La defensa estándar combina una **ventana de retroceso (lookback window)** —por ejemplo, restar tres días a la marca de agua— junto con una `unique_key` y estrategia `merge` o `delete+insert`. Así reprocesas la ventana reciente sin duplicar jamás registros ya cargados.

```sql
{{ config(
    materialized='incremental',
    unique_key='venta_id',
    incremental_strategy='merge'
) }}

SELECT venta_id, cliente_id, fecha_venta, importe, actualizado_en
FROM {{ ref('stg_erp__ventas') }}
{% if is_incremental() %}
WHERE actualizado_en >= (
  SELECT MAX(actualizado_en) - INTERVAL '3 days' FROM {{ this }}
)
{% endif %}
```

## Dimensiones Lentamente Cambiantes (SCD Tipo 2)

Cuando un cliente asciende del plan `basico` a `pro`, sobrescribir su fila (**SCD Tipo 1**) reasigna erróneamente sus compras pasadas al plan nuevo. Una **SCD Tipo 2** conserva la historia: cierra la versión previa con una fecha `valido_hasta` e inserta una nueva fila con nueva clave sustituta (`cliente_sk`), `valido_desde` igual a esa fecha de cambio y `valido_hasta IS NULL` para la versión vigente. En dbt, **`dbt snapshots`** automatiza este patrón (estrategia `timestamp` preferida sobre `check`).

## El join temporal sin fan-out

- **✗ Antipatrón:** usar `v.fecha_venta BETWEEN d.valido_desde AND d.valido_hasta`. Como `BETWEEN` incluye ambos extremos, cualquier evento en el día exacto del cambio coincide con la versión vieja y la nueva (duplicando la venta), y además descarta filas vigentes donde `valido_hasta IS NULL`.
- **✓ Patrón seguro (intervalo semiabierto `[valido_desde, valido_hasta)`):**

```sql
SELECT v.venta_id, d.cliente_sk, v.fecha_venta, d.segmento, v.importe
FROM hechos_ventas v
JOIN dim_clientes_scd2 d
  ON d.cliente_id = v.cliente_id
 AND v.fecha_venta >= d.valido_desde
 AND (v.fecha_venta < d.valido_hasta OR d.valido_hasta IS NULL);
```

:::callout[Diseña siempre para la idempotencia]{type="tip"}
Ejecutar un modelo incremental dos veces seguidas debe dejar la tabla en el mismo estado exacto. Sin `unique_key` ni lookback window, el primer reintento o evento tardío silenciosamente desajusta tus reportes.
:::
