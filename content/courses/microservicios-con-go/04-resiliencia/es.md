---
title: 'Resiliencia: tiempos límite, reintentos y cortacircuitos'
slug: resiliencia
objective: Implementar tiempos límite, reintentos y un cortacircuitos en Go para que la caída de una dependencia no arrastre al servicio.
minutes: 50
---

## Situación real

El proveedor de pagos empieza a responder en 40 segundos. Tu servicio de pedidos lo llama con `http.Get`, que no tiene tiempo límite. En cinco minutos hay 9000 goroutines esperando, la memoria se agota y el proceso muere. Al reiniciarse, todos los clientes reintentan a la vez y vuelve a caer. El proveedor se recupera a los diez minutos; tu servicio tarda una hora. La avería era de otro, pero la caída fue tuya.

## El concepto

Cuatro defensas, y conviene ponerlas en este orden.

**1. Tiempo límite: la primera y la más importante.** `http.DefaultClient` no tiene ninguno. Crea tu propio cliente con `Timeout` y, además, usa un contexto por llamada. Decide el valor a partir de lo que tarda normalmente: si el 99 % responde en 300 ms, un segundo es razonable, y 30 no lo es.

**2. Reintentos: pocos, espaciados y solo si es seguro.** Sirven para fallos breves: una conexión cortada, un `503`, un `429`. Reglas:

- Un máximo pequeño: dos o tres intentos en total.
- Espera **exponencial** con una parte **aleatoria**, para que los clientes no vuelvan todos en el mismo instante.
- Solo operaciones **idempotentes**. Repetir un `POST` de cobro puede cobrar dos veces, salvo que envíes una clave de idempotencia.
- Nunca un `400` o un `404`: la respuesta será la misma.

**3. Cortacircuitos: dejar de insistir.** Cuenta los fallos seguidos. Al llegar a un umbral se **abre** y rechaza las llamadas al instante, sin gastar recursos ni castigar a un proveedor que intenta levantarse. Tras una espera, deja pasar una llamada de prueba (**semiabierto**): si va bien, se cierra; si no, espera otra vez.

**4. Un límite de concurrencia por dependencia.** Si solo 50 goroutines pueden estar llamando al proveedor de pagos, el resto del servicio sigue funcionando. En Go basta un canal con capacidad.

**Y al final, una respuesta digna.** Con el circuito abierto, decide qué ofreces: un dato en caché, una función desactivada o un `503` claro.

## Ejemplo trabajado

**Paso 1. Un cliente con límites, compartido por todo el proceso.**

```go
var client = &http.Client{Timeout: 2 * time.Second}

func getRate(ctx context.Context, url string) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
	if err != nil {
		return nil, err
	}
	resp, err := client.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		return nil, &StatusError{Code: resp.StatusCode}
	}
	return io.ReadAll(io.LimitReader(resp.Body, 1<<20))
}
```

Un `500` **no** es un `err` en Go: hay que mirar `StatusCode`. Cerrar el cuerpo permite reutilizar la conexión.

**Paso 2. Decide qué es transitorio en un solo sitio.**

```go
type StatusError struct{ Code int }

func (e *StatusError) Error() string { return "estado " + strconv.Itoa(e.Code) }

func isTransient(err error) bool {
	if status, ok := errors.AsType[*StatusError](err); ok {
		return status.Code == http.StatusTooManyRequests || status.Code >= 500
	}
	return !errors.Is(err, context.Canceled)
}
```

**Paso 3. Reintenta sin ignorar el contexto.**

```go
func retry[T any](ctx context.Context, attempts int, fn func(context.Context) (T, error)) (T, error) {
	var zero T
	for attempt := 1; ; attempt++ {
		value, err := fn(ctx)
		if err == nil {
			return value, nil
		}
		if attempt >= attempts || !isTransient(err) {
			return zero, err
		}
		base := 100 * time.Millisecond << (attempt - 1)
		select {
		case <-time.After(base/2 + rand.N(base/2)):
		case <-ctx.Done():
			return zero, ctx.Err()
		}
	}
}
```

El `select` es lo que diferencia una espera educada de un `time.Sleep`: si el cliente se va, el reintento se abandona. `rand.N` es de `math/rand/v2`.

**Paso 4. Calcula el peor caso.** Tres intentos de 2 segundos más las esperas suman unos 6,3 segundos. Si tu propio cliente solo espera 5, los reintentos no sirven. Pon un límite total con `context.WithTimeout` alrededor de `retry`.

**Paso 5. Rodea todo con el cortacircuitos.** Primero pregunta si puede salir la llamada; después informa del resultado. El del ejercicio recibe la hora como parámetro, y por eso se puede probar sin esperar.

:::callout[Práctica en tu máquina]{type="tip"}
Crea un `httptest.NewServer` que tarde 5 segundos y llámalo con `http.Get` y con tu cliente. En producción, valora `sony/gobreaker` para el cortacircuitos, y evita que varias capas reintenten a la vez: tres capas con tres intentos son 27 llamadas.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `http.Get` en producción | Goroutines que crecen sin parar | `http.Client` con `Timeout` |
| Reintentar sin espera aleatoria | Picos de tráfico cada pocos segundos | Espera exponencial con azar |
| Reintentar un cobro | Cargos duplicados | Clave de idempotencia |
| No cerrar `resp.Body` | Conexiones nuevas en cada llamada | `defer resp.Body.Close()` |
| Contar un `404` como fallo del circuito | Se abre con el proveedor sano | Contar solo errores transitorios |

## Criterio profesional

Empieza siempre por los tiempos límite: sin ellos, lo demás no actúa. Añade reintentos si tienes evidencia de fallos breves. El cortacircuitos merece la pena cuando la dependencia es lenta al fallar, recibe mucho tráfico y tienes algo útil que ofrecer en su lugar. Registra cada cambio de estado del circuito como un evento, porque suele ser el primer aviso de una avería ajena. Y ensaya la caída antes de que ocurra.

## Checklist

- [ ] Toda llamada externa tiene un tiempo límite acorde a su latencia normal.
- [ ] Reintento solo fallos transitorios de operaciones idempotentes.
- [ ] Las esperas crecen, llevan azar y respetan el contexto.
- [ ] El peor caso total cabe en el tiempo de quien me llama.
- [ ] He decidido qué responde el servicio con el circuito abierto.

:::callout[Idea clave]{type="key"}
Las dependencias fallan: limita lo que esperas, reintenta poco y con azar, y deja de llamar cuando insistir empeora las cosas.
:::
