---
title: Préstamos, referencias y slices
slug: prestamos
objective: Implementar funciones que recorren datos prestados con referencias y slices (&str, &[T]) respetando las reglas del borrow checker.
minutes: 50
---

## Situación real

El servicio de ingesta ya compila, pero el perfilador muestra que el 40 % del tiempo de CPU se va en reservar memoria: cada línea de log se convierte en varios `String` nuevos (método, ruta, código de estado) solo para filtrarlas y descartar la mayoría después. Tu responsable te pide que el análisis trabaje **sobre el texto original**, sin copiarlo. Para eso necesitas préstamos y slices, y entender por qué el compilador a veces los rechaza.

## El concepto

Un **préstamo** (`&T`) es una referencia a un valor que tiene otro dueño. Permite usar el dato sin moverlo y sin copiarlo; cuando el préstamo termina, el dueño sigue intacto.

Hay dos clases de préstamo y una regla que el compilador verifica siempre, el **borrow checker**:

- `&T` (compartido): de solo lectura. Puede haber **muchos a la vez**.
- `&mut T` (exclusivo): permite modificar. Puede haber **uno solo**, y mientras exista no puede haber ningún `&T` del mismo valor.

Resumido: **muchos lectores o un único escritor, nunca las dos cosas a la vez**. Esta regla elimina, en tiempo de compilación, las carreras de datos y los iteradores invalidados que en otros lenguajes aparecen en producción.

Además, **una referencia nunca puede vivir más que su dueño**. Si el compilador no puede demostrarlo, rechaza el código.

**Slices.** Un slice es un préstamo de una **parte contigua** de una colección:

- `&str` es un slice de texto UTF-8: puede apuntar a un `String`, a un literal o a un trozo de otro `&str`.
- `&[T]` es un slice de elementos: puede apuntar a un `Vec<T>`, a un array o a un trozo de ellos.

Un slice ocupa dos palabras (puntero y longitud) y crearlo no copia nada. Por eso las funciones que solo leen texto reciben `&str` y no `&String`: aceptan cualquier origen gracias a la **deref coercion**, que convierte `&String` en `&str` automáticamente.

**Tiempos de vida (lifetimes).** Cuando una función devuelve una referencia, el compilador necesita saber **de qué argumento** proviene para garantizar que no sobrevive a su dueño. En los casos simples lo deduce solo (**elisión**): si hay un único parámetro de referencia, la salida toma prestado de él. Si hay varios, lo anotas:

```rust
fn longest<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() >= b.len() { a } else { b }
}
```

`'a` no cambia cuánto vive nada: solo declara la relación «la salida vive como mucho lo que vivan las entradas».

## Ejemplo trabajado

**Paso 1. La versión que copia.**

```rust
struct Request { method: String, path: String, status: u16 }

fn parse(line: &str) -> Option<Request> {
    let mut parts = line.split_whitespace();
    Some(Request {
        method: parts.next()?.to_string(), // reserva
        path: parts.next()?.to_string(),   // reserva
        status: parts.next()?.parse().ok()?,
    })
}
```

Cada línea reserva dos `String` aunque luego se descarte.

**Paso 2. La versión que presta.** El struct guarda slices del texto original y declara su tiempo de vida:

```rust
struct Request<'a> { method: &'a str, path: &'a str, status: u16 }

fn parse(line: &str) -> Option<Request<'_>> {
    let mut parts = line.split_whitespace();
    Some(Request {
        method: parts.next()?,
        path: parts.next()?,
        status: parts.next()?.parse().ok()?,
    })
}
```

`split_whitespace` devuelve `&str` que apuntan dentro de `line`: no hay ninguna reserva.

**Paso 3. Filtra con préstamos.**

```rust
fn errors<'a>(lines: &'a [String]) -> Vec<Request<'a>> {
    lines.iter().filter_map(|l| parse(l)).filter(|r| r.status >= 500).collect()
}
```

Solo se reserva el `Vec` del resultado, y sus elementos son referencias a `lines`.

**Paso 4. Lo que el compilador impide.** Si intentas devolver un `Request` construido a partir de un `String` local, obtienes `E0515: cannot return value referencing local variable`: el texto moriría al salir de la función. Y si haces `lines.push(...)` mientras conservas el resultado de `errors(&lines)`, obtienes `E0502`: no puedes tomar un préstamo exclusivo mientras hay compartidos vivos. Ese `push` podría reubicar el vector y dejar colgadas todas las referencias.

:::callout[Práctica en tu máquina]{type="tip"}
Mide la diferencia con `cargo bench` o, más simple, con `std::time::Instant`: genera 1 000 000 de líneas, procésalas con la versión del paso 1 y con la del paso 3, y compara el tiempo y la memoria máxima (`/usr/bin/time -v` en Linux). Es un experimento que conviene hacer en tu equipo, no en un entorno de prácticas limitado.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Recibir `&String` o `&Vec<T>` | Firmas que no aceptan literales ni trozos | Recibir `&str` o `&[T]` |
| Devolver una referencia a un local | `E0515` o `E0106: missing lifetime specifier` | Devolver un valor con dueño (`String`) o prestar del argumento |
| Modificar una colección mientras se recorre | `E0502` o `E0499` | Recolectar los cambios y aplicarlos después, o usar `retain` |
| Cortar texto por bytes sin cuidado | Pánico `byte index is not a char boundary` | Usar `split`, `char_indices` o métodos que respetan UTF-8 |
| Llenar todo de `'a` | Firmas ilegibles | Confiar en la elisión y anotar solo cuando el compilador lo pide |

## Criterio profesional

Presta por defecto en los parámetros: `&str`, `&[T]` y `&T` hacen las funciones más baratas y más fáciles de reutilizar. Devuelve valores con dueño cuando el resultado debe sobrevivir a la entrada, por ejemplo si lo guardas en una caché o lo envías a otro hilo. Los structs que contienen referencias (`Request<'a>`) son ideales para procesar un lote y descartarlo, pero contagian su tiempo de vida a todo lo que los contiene. Si un tipo va a vivir mucho, suele compensar que sea dueño de sus datos.

Cuando el borrow checker rechaza tu código, no lo veas como un obstáculo. Casi siempre señala un error real: un dato que podría cambiar o desaparecer mientras alguien lo lee.

## Checklist

- [ ] Mis funciones de solo lectura reciben `&str` o `&[T]`, no `&String` ni `&Vec<T>`.
- [ ] Sé explicar la regla: muchos `&T` o un único `&mut T`.
- [ ] Cuando devuelvo una referencia, sé de qué argumento procede.
- [ ] No modifico una colección mientras hay préstamos vivos de ella.
- [ ] Corto texto con métodos que respetan UTF-8.

:::callout[Idea clave]{type="key"}
Un préstamo te deja usar datos ajenos sin copiarlos: muchos lectores o un único escritor, y nunca más tiempo del que vive el dueño.
:::
