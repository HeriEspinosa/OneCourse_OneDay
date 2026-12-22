---
title: Mantenimiento MVCC, autovacuum y migraciones sin downtime
slug: mantenimiento-mvcc-y-migraciones
objective: Ejecutar mantenimiento MVCC, autovacuum y migraciones sin tiempo de inactividad en PostgreSQL.
minutes: 50
---

## Situación real

Martes 11:00 a. m. en una plataforma SaaS de facturación cuya tabla principal `eventos_factura` pesa 140 GB (180 millones de filas). Las alarmas saltan por dos flancos a la vez: primero, el monitor reporta un **45 % de tuplas muertas (*bloat*)** y un crecimiento alarmante de `age(relfrozenxid)` porque una sesión analítica de BI quedó abierta en `idle in transaction` durante 14 horas bloqueando la limpieza de `autovacuum`; segundo, el equipo de producto tiene programado desplegar esa misma tarde una migración con `ALTER TABLE ... ADD CONSTRAINT CHECK`, un backfill de datos y el renombrado de una columna sin detener el servicio.

En PostgreSQL de producción, un `VACUUM FULL` mal lanzado o un `ALTER TABLE` sin `lock_timeout` tumba una plataforma entera en menos de 10 segundos. Operar MVCC y migraciones en línea con rigor es lo que protege el SLA del negocio.

## El concepto

Dos mecanismos internos explican casi todos los incidentes graves de operación en PostgreSQL:

1. **MVCC, tuplas muertas y `autovacuum`:** en PostgreSQL, un `UPDATE` no sobrescribe la fila en sitio; marca la versión vieja como **tupla muerta** y escribe una nueva versión. **`VACUUM` normal** (y su demonio automático **`autovacuum`**) marca ese espacio como reutilizable para futuras escrituras **sin bloquear lecturas ni escrituras** y congela (*freeze*) identificadores de transacción antiguos para evitar el temido **Transaction ID wraparound** (al acercarse a 2 000 millones de transacciones sin congelar, PostgreSQL detiene las escrituras por seguridad). En cambio, **`VACUUM FULL`** reescribe la tabla entera bajo un bloqueo **`ACCESS EXCLUSIVE`** (bloquea incluso `SELECT` durante horas): en tablas vivas grandes se evita y, si hace falta devolver disco al sistema operativo, se usa **`pg_repack`** en línea. Además, **cualquier transacción larga abierta** (especialmente `idle in transaction`) retiene el horizonte `xmin`, impidiendo que `VACUUM` limpie tuplas muertas generadas después de que esa sesión arrancó.

2. **Colas de bloqueos DDL y migraciones sin downtime:** casi todo `ALTER TABLE` solicita un bloqueo **`ACCESS EXCLUSIVE`**. Aunque la operación tarde 5 ms, si hay una consulta analítica lenta corriendo (con `ACCESS SHARE`), el `ALTER TABLE` queda en cola y **bloquea detrás a todos los nuevos `SELECT`, `INSERT` y `UPDATE`** de la aplicación (*lock queue pile-up*). Para migrar sin caídas se aplican cuatro reglas de oro:
   - **`SET lock_timeout = '2s'`:** falla rápido y reintenta en vez de paralizar la aplicación.
   - **`ADD COLUMN ... DEFAULT <constante> NOT NULL`:** desde PostgreSQL 11 es instantáneo (solo toca metadatos, no reescribe la tabla), a diferencia de defaults volátiles o `UPDATE` masivos sin lotes.
   - **Restricciones en dos pasos (`NOT VALID` + `VALIDATE CONSTRAINT`):** `ADD CONSTRAINT ... CHECK (...) NOT VALID` (y `FOREIGN KEY ... NOT VALID`) solo exige un instante de `ACCESS EXCLUSIVE` sin escanear la tabla histórica; después, `VALIDATE CONSTRAINT` escanea las 180 M filas bajo `SHARE UPDATE EXCLUSIVE` (sin bloquear lecturas ni escrituras).
   - **Expand and Contract + backfill por lotes:** nunca renombres ni borres una columna usada por código activo en un único despliegue. Expande (nueva columna + doble escritura), rellena en lotes pequeños (por ejemplo 5 000 filas/lote con `COMMIT` entre lotes para no saturar WAL ni bloat), migra las lecturas y contrae (borra la columna vieja) en un despliegue posterior.

## Ejemplo trabajado

Veamos el libreto seguro para añadir una restricción `CHECK` y ajustar `autovacuum` en una tabla crítica de 180 millones de filas sin afectar a un solo usuario:

