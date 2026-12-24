---
title: Excepciones y liberación de recursos
slug: excepciones
objective: Manejar excepciones con filtros when, reintentar solo los fallos transitorios y liberar recursos con using.
minutes: 50
---

## Situación real

El servicio de cobros falla de madrugada y el registro solo dice «Error al cobrar». Hay un `catch (Exception)` que lo captura todo, lo anota sin detalle y sigue. Debajo de ese mensaje se escondían tres problemas: el proveedor tardaba demasiado en responder, había clientes borrados y existía un error de programación. Los tres se reintentaban cinco veces. Además, cada fallo dejaba una conexión abierta, hasta que la base de datos dejó de aceptar conexiones nuevas.

## El concepto

**Una excepción interrumpe el flujo normal** y sube por la pila de llamadas hasta que alguien la captura. Quien la captura debe **saber qué hacer con ella**. Si no lo sabe, es mejor dejarla pasar.

**Captura lo específico.** Los bloques `catch` se evalúan en orden: primero los tipos concretos y después los generales. Al revés no compila (CS0160).

**Filtros con `when`.** Un filtro decide si el bloque se aplica **antes** de capturar la excepción. Si devuelve `false`, la excepción sigue su camino como si ese `catch` no existiera:

```csharp
catch (Exception ex) when (IsTransient(ex) && attempt < maxAttempts)
```

**`throw;` conserva el origen.** `throw ex;` reinicia la traza de la pila y pierdes la línea en la que empezó el fallo (el analizador avisa con CA2200). Para relanzar, escribe `throw;` sin nada más. Para añadir contexto, lanza una excepción nueva y pasa la original como `InnerException`.

**`using` libera siempre.** Los archivos, las conexiones y las transacciones implementan `IDisposable`. Con `using var conexion = …;`, se llama a `Dispose` al salir del ámbito, haya error o no, y en orden inverso al de creación. Es la forma breve de un `try`/`finally`. Para recursos asíncronos existe `await using`.

**Cuándo no usar excepciones.** Son para lo excepcional: cuestan mucho más que un `if` y ocultan el flujo. Un formulario con datos incorrectos es un caso esperado: usa `TryParse`, devuelve null o un resultado con los errores. Los argumentos que nunca deberían llegar mal sí se protegen con excepciones, y .NET trae métodos listos: `ArgumentException.ThrowIfNullOrWhiteSpace(id)`.

**Transitorio o permanente.** Un fallo transitorio puede desaparecer solo: un tiempo de espera agotado, un 503, un 429. Uno permanente se repetirá siempre: un 404, datos inválidos, un bug. Reintentar un fallo permanente solo añade carga y retraso.

## Ejemplo trabajado

**Paso 1. Nombra qué es transitorio.** Un patrón lo describe en un solo sitio:

```csharp
static bool IsTransient(Exception ex) => ex is TimeoutException
    or TaskCanceledException { InnerException: TimeoutException }
    or HttpRequestException
    {
        StatusCode: HttpStatusCode.ServiceUnavailable or HttpStatusCode.TooManyRequests
    };
```

`HttpClient` señala su propio tiempo agotado con una `TaskCanceledException` cuya causa es `TimeoutException`; por eso aparece en el patrón.

**Paso 2. Reintenta con límite y espera creciente.**

```csharp
async Task<T> WithRetryAsync<T>(
    Func<CancellationToken, Task<T>> action, int maxAttempts, CancellationToken ct)
{
    for (var attempt = 1; ; attempt++)
    {
        try
        {
            return await action(ct);
        }
        catch (Exception ex) when (IsTransient(ex) && attempt < maxAttempts)
        {
            var wait = 200 * Math.Pow(2, attempt - 1) + Random.Shared.Next(100);
            await Task.Delay(TimeSpan.FromMilliseconds(wait), ct);
        }
    }
}
```

En el último intento el filtro devuelve `false`, y la excepción original llega intacta a quien llamó. No hace falta un segundo `catch`. La parte aleatoria de la espera evita que todos los clientes reintenten a la vez.

**Paso 3. Añade contexto en el límite del módulo.**

```csharp
sealed class PaymentUnavailableException(string paymentId, Exception inner)
    : Exception($"El pago {paymentId} no se pudo procesar", inner)
{
    public string PaymentId { get; } = paymentId;
}
```

El registro muestra qué pago falló, y la excepción interna conserva la causa técnica.

**Paso 4. Un único punto de captura general.** En ASP.NET Core, un manejador global registra lo inesperado una sola vez y responde un 500 sin detalles internos. Mostrar la traza al cliente revelaría información útil para un atacante.

**Paso 5. Cuidado con cobrar dos veces.** Un `TimeoutException` no dice si el cobro llegó a hacerse. Antes de reintentar una operación que mueve dinero, envía una clave de idempotencia para que el proveedor descarte el duplicado.

:::callout[Práctica en tu máquina]{type="tip"}
En un proyecto real no escribas tu propia política de reintentos: usa `Microsoft.Extensions.Http.Resilience`, que añade esperas, límites y cortacircuitos a `HttpClient`. Aquí la escribes a mano para entender qué decide por ti.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `catch (Exception)` vacío | Fallos que nadie ve | Capturar lo específico o dejar pasar |
| `throw ex;` | La traza empieza en el `catch` | `throw;` |
| Reintentar cualquier error | Llamadas inútiles ante un 404 | Filtro `when` con los transitorios |
| No liberar conexiones | Se agotan tras muchos fallos | `using` o `await using` |
| Excepciones para validar entradas | Mucho `catch` en el flujo normal | `TryParse` o un resultado con errores |

## Criterio profesional

Antes de escribir un `catch`, responde qué harás: **recuperarte**, **añadir contexto** o **traducir** el error en el borde. Si no es ninguna de las tres, sobra. Crea excepciones propias solo cuando alguien vaya a capturarlas de forma distinta. Registra cada fallo una sola vez, donde se decide qué hacer con él. Y no captures `OperationCanceledException` como si fuera un error: significa que alguien pidió parar.

## Checklist

- [ ] Cada `catch` tiene un motivo claro.
- [ ] Reintento solo fallos transitorios, con un máximo y con espera.
- [ ] Relanzo con `throw;` y conservo la causa en `InnerException`.
- [ ] Todo lo que es `IDisposable` está en un `using`.
- [ ] El cliente nunca ve trazas ni detalles internos.

:::callout[Idea clave]{type="key"}
Captura solo lo que sabes resolver: un filtro `when` separa lo transitorio de lo permanente, `throw;` conserva el origen y `using` libera los recursos pase lo que pase.
:::
