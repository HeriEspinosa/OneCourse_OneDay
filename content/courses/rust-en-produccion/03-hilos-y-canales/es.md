---
title: Hilos, canales y datos compartidos
slug: hilos-y-canales
objective: Implementar trabajo repartido entre hilos en Rust con thread::scope, canales y mapas locales sin carreras ni bloqueos innecesarios.
minutes: 50
---

## Situación real

El resumen nocturno de logs procesa 200 millones de líneas en un solo hilo y ya tarda cinco horas. La máquina tiene 16 núcleos y 15 están parados. Un compañero lo paralelizó con un contador global protegido por un `Mutex`, y pasó a tardar siete horas. El programa era correcto, sin una sola carrera de datos, porque Rust no lo habría dejado compilar. Pero correcto no significa rápido.

## El concepto

**El compilador revisa la concurrencia.** Dos traits lo hacen posible:

- `Send`: el valor se puede **mover** a otro hilo.
- `Sync`: el valor se puede **compartir** por referencia entre hilos.

Se derivan solos. `Rc` no es `Send`, porque su contador no es atómico, y `RefCell` no es `Sync`. Usarlos entre hilos produce un error de compilación, no un fallo una vez al mes.

**`thread::spawn` y `thread::scope`.** Un hilo lanzado con `spawn` puede vivir más que la función que lo creó, así que solo acepta datos propios (`move`) o compartidos con `Arc`. Con `scope`, todos los hilos terminan antes de salir del bloque y, por eso, pueden **prestar** datos locales sin copiarlos ni envolverlos.

**Tres formas de repartir trabajo, de más simple a más compleja:**

1. **Dividir y unir.** Cada hilo recibe un trozo, calcula su resultado parcial y al final se combinan. No hay nada compartido y es casi siempre lo más rápido.
2. **Canales.** `mpsc::channel` lleva mensajes de varios productores a un consumidor. Enviar un valor transfiere su propiedad. `sync_channel(n)` limita la cola: si el consumidor va lento, el productor espera en lugar de llenar la memoria.
3. **Estado compartido.** `Arc<Mutex<T>>` o `RwLock`. Necesario a veces, pero cada bloqueo es un punto donde los hilos hacen cola.

**El `Mutex` contiene el dato.** Para llegar a él hay que llamar a `lock()`, así que no se puede olvidar. El bloqueo se libera cuando el *guard* sale del ámbito. Si un hilo entra en pánico con el bloqueo tomado, el `Mutex` queda **envenenado**, y los siguientes `lock()` devuelven un error.

**Los atómicos** (`AtomicU64`) bastan para un contador o una bandera.

## Ejemplo trabajado

**Paso 1. Escribe primero la versión secuencial de un trozo.**

```rust
fn total_ms(samples: &[u64]) -> u64 {
    samples.iter().sum()
}
```

**Paso 2. Reparte con `scope`.**

```rust
use std::thread;

fn parallel_total(samples: &[u64], workers: usize) -> u64 {
    let chunk_size = samples.len().div_ceil(workers.max(1)).max(1);
    thread::scope(|scope| {
        let handles: Vec<_> = samples
            .chunks(chunk_size)
            .map(|chunk| scope.spawn(move || total_ms(chunk)))
            .collect();
        handles.into_iter().map(|h| h.join().expect("pánico en un hilo")).sum()
    })
}
```

Tres detalles importantes. `div_ceil` redondea hacia arriba, así que no se pierde el resto. `.max(1)` evita `chunks(0)`, que entra en pánico. Y el `collect` lanza **todos** los hilos antes de esperar al primero: sin él, los iteradores perezosos lanzarían uno, lo esperarían y lanzarían el siguiente, es decir, trabajo en serie.

**Paso 3. Usa un canal cuando los datos llegan poco a poco.**

```rust
use std::sync::mpsc;

fn longest_line(lines: impl Iterator<Item = String> + Send) -> usize {
    let (sender, receiver) = mpsc::sync_channel::<String>(1000);
    thread::scope(|scope| {
        scope.spawn(move || {
            for line in lines {
                if sender.send(line).is_err() {
                    break; // el receptor ya no existe
                }
            }
        }); // aquí se libera `sender` y el receptor sabe que no hay más
        receiver.iter().map(|line| line.len()).max().unwrap_or(0)
    })
}
```

El bucle del receptor termina cuando se liberan **todos** los emisores. Olvidar uno vivo es la causa típica de un programa que nunca acaba.

**Paso 4. Mide.** El número de hilos útil para cálculo es `thread::available_parallelism()`. Más hilos que núcleos añaden cambios de contexto, no velocidad. Y con pocos datos, lanzar hilos cuesta más que el trabajo.

:::callout[Práctica en tu máquina]{type="tip"}
Compara tres versiones con `cargo run --release` sobre diez millones de números: secuencial, `Mutex` por elemento y dividir y unir. Después prueba `rayon`: `samples.par_iter().sum::<u64>()` hace el reparto en una línea.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Un `Mutex` tomado por elemento | Más hilos, más lento | Acumular en local y unir al final |
| Esperar cada hilo al lanzarlo | No hay mejora de tiempo | `collect` de los *handles* antes de `join` |
| Un emisor que sigue vivo | El receptor no termina nunca | Mover o liberar todos los emisores |
| Dos bloqueos en distinto orden | El programa se queda parado | Un orden fijo o un solo bloqueo |
| Canal sin límite | La memoria crece si el consumidor va lento | `sync_channel(n)` |

## Criterio profesional

Usa hilos para **cálculo** y async para muchas esperas de red. Para datos en memoria, `rayon` resuelve la mayoría de los casos con menos código que hilos a mano. Reserva el estado compartido para lo que de verdad lo es, y mantén el bloqueo el menor tiempo posible, sin operaciones lentas dentro. Antes de paralelizar, mide y optimiza la versión secuencial: a veces basta con dejar de reservar memoria en cada vuelta.

## Checklist

- [ ] He medido la versión secuencial en modo `--release`.
- [ ] Cada hilo trabaja con su propio acumulador.
- [ ] El reparto cubre todos los elementos, también el resto.
- [ ] Los canales tienen límite y todos los emisores se liberan.
- [ ] Ningún bloqueo se mantiene durante una operación lenta.

:::callout[Idea clave]{type="key"}
Rust impide las carreras, no las colas: reparte los datos, acumula en cada hilo y une al final. Comparte estado solo cuando no haya otra salida.
:::
