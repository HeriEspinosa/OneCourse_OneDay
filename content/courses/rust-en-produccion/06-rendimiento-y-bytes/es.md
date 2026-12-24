---
title: Rendimiento medido y lectura sin copias
slug: rendimiento-y-bytes
objective: Optimizar un lector de datos binarios en Rust prestando slices, midiendo antes y evitando pánicos con entradas corruptas.
minutes: 50
---

## Situación real

El almacén tiene 3000 sensores que envían tramas binarias. El lector actual convierte cada mensaje en un `Vec`, después en un `String` y después en otro struct: con 50 000 mensajes por segundo, el 40 % de la CPU se va en reservar y copiar memoria. Peor aún, cuando una trama llega cortada, `bytes[4]` entra en pánico y se pierde la conexión con todos los sensores. Alguien propone `unsafe` para ir más rápido. Hay opciones mejores.

## El concepto

**Mide en modo `--release`.** La versión de desarrollo puede ser decenas de veces más lenta y no dice nada útil. Tres herramientas:

- `cargo bench` con `criterion`: compara dos versiones con estadística.
- Un perfilador, como `samply` o `cargo flamegraph`: enseña dónde se va el tiempo.
- Un contador de reservas, como `dhat`: enseña cuántas veces pides memoria.

**Lo que suele costar es reservar memoria,** no calcular. Señales habituales: `clone()` y `to_string()` dentro de un bucle, `collect()` intermedios y `format!` para comparar. Alternativas: prestar con `&str` y `&[u8]`, reutilizar un `Vec` con `clear()` y pedir la capacidad de una vez con `Vec::with_capacity`.

**Leer sin copiar.** Un tipo con tiempo de vida puede **señalar** dentro del búfer original:

```rust
struct Frame<'a> {
    kind: u8,
    payload: &'a [u8],
}
```

`'a` promete que la trama no vive más que el búfer. El compilador lo comprueba.

**Los límites se comprueban siempre.** `bytes[i]` entra en pánico si `i` está fuera. Con datos externos, usa métodos que devuelven `Option`: `get(i)`, `split_at_checked(n)`, `split_first_chunk::<4>()`. Junto con `?`, el código queda más corto que con índices.

**El orden de los bytes se declara.** Un entero de 16 bits en la red suele ir en *big-endian*: `u16::from_be_bytes([high, low])`. Usar la variante equivocada convierte un 4 en un 1024.

**Texto externo no es `&str` hasta comprobarlo.** `std::str::from_utf8` valida y presta, sin copiar.

**`unsafe` no apaga las comprobaciones, te las encarga a ti.** Permite, entre otras cosas, seguir punteros y llamar a C. Si te equivocas, el resultado es comportamiento indefinido, no un pánico. En código de aplicación rara vez hace falta.

## Ejemplo trabajado

El formato es sencillo: tipo (1 byte), longitud (2 bytes) y datos.

**Paso 1. Separa una trama sin índices.**

```rust
fn split_frame(bytes: &[u8]) -> Option<(Frame<'_>, &[u8])> {
    let (&[kind, high, low], rest) = bytes.split_first_chunk::<3>()?;
    let length = usize::from(u16::from_be_bytes([high, low]));
    let (payload, rest) = rest.split_at_checked(length)?;
    Some((Frame { kind, payload }, rest))
}
```

Si faltan bytes en cualquier punto, devuelve `None`. No hay forma de salirse del búfer, aunque la longitud diga 65 535.

**Paso 2. Distingue «incompleto» de «corrupto».** En TCP, un mensaje puede llegar en dos lecturas. `None` significa «espera más datos», no «error»: conserva lo que tienes y vuelve a intentarlo tras la siguiente lectura. Pon un tamaño máximo, o un cliente malicioso podrá pedirte que esperes para siempre.

**Paso 3. Ofrece un iterador.**

```rust
struct Frames<'a> {
    rest: &'a [u8],
}

impl<'a> Iterator for Frames<'a> {
    type Item = Frame<'a>;

    fn next(&mut self) -> Option<Frame<'a>> {
        let (frame, rest) = split_frame(self.rest)?;
        self.rest = rest;
        Some(frame)
    }
}

let loud = Frames { rest: &buffer }.filter(|f| f.kind == 2).count();
```

Recorre todo el búfer sin una sola reserva de memoria. Quien necesite guardar una trama hace la copia, y solo de esa.

**Paso 4. Compara y decide.**

```rust
fn bench_frames(c: &mut Criterion) {
    let buffer = sample_buffer(10_000);
    c.bench_function("frames prestadas", |b| {
        b.iter(|| Frames { rest: black_box(&buffer) }.count())
    });
}
```

`black_box` impide que el optimizador elimine el trabajo cuyo resultado no se usa.

**Paso 5. Ajusta el perfil al final.** En `Cargo.toml`, `lto = "thin"` y `codegen-units = 1` dentro de `[profile.release]` suelen dar una mejora moderada a cambio de compilar más despacio. Es lo último, no lo primero.

:::callout[Práctica en tu máquina]{type="tip"}
Escribe la versión con copias y la prestada, y compáralas con `criterion`. Después usa `cargo fuzz` sobre `split_frame` durante un minuto: con índices directos encontrará un pánico en segundos; con esta versión, no.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Medir sin `--release` | Cifras absurdas | `cargo bench` o `cargo run --release` |
| `bytes[i]` con datos externos | Pánico ante una trama corta | `get`, `split_at_checked` |
| `to_vec()` o `to_string()` por costumbre | Muchas reservas en el perfil | Prestar y copiar solo al guardar |
| Fiarse de la longitud recibida | Reserva de gigabytes | Un máximo antes de reservar |
| `unsafe` para ahorrar una comprobación | Fallos que no se reproducen | Iteradores y `chunks_exact`, que ya la evitan |

## Criterio profesional

Optimiza lo que el perfil señala y para cuando sea suficiente. Un tipo con tiempo de vida es más rápido, pero también más difícil de guardar y de mover entre tareas: úsalo en el camino caliente y convierte a tipos propios en el borde. Para formatos complejos, `nom` o `winnow` evitan errores a mano. Si necesitas `unsafe`, aíslalo en una función pequeña, documenta con `// SAFETY:` por qué es correcto y pásale Miri. Y guarda las mediciones junto al cambio.

## Checklist

- [ ] He medido antes y después, en modo `--release`.
- [ ] El camino caliente no reserva memoria por mensaje.
- [ ] Ninguna entrada externa se lee con índices directos.
- [ ] Las longitudes recibidas tienen un máximo.
- [ ] No hay `unsafe` sin una razón medida y documentada.

:::callout[Idea clave]{type="key"}
Primero mide, después deja de copiar. Prestar slices y usar métodos que devuelven `Option` da un lector rápido que ninguna entrada puede tumbar.
:::
