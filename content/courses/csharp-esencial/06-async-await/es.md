---
title: Asincronía con async y await
slug: async-await
objective: Escribir código asíncrono con async/await, Task.WhenAll y CancellationToken sin bloquear hilos ni perder excepciones.
minutes: 50
---

## Situación real

La página de resumen de un cliente tarda 900 ms: pide el perfil, los pedidos y las recomendaciones, uno detrás de otro, a 300 ms cada uno. Bajo carga es peor: con 200 usuarios a la vez, las peticiones se encolan aunque la CPU está al 10 %. En el código aparece `GetOrdersAsync(id).Result`, que mantiene un hilo parado mientras espera a la red. Y cuando un usuario cierra la pestaña, el servidor sigue trabajando para nadie.

## El concepto

**`await` espera sin ocupar un hilo.** Al llegar a un `await` sobre algo que aún no ha terminado, el método se suspende y **devuelve el hilo**, que atiende otra petición. Cuando llega la respuesta, el método continúa. La asincronía no hace más rápida una consulta: permite atender a más usuarios con los mismos hilos.

**Un método `async` devuelve `Task` o `Task<T>`.** La tarea representa el trabajo en curso: puede terminar bien, fallar o cancelarse. Si falla, la excepción se guarda en ella y se relanza al hacer `await`. Una tarea que nadie espera se lleva su error en silencio.

**Secuencial o concurrente.** La tarea empieza **al llamar al método**, no al esperarla:

```csharp
var a = await GetAAsync(); // B no empieza hasta que A termina
var b = await GetBAsync();

var taskA = GetAAsync();   // las dos empiezan ya
var taskB = GetBAsync();
await Task.WhenAll(taskA, taskB);
```

`Task.WhenAll` devuelve los resultados **en el orden de las tareas**, no en el que terminan. Si fallan varias, `await` relanza una sola excepción; todas quedan en la propiedad `Exception` de la tarea combinada.

**Async de principio a fin.** `.Result` y `.Wait()` bloquean el hilo. En aplicaciones de escritorio pueden causar un interbloqueo; en ASP.NET Core agotan los hilos disponibles bajo carga. Si un método espera algo asíncrono, él también debe ser `async`, y así hasta el controlador.

**`async void` solo para manejadores de eventos.** Quien llama no puede esperarlo ni capturar sus errores: una excepción dentro termina el proceso.

**Cancelación cooperativa.** Un `CancellationToken` avisa de que el resultado ya no interesa. No detiene nada por la fuerza: cada operación debe recibirlo y respetarlo. Por eso se pasa a todas las llamadas.

## Ejemplo trabajado

**Paso 1. Lanza en paralelo lo que no depende entre sí.** Los 900 ms se quedan en unos 300:

```csharp
app.MapGet("/customers/{id}/summary", async (string id, CustomerApi api, CancellationToken ct) =>
{
    var profile = api.GetProfileAsync(id, ct);
    var orders = api.GetOrdersAsync(id, ct);
    var tips = api.GetTipsAsync(id, ct);
    await Task.WhenAll(profile, orders, tips);
    return new Summary(await profile, await orders, await tips);
});
```

Después de `WhenAll`, cada `await` devuelve el resultado al instante. ASP.NET Core rellena `ct` y lo cancela si el cliente se desconecta.

**Paso 2. Pon un límite de tiempo.** Las recomendaciones son opcionales y no deben retrasar la página:

```csharp
using var cts = CancellationTokenSource.CreateLinkedTokenSource(ct);
cts.CancelAfter(TimeSpan.FromMilliseconds(400));
var tips = api.GetTipsAsync(id, cts.Token);
```

El token enlazado se cancela por cualquiera de los dos motivos: el cliente se fue o se agotó el tiempo. Al esperar `tips`, captura `OperationCanceledException` y devuelve una lista vacía si `ct` no se ha cancelado.

**Paso 3. Limita la concurrencia en los lotes.** Lanzar 10 000 llamadas con `WhenAll` tumbaría al proveedor. Para procesar muchos elementos:

```csharp
await Parallel.ForEachAsync(
    customerIds,
    new ParallelOptions { MaxDegreeOfParallelism = 8, CancellationToken = ct },
    async (id, token) => await api.SyncAsync(id, token));
```

**Paso 4. No compartas lo que no admite concurrencia.** Un `DbContext` de Entity Framework solo permite una operación a la vez. Para lanzar dos consultas en paralelo hacen falta dos contextos.

:::callout[Práctica en tu máquina]{type="tip"}
Crea dos métodos con `await Task.Delay(300)` y mide con `Stopwatch` la versión secuencial y la de `Task.WhenAll`. Después cambia un `await` por `.Result` y ejecuta `dotnet-counters monitor` bajo carga: verás crecer la cola del grupo de hilos.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `.Result` o `.Wait()` | Peticiones encoladas con la CPU baja | `await` hasta el punto de entrada |
| `await` dentro de un `foreach` sin necesidad | La duración es la suma de todas las llamadas | `Task.WhenAll` o `Parallel.ForEachAsync` |
| Olvidar un `await` | Aviso CS4014 y errores que desaparecen | Esperar la tarea |
| `async void` | El proceso termina sin pasar por el `catch` | Devolver `Task` |
| `await` dentro de `lock` | Error CS1996 | `SemaphoreSlim` con `WaitAsync` |

## Criterio profesional

Usa asincronía para esperar **entrada y salida**: red, disco, base de datos. Para cálculo intensivo no aporta nada, y envolverlo en `Task.Run` dentro de una petición web solo cambia un hilo por otro. Paraleliza lo independiente, siempre con un límite cuando el número de elementos lo decide el usuario. Acepta un `CancellationToken` en todo método público asíncrono y pásalo hasta el final. Y decide para cada llamada qué ocurre si tarda, si falla y si nadie espera ya la respuesta.

## Checklist

- [ ] No hay `.Result`, `.Wait()` ni `async void` en mi código de servidor.
- [ ] Lo independiente se lanza junto y se espera con `Task.WhenAll`.
- [ ] El `CancellationToken` llega hasta la última llamada.
- [ ] Los lotes tienen un máximo de concurrencia.
- [ ] Ninguna tarea se queda sin esperar.

:::callout[Idea clave]{type="key"}
`await` libera el hilo mientras esperas. Lanza junto lo independiente, espera todo lo que lanzas, pasa el token de cancelación y nunca bloquees con `.Result`.
:::
