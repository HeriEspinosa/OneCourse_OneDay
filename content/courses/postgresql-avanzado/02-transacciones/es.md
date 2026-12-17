---
title: Transacciones y concurrencia
slug: transacciones-y-concurrencia
objective: Prevenir actualizaciones perdidas y sobreventas con transacciones, actualizaciones atómicas y bloqueos de fila.
minutes: 50
---

## ACID en una frase cada una

Una **transacción** agrupa varias sentencias en una unidad que se aplica entera o no se aplica:

```sql
BEGIN;
UPDATE cuentas SET saldo = saldo - 100 WHERE id = 1;
UPDATE cuentas SET saldo = saldo + 100 WHERE id = 2;
COMMIT;   -- o ROLLBACK si algo falla
```

- **Atomicidad:** todo o nada.
- **Consistencia:** las restricciones (`CHECK`, claves foráneas) se cumplen al terminar.
- **Aislamiento:** las transacciones concurrentes no ven los cambios a medias de las demás.
- **Durabilidad:** lo confirmado sobrevive a una caída del servidor.

## El error más caro: la actualización perdida

Quedan **1** entrada para un concierto. Dos personas compran a la vez y la aplicación hace:

1. `SELECT stock FROM eventos WHERE id = 7` → ambas leen `1`.
2. La aplicación calcula `1 - 1 = 0` en su código.
3. `UPDATE eventos SET stock = 0 WHERE id = 7` → ambas escriben `0`.

Resultado: **dos entradas vendidas** con una sola disponible. El nivel de aislamiento por defecto de PostgreSQL, *Read Committed*, no lo impide, porque cada sentencia ve datos confirmados, pero la lectura y la escritura van por separado.

## Tres soluciones correctas

1. **Actualización atómica condicionada** (la más simple):
   ```sql
   UPDATE eventos SET stock = stock - 1 WHERE id = 7 AND stock > 0 RETURNING stock;
   ```
   Si no devuelve filas, se agotó. La base de datos resuelve la carrera.
2. **Bloqueo de fila:** `SELECT … FOR UPDATE` dentro de la transacción bloquea la fila hasta el `COMMIT`; la segunda compra espera y lee el valor nuevo.
3. **Aislamiento `SERIALIZABLE`:** PostgreSQL detecta el conflicto y aborta una de las transacciones con un error de serialización; la aplicación debe **reintentar**.

## Reglas de convivencia

- Transacciones **cortas**: nunca esperes una llamada HTTP externa o la respuesta de una persona con una transacción abierta.
- Bloquea las filas **siempre en el mismo orden** (por ejemplo, por `id`) para evitar *deadlocks*. Si aparece uno, PostgreSQL aborta una transacción y hay que reintentar.
- Usa las **restricciones** como última red: `CHECK (stock >= 0)` impide un stock negativo aunque falle la lógica.

:::callout[La aplicación no es una frontera de concurrencia]{type="warning"}
Comprobar en el código y escribir después siempre deja una ventana para la carrera. Las garantías las da la base de datos: sentencias atómicas, bloqueos y restricciones.
:::
