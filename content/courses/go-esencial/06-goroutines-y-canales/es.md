---
title: Goroutines, canales y pools de workers
slug: goroutines-y-canales
objective: Implementar un pool de workers con goroutines, canales y sync.WaitGroup que procese tareas en paralelo y conserve el orden de entrada.
minutes: 50
---

## Situación real

El servicio de catálogo genera cada noche las miniaturas de 200 000 imágenes, una tras otra: tarda 5 horas y a veces no termina antes de que abra la tienda. Un primer intento lanzó una goroutine por imagen. La máquina se quedó sin memoria, el proveedor de almacenamiento empezó a devolver errores 429 y el informe final salió desordenado. Necesitas **concurrencia controlada**: un número fijo de workers, resultados en el orden original y una forma limpia de esperar a que todo termine.

## El concepto

**Una goroutine es una función que se ejecuta de forma concurrente.** Se lanza con `go f()` y es muy barata: empieza con unos pocos KB de pila y el runtime reparte miles de ellas entre los hilos del sistema. Pero «barata» no significa «gratis». Cada goroutine que hace trabajo real consume memoria, conexiones o cuota de una API.

**Un canal comunica goroutines** y las sincroniza:

```go
jobs := make(chan Job)        // sin buffer: el envío espera a que alguien reciba
results := make(chan Result, 100) // con buffer: el envío solo espera si está lleno
```

Tres reglas sobre los canales:

1. **Cierra el canal desde el lado que envía**, cuando ya no habrá más valores. Enviar a un canal cerrado provoca un pánico.
2. `for v := range ch` recibe hasta que el canal se cierra. Es la forma natural de que un worker consuma tareas.
3. Si todas las goroutines quedan bloqueadas esperando, el runtime aborta con `fatal error: all goroutines are asleep - deadlock!`.

**`sync.WaitGroup` espera a un grupo de goroutines.** El patrón clásico es `wg.Add(1)`, `go func() { defer wg.Done(); … }()` y al final `wg.Wait()`. Desde Go 1.25 existe `wg.Go(func() { … })`, que hace el `Add` y el `Done` por ti.

**Carreras de datos.** Si dos goroutines acceden a la misma variable y al menos una escribe sin sincronizarse, hay una **carrera de datos** y el resultado es impredecible. Se evita de tres formas:

- **comunicando por canales** (una sola goroutine es dueña del dato);
- **protegiendo con `sync.Mutex`**;
- **haciendo que cada goroutine escriba en posiciones distintas** de un slice reservado de antemano.

El lema de Go: «no comuniques compartiendo memoria; comparte memoria comunicando».

**`select` y cancelación.** `select` espera a varios canales a la vez. Combinado con `context.Context`, permite abandonar una tarea cuando vence un plazo o el usuario cancela la petición:

```go
select {
case res := <-results:
	use(res)
case <-ctx.Done():
	return ctx.Err() // context.DeadlineExceeded o context.Canceled
}
```

## Ejemplo trabajado

**Paso 1. El pool de workers.** Un número fijo de goroutines lee tareas de un canal:

```go
type task struct {
	index int
	path  string
}

func thumbnails(paths []string, workers int) []string {
	out := make([]string, len(paths)) // una posición por tarea: sin carreras
	tasks := make(chan task)

	var wg sync.WaitGroup
	for range workers {
		wg.Go(func() {
			for t := range tasks {
				out[t.index] = resize(t.path)
			}
		})
	}
	for i, p := range paths {
		tasks <- task{index: i, path: p}
	}
	close(tasks) // el productor cierra: los workers salen de su range
	wg.Wait()
	return out
}
```

**Paso 2. Por qué conserva el orden.** Cada tarea lleva su `index` y cada worker escribe en `out[index]`. Las tareas terminan en cualquier orden, pero cada resultado cae en su sitio. Como cada posición la escribe una sola goroutine, no hay carrera de datos. Si cada worker hiciera `out = append(out, …)`, el orden dependería de qué tarea acaba antes, y además habría una carrera sobre `out`.

**Paso 3. El tamaño del pool.** Para trabajo de CPU, empieza con `runtime.NumCPU()` workers. Para trabajo de red, el límite lo pone el servicio externo: ajusta los workers a su cuota y, si hace falta, añade un limitador de ritmo como `golang.org/x/time/rate`.

**Paso 4. Plazo y cancelación.** En producción se pasa un `ctx` a cada `resize`. Si la ventana nocturna se acaba, `ctx.Done()` detiene a los workers de forma ordenada en lugar de matar el proceso.

:::callout[Práctica en tu máquina]{type="tip"}
Ejecuta tus tests con `go test -race ./...`: el detector de carreras instrumenta el binario e informa de cada acceso concurrente sin sincronizar. Prueba la versión con `append` desde los workers y verás el aviso `WARNING: DATA RACE`. Hazlo en tu equipo, porque el detector multiplica el consumo de memoria y CPU.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Una goroutine por elemento, sin límite | Memoria disparada, errores 429 del proveedor | Pool con un número fijo de workers |
| `append` a un slice compartido desde goroutines | `go test -race`, resultados desordenados o perdidos | Escribir por índice, mutex o un canal de resultados |
| Cerrar el canal desde el receptor | `panic: send on closed channel` | Cierra quien envía, y solo cuando ha terminado |
| Olvidar `wg.Wait()` | Resultados incompletos o vacíos | Esperar antes de leer los resultados |
| Goroutines que nunca terminan | Memoria y goroutines que crecen en `pprof` | `context` con plazo y salir en `ctx.Done()` |

## Criterio profesional

Añade concurrencia cuando haya **esperas independientes** (red, disco) o trabajo de CPU divisible, y siempre con un **límite**. Mide antes y después: con tareas muy cortas, la coordinación puede costar más de lo que ganas. Para cada goroutine que lanzas, debes poder responder dos preguntas: **quién la detiene** y **quién espera a que termine**. Para coordinar tareas con errores, el paquete `golang.org/x/sync/errgroup` combina el `WaitGroup` con la cancelación ante el primer fallo.

## Checklist

- [ ] El número de goroutines está acotado por un pool.
- [ ] Cada canal lo cierra quien envía.
- [ ] Ningún dato se escribe desde varias goroutines sin sincronizar.
- [ ] Espero a todas las goroutines antes de usar sus resultados.
- [ ] Las tareas largas reciben un `context` y respetan la cancelación.

:::callout[Idea clave]{type="key"}
Concurrencia controlada: un número fijo de workers que leen de un canal, resultados escritos por índice para conservar el orden, y un WaitGroup para saber cuándo ha terminado todo.
:::
