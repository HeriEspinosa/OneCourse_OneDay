---
title: Modelos incrementales y SCD Tipo 2
slug: modelos-incrementales-y-scd
objective: Construir cargas incrementales idempotentes con watermarks y consultas temporales exactas sobre Dimensiones Lentamente Cambiantes (SCD Tipo 2).
minutes: 50
---

## Situación real

Álvaro es ingeniero de datos en una plataforma de suscripciones de software. La tabla de eventos de facturación tenía 900 millones de filas y se reconstruía entera cada noche: tres horas de cómputo y una factura del *warehouse* que crecía cada mes. Para ahorrar, alguien la convirtió en incremental filtrando por la fecha máxima ya cargada. Dos semanas después, finanzas detectó que faltaban los pagos corregidos con retraso por la pasarela, y que un reintento del orquestador había duplicado un día entero de eventos.

A la vez, el equipo de producto preguntaba cuántos ingresos venían de clientes del plan «pro» en el momento de cada compra. La dimensión de clientes se sobrescribía, así que un cliente que había pasado de «básico» a «pro» aparecía como «pro» en todas sus compras antiguas. Faltaba historia y faltaba idempotencia.

## El concepto

### Cuándo usar modelos incrementales

Con `materialized='incremental'`, dbt crea la tabla completa la primera vez (o con `--full-refresh`) y en las siguientes ejecuciones procesa solo las filas nuevas o modificadas dentro del bloque `{% if is_incremental() %}`. No conviertas todo en incremental: si una tabla se reconstruye en segundos, `table` evita gestionar datos tardíos, borrados y cambios de esquema.

Cuando una tabla incremental cambia de columnas, define `on_schema_change` (`fail` para proteger contratos estrictos, `append_new_columns` o `sync_all_columns` para propagarlas) y usa `--full-refresh` cuando un cambio de lógica obligue a recalcular el histórico.

### Estrategias incrementales

| Estrategia | Cómo escribe | Riesgo principal | Cuándo usarla |
|---|---|---|---|
| `append` | Inserta sin revisar lo existente | Duplica si la ejecución se repite | Registros inmutables sin reintentos |
| `merge` | *Upsert* por `unique_key` | Escaneo alto sin `incremental_predicates` | Hechos que cambian |
| `delete+insert` | Borra por `unique_key` y vuelve a insertar | Bloqueos si el lote es grande | Alternativa simple cuando `MERGE` no conviene |

Solo `merge` y `delete+insert` con `unique_key` son **idempotentes**: ejecutar dos veces deja la tabla igual.

### Marcas de agua y datos tardíos

Filtrar con `actualizado_en > MAX(actualizado_en)` deja fuera los **datos tardíos**: eventos de ayer que llegan hoy por retrasos o correcciones. La defensa estándar combina una **ventana de retroceso** (restar, por ejemplo, tres días a la marca de agua) con una `unique_key` y una estrategia idempotente: se reprocesa la ventana reciente sin duplicar nada.

### Dimensiones lentamente cambiantes (SCD Tipo 2)

Sobrescribir la fila del cliente (**SCD Tipo 1**) reasigna sus compras pasadas al plan nuevo. Una **SCD Tipo 2** conserva la historia: cierra la versión anterior con `valido_hasta` e inserta una nueva fila con otra clave sustituta, `valido_desde` igual a la fecha del cambio y `valido_hasta` a `NULL` en la versión vigente. En dbt, los **snapshots** automatizan este patrón; la estrategia `timestamp` es preferible a `check` cuando el origen tiene una columna fiable de actualización.

### El join temporal sin fan-out

Usar `BETWEEN valido_desde AND valido_hasta` incluye ambos extremos: una venta en el día exacto del cambio coincide con la versión vieja y con la nueva, y además se pierden las versiones vigentes con `valido_hasta` a `NULL`. El patrón correcto usa el intervalo semiabierto `[valido_desde, valido_hasta)`.

## Ejemplo trabajado

Álvaro reescribió el modelo de eventos con `merge`, `unique_key` y una ventana de tres días:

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

Comprobó la idempotencia ejecutando el modelo dos veces seguidas y comparando el número de filas y la suma de importes: idénticos. Los pagos corregidos con retraso entraron en la siguiente ejecución. El coste nocturno bajó de tres horas a doce minutos.

Después creó un *snapshot* de clientes con estrategia `timestamp` y resolvió la pregunta de producto con un join semiabierto:

```sql
SELECT v.venta_id, d.cliente_sk, v.fecha_venta, d.segmento, v.importe
FROM hechos_ventas v
JOIN dim_clientes_scd2 d
  ON d.cliente_id = v.cliente_id
 AND v.fecha_venta >= d.valido_desde
 AND (v.fecha_venta < d.valido_hasta OR d.valido_hasta IS NULL);
```

Cada venta quedó asociada a una única versión del cliente. Los ingresos del plan «pro» bajaron un 11 % respecto al informe anterior, que atribuía al plan nuevo compras hechas en el antiguo.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| `append` con reintentos del orquestador | Días duplicados | `merge` o `delete+insert` con `unique_key` |
| Marca de agua sin ventana de retroceso | Datos tardíos perdidos | Reprocesar los últimos días de forma idempotente |
| Todo incremental por defecto | Complejidad sin beneficio | `table` si la reconstrucción es barata |
| Sobrescribir dimensiones que necesitan historia | Hechos atribuidos a atributos actuales | SCD Tipo 2 con *snapshots* |
| `BETWEEN` en el join temporal | Duplicados en el día del cambio y vigentes perdidos | Intervalo semiabierto con `NULL` como abierto |

## Criterio profesional

Diseña cada carga incremental para que repetirla sea inofensiva: los orquestadores reintentan y los datos llegan tarde. Si no puedes ejecutar el modelo dos veces seguidas sin cambiar el resultado, no está listo para producción.

Decide qué atributos necesitan historia preguntando qué informes los usan en el tiempo. No todo atributo merece una SCD Tipo 2; los que segmentan ingresos, precios o permisos casi siempre sí.

## Checklist

- [ ] Uso incremental solo donde la reconstrucción completa es cara.
- [ ] Cada modelo incremental tiene `unique_key` y una estrategia idempotente.
- [ ] La marca de agua incluye una ventana de retroceso.
- [ ] `on_schema_change` está decidido a propósito.
- [ ] Los atributos que necesitan historia usan SCD Tipo 2.
- [ ] Los joins temporales usan intervalos semiabiertos.
- [ ] Compruebo la idempotencia ejecutando dos veces.

:::callout[Idea clave]{type="key"}
Un modelo incremental correcto es idempotente: `unique_key`, estrategia `merge` o `delete+insert` y ventana de retroceso para los datos tardíos. Para analizar en el tiempo, conserva la historia con SCD Tipo 2 y únela con un intervalo semiabierto.
:::
