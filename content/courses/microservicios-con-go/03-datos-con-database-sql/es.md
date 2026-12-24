---
title: Datos con database/sql y transacciones
slug: datos-con-database-sql
objective: Diseñar el acceso a datos en Go con database/sql usando contexto, transacciones y un pool de conexiones bien dimensionado.
minutes: 50
---

## Situación real

El servicio de monederos responde bien por la mañana y a mediodía se queda congelado: sin errores, sin CPU, simplemente no contesta. Al mismo tiempo, contabilidad encuentra dos transferencias en las que el dinero salió de una cuenta y nunca llegó a la otra. El código funciona en las pruebas. Falta entender dos cosas: cómo reparte Go las conexiones y qué promete una transacción.

## El concepto

**`*sql.DB` no es una conexión, es un pool.** Se crea uno al arrancar y se comparte entre todas las goroutines. `sql.Open` no se conecta: para comprobarlo al inicio, llama a `PingContext`.

**El pool se configura.** Por defecto no hay máximo de conexiones abiertas, así que un pico puede agotar las de la base de datos:

- `SetMaxOpenConns`: el tope. Repártelo entre todas las instancias del servicio.
- `SetMaxIdleConns`: cuántas se guardan listas. Por defecto son solo 2, así que con carga se abren y cierran sin parar.
- `SetConnMaxLifetime`: las renueva, útil tras un cambio de servidor.

**Una conexión que no se devuelve bloquea a las demás.** `QueryContext` ocupa una hasta que cierras `rows`. Si el pool llega a su tope, la siguiente consulta **espera en silencio** hasta que venza su contexto. Es la causa más habitual de un servicio «congelado».

**Las variantes con contexto siempre.** `QueryContext`, `QueryRowContext` y `ExecContext` cancelan la espera, y la consulta, si el cliente se va.

**Una transacción agrupa cambios: todos o ninguno.** Se abre con `BeginTx`, y todas las operaciones van por `tx`, no por `db`. `defer tx.Rollback()` cubre cualquier salida con error; después de un `Commit` correcto no hace nada.

**Dos transacciones pueden bloquearse entre sí.** Si una modifica la cuenta 1 y luego la 2, y otra lo hace al revés, cada una espera a la otra. PostgreSQL lo detecta y cancela una con un error. Se evita tocando las filas siempre en el mismo orden, por ejemplo por id, y repitiendo la transacción completa si aun así ocurre.

**`NULL` no cabe en un tipo normal.** Leer un `NULL` en un `string` devuelve un error. Usa `sql.Null[string]` o un puntero.

**«Sin filas» es un error conocido:** `sql.ErrNoRows`, que solo devuelve `QueryRow`. Compruébalo con `errors.Is` y tradúcelo a un error de tu dominio.

## Ejemplo trabajado

**Paso 1. Prepara el pool.**

```go
db, err := sql.Open("pgx", os.Getenv("DATABASE_URL"))
if err != nil {
	return err
}
db.SetMaxOpenConns(20)
db.SetMaxIdleConns(20)
db.SetConnMaxLifetime(30 * time.Minute)
```

Con 4 instancias y una base que admite 100 conexiones, 20 por instancia deja margen para tareas y administración.

**Paso 2. Una función que garantiza el cierre de la transacción.**

```go
func inTx(ctx context.Context, db *sql.DB, fn func(*sql.Tx) error) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err := fn(tx); err != nil {
		return err
	}
	return tx.Commit()
}
```

**Paso 3. La transferencia, con la regla dentro del `UPDATE`.**

```go
var ErrInsufficientFunds = errors.New("saldo insuficiente")

func transfer(ctx context.Context, db *sql.DB, from, to, cents int64) error {
	return inTx(ctx, db, func(tx *sql.Tx) error {
		res, err := tx.ExecContext(ctx,
			`UPDATE accounts SET cents = cents - $1 WHERE id = $2 AND cents >= $1`, cents, from)
		if err != nil {
			return fmt.Errorf("retirar: %w", err)
		}
		if n, err := res.RowsAffected(); err != nil || n != 1 {
			return errors.Join(ErrInsufficientFunds, err)
		}
		_, err = tx.ExecContext(ctx,
			`UPDATE accounts SET cents = cents + $1 WHERE id = $2`, cents, to)
		return err
	})
}
```

No se lee el saldo para decidir después: entre la lectura y la escritura, otra petición podría gastarlo. La condición `cents >= $1` hace que la base decida, y cero filas afectadas significa que no había saldo.

**Paso 4. Recorre resultados sin fugas.**

```go
rows, err := db.QueryContext(ctx, `SELECT id, cents FROM accounts WHERE owner = $1`, owner)
if err != nil {
	return nil, err
}
defer rows.Close()
for rows.Next() {
	var a Account
	if err := rows.Scan(&a.ID, &a.Cents); err != nil {
		return nil, err
	}
	accounts = append(accounts, a)
}
return accounts, rows.Err()
```

`rows.Err()` distingue «terminó» de «se cortó a la mitad». Sin esa comprobación, una lista incompleta parece correcta.

:::callout[Práctica en tu máquina]{type="tip"}
Pon `SetMaxOpenConns(1)`, abre una transacción sin cerrarla y lanza otra consulta con un contexto de 50 ms: verás `context deadline exceeded`. Es tu servicio congelado, reproducido en diez líneas. Vigila `db.Stats().WaitCount` en producción.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Olvidar `rows.Close()` | El servicio se congela con carga | `defer rows.Close()` tras comprobar el error |
| Usar `db` dentro de una transacción | Cambios que no se deshacen | Todas las operaciones con `tx` |
| Leer, decidir y escribir por separado | Saldos negativos con concurrencia | Condición en el `UPDATE` o bloqueo de fila |
| Construir SQL con `fmt.Sprintf` | Inyección SQL | Parámetros `$1`, `$2` |
| Abrir un `sql.DB` por petición | Conexiones agotadas | Uno para todo el proceso |

## Criterio profesional

`database/sql` más SQL escrito a mano es una opción muy extendida en Go. Para PostgreSQL, el controlador `pgx` es el más usado, y `sqlc` genera código tipado a partir de tus consultas sin ocultarlas. Mantén las transacciones cortas y no hagas llamadas HTTP dentro: retienen una conexión y bloqueos mientras esperas a un tercero. Dimensiona el pool con mediciones, porque más conexiones no siempre dan más velocidad.

## Checklist

- [ ] Hay un único `*sql.DB`, con un máximo de conexiones.
- [ ] Toda consulta recibe el contexto de la petición.
- [ ] Cierro `rows` y compruebo `rows.Err()`.
- [ ] Los cambios que van juntos usan la misma `tx`.
- [ ] Las reglas de saldo o existencias están en el propio `UPDATE`.

:::callout[Idea clave]{type="key"}
`sql.DB` es un pool compartido: limita su tamaño, devuelve cada conexión y pasa siempre el contexto. Y lo que debe ocurrir junto va en una sola transacción.
:::
