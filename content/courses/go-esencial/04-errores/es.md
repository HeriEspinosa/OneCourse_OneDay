---
title: Errores como valores
slug: errores
objective: Manejar errores como valores con %w, errors.Is y errors.As para validar registros e informar la causa exacta de cada rechazo.
minutes: 50
---

## Situación real

La API de pedidos responde `500 Internal Server Error` cuando un cliente pide un pedido que no existe. El código del manejador compara textos: `if err.Error() == "not found"`. Pero el repositorio ahora devuelve `"order 123: not found"` y la comparación falla. Además, cada capa registra el error en el log antes de devolverlo: una sola petición fallida genera cuatro líneas de log idénticas. El equipo de soporte te pide códigos HTTP correctos y logs con una sola línea útil por fallo.

## El concepto

**En Go, los errores son valores.** Una función que puede fallar devuelve `error` como último resultado, y quien llama lo comprueba de inmediato:

```go
order, err := repo.Find(ctx, id)
if err != nil {
	return fmt.Errorf("cargar pedido %s: %w", id, err)
}
```

No hay excepciones: el flujo de error es explícito y visible en el código. `error` es una interfaz de un solo método, `Error() string`.

**Envolver con `%w`.** `fmt.Errorf("contexto: %w", err)` crea un error nuevo que **conserva** el original dentro. Cada capa añade su contexto, y el mensaje final cuenta la historia completa: `cerrar factura F-88: cargar pedido 123: not found`. Con `%v`, en cambio, solo se copia el texto y la cadena se rompe.

**Errores centinela y `errors.Is`.** Un centinela es un valor de error exportado con el que se compara:

```go
var ErrNotFound = errors.New("not found")

if errors.Is(err, ErrNotFound) { /* 404 */ }
```

`errors.Is` recorre toda la cadena de errores envueltos buscando ese valor. Por eso sigue funcionando aunque el repositorio añada contexto. Comparar con `==` o con el texto solo funciona si nadie envuelve el error.

**Tipos de error y `errors.As`.** Cuando el error debe transportar datos (qué campo falló, qué límite se superó), define un tipo:

```go
type ValidationError struct {
	Field  string
	Reason string
}

func (e *ValidationError) Error() string { return e.Field + ": " + e.Reason }
```

`errors.As(err, &target)` busca en la cadena un error de ese tipo y lo asigna a `target`. Desde Go 1.26, `errors.AsType[*ValidationError](err)` hace lo mismo y devuelve el valor directamente.

**Varios errores a la vez.** `errors.Join(e1, e2)` agrupa varios errores en uno. `errors.Is` y `errors.As` encuentran cualquiera de ellos, lo que resulta útil para validar todos los campos de un formulario de una vez.

**`panic` no es para el flujo normal.** Se reserva para bugs, es decir, invariantes que tu propio código garantiza. Los datos de entrada, la red y los archivos producen errores, no pánicos.

## Ejemplo trabajado

**Paso 1. El repositorio envuelve con contexto.**

```go
func (r *Repo) Find(ctx context.Context, id string) (*Order, error) {
	row := r.db.QueryRowContext(ctx, "SELECT … WHERE id = $1", id)
	var o Order
	if err := row.Scan(&o.ID, &o.Cents); err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			return nil, fmt.Errorf("order %s: %w", id, ErrNotFound)
		}
		return nil, fmt.Errorf("order %s: %w", id, err)
	}
	return &o, nil
}
```

Traduce el error técnico (`sql.ErrNoRows`) al error del dominio (`ErrNotFound`). Las capas superiores no necesitan saber que hay SQL debajo.

**Paso 2. El manejador decide en el borde.**

```go
func statusFor(err error) int {
	var verr *ValidationError
	switch {
	case errors.Is(err, ErrNotFound):
		return http.StatusNotFound
	case errors.As(err, &verr):
		return http.StatusUnprocessableEntity
	default:
		return http.StatusInternalServerError
	}
}
```

**Paso 3. Registra una sola vez.** Las capas intermedias **devuelven** el error envuelto y no lo registran. Solo el manejador escribe una línea de log con el mensaje completo y el `request_id`. Las cuatro líneas duplicadas se convierten en una que ya cuenta toda la historia.

**Paso 4. Valida en lote.** Para importar registros, aplica una función que devuelva `error` a cada uno, traduce cada error a un código con `errors.Is` y sigue con el siguiente. Un registro malo no detiene el lote.

:::callout[Práctica en tu máquina]{type="tip"}
En tu proyecto, ejecuta `go vet ./...`: el analizador *printf* avisa cuando un `fmt.Errorf` usa `%w` de forma incorrecta. Añade también `errcheck` o `golangci-lint` en la CI para detectar errores ignorados. Los ejercicios de la plataforma usan solo la biblioteca estándar.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Comparar `err.Error()` con un texto | Se rompe al añadir contexto | Centinela con `errors.Is` |
| Envolver con `%v` | `errors.Is` devuelve `false` aunque la causa sea esa | Usar `%w` |
| Registrar y devolver en cada capa | El mismo error repetido en el log | Devolver con contexto y registrar solo en el borde |
| Ignorar el error con `_` | Fallos silenciosos y datos a medias | Comprobarlo o justificar por escrito por qué se ignora |
| `panic` ante datos inválidos | Caídas del servicio ante una petición mala | Devolver un `error` con la causa |

## Criterio profesional

Usa **centinelas** para condiciones que el llamante distingue sin necesitar datos (`ErrNotFound`, `ErrConflict`). Usa **tipos de error** cuando el llamante necesita detalles (campo, límite, reintentar después de N segundos). Exporta solo los errores que forman parte de tu contrato: cada uno que exportas es una promesa de compatibilidad. Añade contexto en cada capa, pero sin repetir lo que ya dice el error envuelto. Y traduce los errores técnicos a errores del dominio en el límite del paquete.

## Checklist

- [ ] Compruebo cada `err` justo después de la llamada.
- [ ] Envuelvo con `%w` añadiendo qué estaba haciendo.
- [ ] Distingo causas con `errors.Is` y `errors.As`, nunca comparando textos.
- [ ] Registro cada error una sola vez, en el borde.
- [ ] Los datos de entrada nunca provocan un `panic`.

:::callout[Idea clave]{type="key"}
En Go un error es un valor: envuélvelo con %w para conservar la causa, distínguelo con errors.Is o errors.As y decide qué hacer con él solo en el borde.
:::
