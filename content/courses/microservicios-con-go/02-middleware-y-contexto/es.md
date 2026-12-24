---
title: Middleware y contexto de la petición
slug: middleware-y-contexto
objective: Componer middlewares de identificación, recuperación y autenticación en Go y pasar datos de la petición con context.
minutes: 50
---

## Situación real

Cada manejador de tu servicio repite las mismas veinte líneas: comprobar el token, medir el tiempo y anotar la petición. En tres de ellos alguien olvidó el token, y uno devuelve facturas. Cuando soporte pregunta por un error, no hay forma de relacionar la queja con una línea del registro. Y un puntero nulo en un manejador corta la conexión sin responder nada: el cliente ve un error de red.

## El concepto

**Un middleware envuelve un manejador y devuelve otro:**

```go
type Middleware func(http.Handler) http.Handler
```

Puede actuar antes de llamar al siguiente, después o en lugar de él. Como la entrada y la salida son del mismo tipo, se encadenan sin límite.

**El orden es una decisión de diseño.** El más externo se ejecuta primero al entrar y el último al salir. Lo que debe estar presente **siempre**, como el identificador de petición, va fuera de todo. Si la autenticación fuera más externa, los `401` saldrían sin identificador.

**`context.Context` acompaña a la petición.** `r.Context()` transporta dos cosas:

- **La señal de parada.** Se cancela cuando el cliente se desconecta o vence un tiempo límite. Pásalo como primer parámetro a todo lo que espere: consultas, llamadas HTTP, canales.
- **Datos de la petición**, como el usuario o el identificador. No sirve para pasar dependencias ni parámetros opcionales: eso va en la firma de la función.

La clave de un valor debe ser de un **tipo propio no exportado**. Con un texto, dos paquetes que usen `"user"` se pisarían.

**Un pánico no tumba el servidor, pero corta la conexión.** `net/http` lo captura por petición, escribe la traza y cierra. El cliente recibe un `EOF`, no un `500`. Un middleware de recuperación convierte ese corte en una respuesta. Solo funciona en la misma goroutine: un pánico en una goroutine que tú lances **sí** termina el proceso.

**Un middleware no debe leer el cuerpo** salvo que lo vuelva a dejar disponible: `r.Body` solo se puede leer una vez, y el manejador lo encontraría vacío.

## Ejemplo trabajado

**Paso 1. Una función para encadenar en orden de lectura.**

```go
func chain(h http.Handler, middlewares ...Middleware) http.Handler {
	for i := len(middlewares) - 1; i >= 0; i-- {
		h = middlewares[i](h)
	}
	return h
}

handler := chain(mux, withRequestID, withRecovery, withAccessLog, withAuth)
```

Se lee de fuera hacia dentro: identificador, recuperación, registro y autenticación.

**Paso 2. Guarda y lee un valor con una clave propia.**

```go
type requestIDKey struct{}

func withRequestID(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		id := rand.Text()
		w.Header().Set("X-Request-ID", id)
		ctx := context.WithValue(r.Context(), requestIDKey{}, id)
		next.ServeHTTP(w, r.WithContext(ctx))
	})
}

func requestIDFrom(ctx context.Context) string {
	id, _ := ctx.Value(requestIDKey{}).(string)
	return id
}
```

`rand.Text` es de `crypto/rand`. La función `requestIDFrom` evita que el resto del código conozca la clave.

**Paso 3. Recupera los pánicos.**

```go
func withRecovery(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			value := recover()
			if value == nil {
				return
			}
			if value == http.ErrAbortHandler {
				panic(value)
			}
			slog.Error("panic", "request_id", requestIDFrom(r.Context()),
				"value", value, "stack", string(debug.Stack()))
			http.Error(w, "internal", http.StatusInternalServerError)
		}()
		next.ServeHTTP(w, r)
	})
}
```

`http.ErrAbortHandler` es la forma oficial de cortar una respuesta a propósito, así que se deja pasar. El cliente recibe un texto genérico; la traza se queda en el registro.

**Paso 4. Captura el código de estado para el registro.** `http.ResponseWriter` no permite leerlo, así que se envuelve:

```go
type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (s *statusRecorder) WriteHeader(code int) {
	s.status = code
	s.ResponseWriter.WriteHeader(code)
}

func (s *statusRecorder) Unwrap() http.ResponseWriter { return s.ResponseWriter }
```

Se crea con `status: http.StatusOK`, porque un manejador puede escribir sin llamar a `WriteHeader`. `Unwrap` permite que `http.ResponseController` siga encontrando las funciones del original, como `Flush`.

:::callout[Práctica en tu máquina]{type="tip"}
Añade un manejador que haga `panic("prueba")` y llámalo con `curl -i` con y sin el middleware de recuperación. Sin él verás `Empty reply from server`. Después intercambia el orden de dos middlewares y observa qué cabeceras desaparecen en un `401`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Autenticar dentro de cada manejador | Alguna ruta queda abierta | Middleware que cierra por defecto |
| Clave de contexto de tipo `string` | `go vet` o `staticcheck` avisan | `type userKey struct{}` |
| Usar `context.Background()` dentro de una petición | El trabajo sigue tras irse el cliente | `r.Context()` |
| Guardar el contexto en un struct | Peticiones que comparten cancelación | Pasarlo como primer parámetro |
| Lanzar una goroutine sin recuperación | Un pánico termina el proceso | `recover` dentro de esa goroutine |

## Criterio profesional

Pon en middlewares lo **transversal**: identidad, registro, métricas, límites de tamaño y de ritmo. La lógica de negocio, incluida la comprobación de que un recurso pertenece al usuario, va en el manejador o en el servicio, donde se conoce el recurso. Mantén la cadena corta y visible en un solo archivo: quien llegue nuevo debe poder leer en diez segundos por dónde pasa una petición.

## Checklist

- [ ] El identificador aparece en toda respuesta, también en los errores.
- [ ] Un pánico responde `500` y deja la traza en el registro.
- [ ] Las rutas exigen sesión por defecto, y las públicas son una lista corta.
- [ ] Las claves de contexto son tipos propios no exportados.
- [ ] `r.Context()` llega a cada consulta y llamada externa.

:::callout[Idea clave]{type="key"}
Un middleware envuelve a otro, y el orden decide qué ven los errores. El contexto lleva la cancelación y la identidad de la petición, nunca tus dependencias.
:::
