---
title: Calidad de datos, pruebas y contratos
slug: calidad-contratos-y-pruebas-datos
objective: Implementar pruebas de calidad y contratos en dbt y SQL para detectar claves duplicadas, nulos y referencias huérfanas antes de publicar.
minutes: 50
---

## Situación real

Sofía es ingeniera de *analytics* en una plataforma de venta de entradas. Un viernes, el panel de ingresos mostró un 30 % más de ventas que el día anterior. Marketing ya había celebrado la campaña cuando finanzas detectó el problema: una reexportación del sistema de pedidos había duplicado 18 000 filas en `stg_pedidos`. La unión con clientes multiplicó los importes y el *mart* se publicó con las cifras infladas.

Esa misma semana, otro equipo cambió el tipo de `importe` de numérico a texto en un modelo que alimentaba tres paneles. Nadie se enteró hasta que los gráficos aparecieron vacíos. Ninguno de los dos errores era difícil de detectar; simplemente nadie había escrito las comprobaciones.

## El concepto

### Cómo funcionan las pruebas de datos en dbt

En dbt, una **prueba de datos** es una consulta `SELECT` que busca filas que **violan** una regla. Si devuelve cero filas, pasa; si devuelve alguna, falla y muestra exactamente los registros problemáticos. Cada suposición sobre los datos se convierte en una comprobación automática en los *pull requests* y en cada ejecución de producción.

### Las cuatro pruebas genéricas esenciales

| Prueba | Qué verifica | Fallo que evita |
|---|---|---|
| `not_null` | Ausencia de `NULL` en la columna | Claves perdidas o métricas incompletas |
| `unique` | Sin valores repetidos en la clave | Duplicación del grano y fan-out en las uniones |
| `relationships` | Cada valor existe en la tabla padre | Claves foráneas huérfanas (los *warehouses* no suelen aplicar `FK`) |
| `accepted_values` | Valores dentro de un catálogo cerrado | Estados nuevos que rompen filtros y KPI |

Para claves compuestas, usa `dbt_utils.unique_combination_of_columns` o una clave sustituta determinista con `unique` y `not_null`.

### Pruebas singulares y severidad

Cuando una regla cruza columnas o tablas (*ningún pedido pagado puede tener importe menor o igual que cero*), escríbela como **prueba singular**: un archivo `.sql` en `tests/` que devuelve solo las filas infractoras.

Usa **`severity: error`** en las invariantes críticas (unicidad del grano, claves sin nulos, integridad referencial) para detener la propagación. Reserva **`severity: warn`** o los umbrales `warn_if` y `error_if` para alertas que no deben bloquear.

### Contratos de modelo y versiones

Las pruebas validan el **contenido** después de construir el modelo. Los **contratos** (`contract: { enforced: true }`) validan la **interfaz**: nombres de columnas, tipos y restricciones en el momento de construirlo. Si un cambio borra una columna o convierte `numeric` en `text`, la construcción falla antes de romper a los consumidores. En modelos públicos (`access: public`), combina contratos con **versiones** para migrar a los consumidores sin cortes.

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

### `dbt build` frente a `run` y después `test`

Ejecutar `dbt run` completo y después `dbt test` publica primero y comprueba después. **`dbt build`** ejecuta y prueba cada nodo en orden: si una prueba con `severity: error` falla en *staging*, los modelos hijos se omiten y los datos corruptos no llegan a los *marts*.

## Ejemplo trabajado

Sofía añadió `unique` y `not_null` a `pedido_id` en `stg_pedidos` y `relationships` contra `dim_clientes`. Al reproducir la reexportación en desarrollo, la prueba de unicidad falló con las 18 000 filas duplicadas, y `dbt build` omitió `fct_pedidos`: el panel se habría quedado con los datos del día anterior en lugar de mostrar cifras falsas.

Para los estados, `accepted_values` detectó al mes siguiente el nuevo estado `reembolsado`, que el *mart* habría excluido de los ingresos netos sin avisar. Para el modelo que alimentaba los paneles, activó el contrato y lo declaró `access: public`. Cuando el otro equipo volvió a cambiar un tipo, su *pull request* falló en la CI con un mensaje claro y la conversación ocurrió antes del despliegue, no después.

También escribió una prueba singular: ningún pedido `pagado` con `importe <= 0`. La primera ejecución encontró 42 pedidos de prueba que se habían colado desde el entorno de preproducción del sistema de entradas.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| `dbt run` completo y `dbt test` al final | Datos corruptos publicados antes de detectarlos | `dbt build` |
| Claves de grano sin `unique` y `not_null` | Duplicados que multiplican importes | Las dos pruebas en cada clave de unión |
| `severity: error` en alertas estadísticas | La CI se bloquea por ruido | `warn` o umbrales para lo no crítico |
| Modelos compartidos sin contrato | Cambios de tipo que rompen paneles | Contrato y versiones en modelos públicos |
| Pruebas que nadie revisa cuando avisan | Avisos ignorados por costumbre | Responsable y acción para cada aviso |

## Criterio profesional

Prueba las suposiciones que, si fallan, cambian una decisión de negocio: el grano, las claves, los catálogos de estados y los importes. No hace falta probar cada columna; sí las que sostienen las cifras que alguien va a presentar.

Distingue entre romper y avisar. Un duplicado en la clave de grano debe detener la publicación; una caída del 5 % en el volumen diario merece un aviso con responsable, no un bloqueo.

## Checklist

- [ ] Cada clave de grano tiene `unique` y `not_null`.
- [ ] Las claves foráneas tienen `relationships`.
- [ ] Los campos de estado tienen `accepted_values`.
- [ ] Las reglas entre columnas son pruebas singulares.
- [ ] Los modelos públicos tienen contrato y versiones.
- [ ] Uso `dbt build` en CI y en producción.
- [ ] Cada prueba tiene una severidad decidida a propósito.

:::callout[Idea clave]{type="key"}
Las pruebas comprueban el contenido y los contratos, la forma. Con `dbt build`, un fallo crítico en *staging* detiene la publicación antes de que los datos corruptos lleguen a un panel, y un contrato hace que el cambio incompatible falle en el *pull request*, no en producción.
:::
