---
title: Async con Tokio
slug: async-con-tokio
objective: Diagnosticar código asíncrono en Rust con Tokio que bloquea el runtime, pierde tareas o cancela trabajo a medias.
minutes: 50
---

## Situación real

Tu servicio de reservas consulta tres proveedores por petición. Usa `async` en todas partes y, aun así, con 100 usuarios se atasca: las respuestas llegan en ráfagas y hasta `/health` tarda segundos. La CPU está ocupada en un solo núcleo. Además, algunas confirmaciones por correo no se envían nunca, sin ningún error en el registro. El código compila, y el compilador de Rust es exigente, pero no puede avisarte de que estás bloqueando el runtime.

## El concepto

**Un futuro no hace nada hasta que se espera.** Llamar a una función `async` devuelve un `Future`: una descripción del trabajo. Se ejecuta al hacer `.await` o al entregarlo al runtime. Olvidar el `.await` produce un aviso del compilador (*futures do nothing unless you `.await` or poll them*).

**Tokio reparte tareas entre pocos hilos.** Una tarea cede su hilo **solo en los `.await`**. Entre dos `.await`, el código debe ser corto: si calcula durante 200 ms o llama a `std::thread::sleep`, ese hilo no atiende a nadie más. Eso es *bloquear el runtime*.

- Para esperar: `tokio::time::sleep`, nunca `std::thread::sleep`.
- Para código bloqueante o cálculo largo: `tokio::task::spawn_blocking`, que usa hilos aparte.

**Concurrencia dentro de una función o en tareas:**

- `tokio::join!(a, b)` avanza varios futuros a la vez en la misma tarea y espera a todos. `try_join!` termina al primer error.
- `tokio::spawn(f)` crea una tarea independiente que **empieza de inmediato**. Devuelve un `JoinHandle`: si lo descartas, la tarea sigue, pero pierdes su resultado y sus errores.
- `JoinSet` agrupa tareas y las entrega según terminan. Al liberarlo, cancela las que queden.

**Cancelar es dejar de avanzar.** Si se descarta un futuro, se detiene en el `.await` donde estuviera. Ocurre con `timeout`, con las ramas perdedoras de `select!` y cuando un cliente se desconecta. Por eso, una operación con dos pasos que deben ir juntos puede quedar a medias.

**`Send` a través de un `.await`.** Una tarea puede cambiar de hilo en cada `.await`, así que todo lo que conserve debe ser `Send`. Un `MutexGuard` de la biblioteca estándar no lo es, y el compilador lo rechaza: *future cannot be sent between threads safely*.

## Ejemplo trabajado

**Paso 1. Consulta a la vez, con límite de tiempo.**

```rust
async fn quotes(seat: u32) -> Result<(Quote, Quote), QuoteError> {
    let both = async { tokio::try_join!(fetch_quote("norte", seat), fetch_quote("sur", seat)) };
    tokio::time::timeout(Duration::from_millis(800), both)
        .await
        .map_err(|_| QuoteError::Timeout)?
}
```

Dos llamadas de 300 ms tardan unos 300 ms, no 600. Si vence el tiempo, ambas se cancelan.

**Paso 2. Saca el trabajo pesado del runtime.**

```rust
let pdf = tokio::task::spawn_blocking(move || render_ticket(&booking)).await?;
```

`/health` vuelve a responder al instante, porque generar el PDF ya no ocupa los hilos de Tokio.

**Paso 3. No pierdas errores en tareas sueltas.** El correo se enviaba con `tokio::spawn(send_email(…))` y nadie miraba el resultado:

```rust
let mut tasks = JoinSet::new();
for booking in bookings {
    tasks.spawn(send_email(booking));
}
while let Some(result) = tasks.join_next().await {
    match result {
        Ok(Ok(())) => {}
        Ok(Err(error)) => tracing::error!(%error, "correo no enviado"),
        Err(error) => tracing::error!(%error, "la tarea terminó con pánico"),
    }
}
```

Hay dos niveles de error: el de tu función y el `JoinError`, que indica pánico o cancelación.

**Paso 4. Suelta el bloqueo antes de esperar.**

```rust
let user = {
    let sessions = state.sessions.lock().unwrap();
    sessions.get(&token).cloned()
}; // el bloqueo se libera aquí
let profile = load_profile(user).await;
```

`std::sync::Mutex` es correcto en código asíncrono si el bloqueo es breve y no cruza un `.await`. `tokio::sync::Mutex` es para cuando tenga que cruzarlo.

**Paso 5. Apaga con orden.** Un `CancellationToken`, del paquete `tokio-util`, avisa a las tareas. Cada una lo comprueba en un `select!`, termina lo que tiene entre manos y sale. `main` espera a todas con un tiempo máximo.

:::callout[Práctica en tu máquina]{type="tip"}
Crea un servicio con dos rutas: una que haga `std::thread::sleep` de 3 segundos y `/health`. Lanza tantas peticiones a la primera como núcleos tengas y llama a `/health`. Repite con `tokio::time::sleep`. Para verlo en directo, prueba `tokio-console`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `std::thread::sleep` o cálculo largo en una tarea | Todo el servicio se atasca | `tokio::time::sleep` o `spawn_blocking` |
| `.await` uno tras otro sin dependencia | La latencia es la suma | `join!` o `try_join!` |
| `tokio::spawn` sin mirar el resultado | Errores que nadie ve | `JoinSet` o esperar el *handle* |
| Un bloqueo que cruza un `.await` | El future no es `Send` | Limitar su ámbito |
| Lanzar una tarea por elemento sin tope | Memoria y conexiones agotadas | `Semaphore` o `buffer_unordered(n)` |

## Criterio profesional

Usa async cuando el programa pase el tiempo **esperando** a muchas cosas; para cálculo, hilos o `rayon`. No hagas asíncrona una función que no espera nada: `async` se contagia a todo el que la llama. Elige un solo runtime, que en la práctica es Tokio, y bibliotecas compatibles. Y ante cada `select!` o `timeout`, pregúntate qué pasa si el futuro se corta justo en ese `.await`: si la respuesta es «se cobra pero no se guarda», muévelo a una tarea propia.

## Checklist

- [ ] Ninguna tarea calcula ni bloquea entre dos `.await`.
- [ ] Lo independiente se espera junto, con un límite de tiempo.
- [ ] Cada tarea lanzada tiene quien recoja su resultado.
- [ ] Ningún bloqueo estándar cruza un `.await`.
- [ ] Sé qué queda a medias si se cancela cada operación.

:::callout[Idea clave]{type="key"}
En Tokio, una tarea solo cede el hilo en cada `.await`. No bloquees entre ellos, recoge el resultado de lo que lanzas y piensa qué ocurre si se cancela.
:::