```sql
-- 1. Ajustar autovacuum por tabla para que actúe antes en tablas gigantes
--    (el default de 20 % esperaría 36 millones de tuplas muertas!)
ALTER TABLE eventos_factura SET (
  autovacuum_vacuum_scale_factor = 0.02,
  autovacuum_analyze_scale_factor = 0.01,
  autovacuum_vacuum_cost_limit = 1000
);

-- 2. Paso 1 de restricción: alta inmediata sin escanear histórico, con lock_timeout
SET lock_timeout = '2s';
ALTER TABLE eventos_factura
  ADD CONSTRAINT chk_eventos_total_no_negativo
  CHECK (total >= 0) NOT VALID;
RESET lock_timeout;

-- 3. Paso 2 de restricción: valida el histórico SIN bloquear SELECT/INSERT/UPDATE
ALTER TABLE eventos_factura
  VALIDATE CONSTRAINT chk_eventos_total_no_negativo;
```

Compara lo que sucede con `NOT VALID` + `VALIDATE CONSTRAINT` frente a un `ADD CONSTRAINT` directo: sin `NOT VALID`, PostgreSQL retiene `ACCESS EXCLUSIVE` mientras lee los 140 GB completos, provocando minutos de caída total. Con los dos pasos, el paso 1 dura ~30 ms (y si hay una consulta bloqueando, `lock_timeout = '2s'` aborta limpio para reintentar) y el paso 2 valida los 180 millones de filas mientras la aplicación sigue facturando normalmente.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
| --- | --- | --- |
| Ejecutar `VACUUM FULL` sobre una tabla activa en producción | Todas las peticiones web quedan colgadas detrás de `ACCESS EXCLUSIVE` durante minutos u horas | Usa `VACUUM` normal + tuning de `autovacuum`; si urge recuperar disco físico, emplea `pg_repack` online |
| Ejecutar `ALTER TABLE` sin `lock_timeout` | Una consulta de reportes de 60 s detiene el DDL y éste detiene todo el tráfico de la app detrás | Define siempre `SET lock_timeout = '2s'` antes de cualquier DDL y reintenta con backoff si expira |
| Hacer un `UPDATE` masivo de backfill en una sola transacción sobre millones de filas | Se duplica el tamaño de la tabla (bloat), se dispara el lag de réplicas y los discos de WAL se llenan | Procesa el backfill en lotes pequeños (2 000–10 000 filas por transacción) con pausas y `VACUUM` intermedio |
| Renombrar o borrar una columna en el mismo despliegue que actualiza el código | Durante el *rolling deploy*, los pods con la versión anterior lanzan `column does not exist` | Aplica el patrón **Expand and Contract** en dos o tres despliegues desacoplados |
| Dejar `autovacuum_vacuum_scale_factor = 0.2` (valor por defecto) en tablas de 100M+ filas | `autovacuum` no arranca hasta acumular 20 millones de tuplas muertas, disparando latencia y bloat | Reduce el factor a `0.01`–`0.02` (o fija `autovacuum_vacuum_threshold`) por tabla en las tablas más grandes |

## Criterio profesional

Nunca apagues `autovacuum` en producción pensando que «roba I/O»: apagarlo convierte una pequeña carga constante en una crisis de bloat y, tarde o temprano, en una parada total por *transaction ID wraparound*. Si `autovacuum` compite con picos, ajusta sus cuotas y umbrales por tabla, y ataca la causa real que suele ser sesiones largas en `idle in transaction` (pon `idle_in_transaction_session_timeout` especialmente en roles de BI y scripts).

En el pipeline de CI/CD, incorpora un **linter automático de migraciones SQL** (como Squawk o reglas propias) que rechace cualquier pull request con `CREATE INDEX` sin `CONCURRENTLY`, `ADD CONSTRAINT` sin `NOT VALID`, `RENAME COLUMN` destructivo o DDL sin `lock_timeout`. Las buenas prácticas de producción solo sobreviven cuando las verifica la máquina en cada PR.

## Checklist

- [ ] Configuraste `idle_in_transaction_session_timeout` y alertas sobre `age(relfrozenxid)` y bloat de tablas críticas.
- [ ] Ajustaste `autovacuum_vacuum_scale_factor` por tabla en tus tablas más grandes (jamás desactivaste `autovacuum`).
- [ ] Toda migración DDL envuelve sus cambios con `SET lock_timeout = '2s'` y reintentos controlados.
- [ ] Las restricciones `CHECK` y `FOREIGN KEY` en tablas grandes se aplican en dos pasos (`NOT VALID` → `VALIDATE CONSTRAINT`).
- [ ] Los backfills se ejecutan en lotes pequeños y los cambios incompatibles siguen el patrón **Expand and Contract**.

:::callout[Idea clave]{type="key"}
En PostgreSQL a escala, la disponibilidad no depende de ventanas de mantenimiento nocturnas: depende de **mantener `autovacuum` sano**, blindar cada DDL con **`lock_timeout` + `NOT VALID`** y desplegar cambios incompatibles con **Expand and Contract**.
:::
