---
title: Calidad de datos, pruebas y contratos
slug: calidad-contratos-y-pruebas-datos
objective: Implementar pruebas de calidad y contratos en dbt y SQL para detectar claves duplicadas, nulos y referencias huérfanas antes de publicar.
minutes: 50
---

## Cómo funcionan las pruebas de datos en dbt

En dbt, una **prueba de datos** (*data test*) es una consulta `SELECT` que busca filas que **violan** una regla. Si la consulta devuelve **cero filas**, la prueba pasa; si devuelve una o más filas, falla y expone exactamente los registros problemáticos.

Este mecanismo convierte cada suposición sobre tus datos en una verificación automatizada en Pull Requests (CI) y en cada corrida de producción.

## Las cuatro pruebas genéricas esenciales

dbt incluye cuatro pruebas integradas listas para declararse en YAML sobre cualquier columna:

| Prueba | Qué verifica | Fallo que evita |
|---|---|---|
| `not_null` | Ausencia de `NULL` en la columna | Claves perdidas o métricas incompletas |
| `unique` | Sin valores repetidos en la clave | Duplicación de grano y *fan-out trap* en joins |
| `relationships` | Cada valor existe en una tabla padre | Claves foráneas huérfanas (los warehouses no suelen aplicar `FK`) |
| `accepted_values` | Valores dentro de un catálogo cerrado | Estados nuevos de backend que rompen filtros y KPIs |

Para claves primarias compuestas, utiliza combinaciones únicas (por ejemplo `dbt_utils.unique_combination_of_columns`) o una clave sustituta determinista testeada con `unique` y `not_null`.

## Pruebas singulares y niveles de severidad

Cuando una regla involucra varias columnas o tablas —por ejemplo, *ningún pedido pagado puede tener importe menor o igual a cero*—, escríbela como **prueba singular**: un archivo `.sql` en `tests/` que devuelve solo las filas infractoras.

Configura **`severity: error`** en invariantes críticas (unicidad de grano, nulos en claves, integridad referencial) para detener la propagación de datos corruptos. Reserva **`severity: warn`** o umbrales (`warn_if`, `error_if`) para alertas estadísticas no bloqueantes.

## Contratos de modelo y versiones

Las pruebas validan el **contenido** después de construir el modelo; los **contratos de modelo** (`contract: { enforced: true }`) validan la **interfaz de esquema** (nombres exactos de columnas, tipos de datos y restricciones como `not_null`) al momento de construirlo. Si un cambio borra una columna o altera `numeric` a `text`, el build falla de inmediato antes de romper dashboards o modelos consumidores. En modelos públicos (`access: public`), combina contratos con versiones (`versions`) para migrar consumidores sin cortes.

```yaml
models:
  - name: fct_pedidos
    config:
      contract:
        enforced: true
    columns:
      - name: pedido_id
        data_type: int
        constraints: [{ type: not_null }]
        data_tests: [unique, not_null]
      - name: cliente_id
        data_type: int
        data_tests:
          - not_null
          - relationships:
              arguments:
                to: ref('dim_clientes')
                field: cliente_id
      - name: estado
        data_type: text
        data_tests:
          - accepted_values:
              arguments:
                values: ['pagado', 'pendiente', 'cancelado']
```

## Orden de ejecución en el DAG

- **✗ Antipatrón:** ejecutar `dbt run` completo y al final `dbt test`. Si `stg_pedidos` trae duplicados, los marts y dashboards ya se sobrescribieron con cifras infladas antes de detectar el error.
- **✓ Patrón seguro:** usar **`dbt build`**, que ejecuta y prueba cada nodo en orden topológico; si una prueba con `severity: error` falla en staging, dbt omite automáticamente los modelos hijos.

:::callout[La prueba del grano no es negociable]{type="warning"}
Todo modelo que participe en un `JOIN` debe llevar como mínimo `unique` y `not_null` en su clave de grano. Sin esas dos pruebas, un duplicado silencioso en staging puede multiplicar ingresos en toda la organización.
:::
