---
title: Ownership y movimientos
slug: ownership
objective: Predecir qué valores se mueven, se copian o se liberan en un programa Rust y corregir el error E0382 sin clonar de más.
minutes: 50
---

## Situación real

Tu equipo migra a Rust el servicio que ingiere los logs de 300 microservicios. En Python consumía 2 GB de RAM y sufría pausas del recolector de basura en las horas pico. La primera versión en Rust no compila: el compilador marca diez veces `error[E0382]: borrow of moved value` en el código que reparte cada lote de líneas entre el parser y el archivador. Un compañero propone «poner `.clone()` hasta que compile». Antes de aceptarlo, tienes que entender qué protege ese error y cómo corregirlo sin duplicar megabytes de texto en cada lote.

## El concepto

Rust gestiona la memoria **sin recolector de basura y sin `free` manual**. Lo consigue con tres reglas de **ownership** (propiedad) que el compilador verifica antes de ejecutar nada:

1. Cada valor tiene **un único dueño**: la variable que lo contiene.
2. Solo puede haber **un dueño a la vez**.
3. Cuando el dueño sale de su ámbito, el valor se **libera** (`drop`) automáticamente.

**Mover.** Asignar un valor que vive en el heap (`String`, `Vec<T>`, `Box<T>`…) a otra variable, o pasarlo a una función, **transfiere la propiedad**. La variable original queda inutilizable:

```rust
let batch = vec![String::from("GET /health 200")];
let archived = batch;        // la propiedad pasa a `archived`
println!("{}", batch.len()); // error[E0382]: borrow of moved value: `batch`
```

No se copia el contenido del vector: solo se copian tres palabras de la pila (puntero, longitud y capacidad), y el compilador «da de baja» a `batch`. Si las dos variables pudieran liberar el mismo buffer, habría un **doble free**, uno de los fallos de memoria más peligrosos de C y C++. La regla 2 lo hace imposible.

**Copiar.** Los tipos pequeños que viven por completo en la pila implementan el trait `Copy`: enteros, `f64`, `bool`, `char` y las tuplas o arrays formados solo por ellos. Al asignarlos se duplican y la variable original sigue siendo válida:

```rust
let status = 200;
let other = status;          // copia de 4 bytes
println!("{status} {other}"); // compila
```

**Clonar.** `.clone()` crea una **copia profunda explícita**: reserva memoria nueva y duplica el contenido. Es legítimo cuando de verdad necesitas dos datos independientes, pero cuesta tiempo y memoria proporcionales al tamaño.

**Liberar.** Al cerrar el ámbito del dueño, Rust llama a `drop` en orden inverso de declaración. Ese mismo mecanismo (RAII) cierra archivos, sockets y bloqueos sin `finally` ni `defer`.

**Funciones.** Pasar un `String` a `fn archive(batch: Vec<String>)` lo mueve dentro de la función: al terminar, la función lo libera, salvo que lo devuelva. Por eso el patrón habitual es **prestar** (`&batch`), el tema del siguiente concepto, en lugar de mover.

Un modelo mental útil: **el ownership es un contrato de quién limpia**. En cada línea, cada valor tiene exactamente una variable responsable de liberarlo, y el compilador rechaza cualquier línea que rompa el contrato.

## Ejemplo trabajado

**Paso 1. El código que no compila.**

```rust
fn parse(lines: Vec<String>) -> usize { lines.len() }
fn archive(lines: Vec<String>) { /* escribe en disco */ }

let batch = read_batch();   // Vec<String> con 50 000 líneas
let parsed = parse(batch);  // `batch` se mueve a parse
archive(batch);             // error[E0382]: use of moved value
```

**Paso 2. Lee el diagnóstico completo.** El compilador señala tres sitios: dónde se creó `batch`, dónde se movió (`parse(batch)`) y dónde se usó después. También sugiere: `consider cloning the value`. Esa sugerencia compila, pero duplica 50 000 cadenas en cada lote.

**Paso 3. Pregunta quién necesita la propiedad.** `parse` solo **lee** las líneas: no necesita ser su dueño. `archive` sí las consume para escribirlas y liberarlas. La firma correcta para `parse` es `fn parse(lines: &[String]) -> usize`.

**Paso 4. Corrige sin clonar.**

```rust
let parsed = parse(&batch); // préstamo: `batch` sigue siendo el dueño
archive(batch);             // ahora sí se mueve, y es su último uso
```

**Paso 5. Verifica el coste.** La versión con `.clone()` reservaba otra vez toda la memoria del lote. La versión con préstamo no reserva nada extra: el lote se recorre una vez y se libera dentro de `archive`.

:::callout[Práctica en tu máquina]{type="tip"}
Con Rust 1.85 o posterior (edición 2024), ejecuta `cargo new ingest && cd ingest`, pega el código del paso 1 en `src/main.rs` y ejecuta `cargo build`. Lee el error completo y después ejecuta `rustc --explain E0382`. Aplica la corrección del paso 4 y comprueba que `cargo build` termina sin errores.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Clonar para «callar» al compilador | `.clone()` en bucles o sobre colecciones grandes | Cambiar la firma para recibir `&T` o `&[T]` |
| Mover dentro de un bucle | `E0382` en la segunda iteración | Iterar con `for item in &items` o mover fuera del bucle |
| Creer que `let b = a` copia un `String` | `a` deja de estar disponible | Distinguir los tipos `Copy` de los que se mueven |
| Pasar por valor a funciones que solo leen | Funciones que reciben `String` o `Vec<T>` sin consumirlos | Recibir `&str` o `&[T]` |
| Mover un campo de un struct prestado | `E0507: cannot move out of … which is behind a … reference` | Usar `std::mem::take`, `.clone()` deliberado o devolver la propiedad |

## Criterio profesional

**Mueve** cuando la función consume el dato (lo guarda, lo envía a otro hilo o lo transforma en otra cosa). **Presta** cuando solo lo lee o lo modifica temporalmente. **Clona** solo cuando necesitas dos copias independientes de verdad, por ejemplo para conservar una instantánea antes de mutar.

Un `.clone()` sobre un `String` de 20 bytes en una ruta fría es irrelevante. El mismo `.clone()` sobre un `Vec` de 50 000 líneas por petición es un problema de memoria. Cuando revises código Rust, no prohíbas `.clone()`: pregunta qué se clona, cuánto pesa y cuántas veces por segundo.

Para datos compartidos de solo lectura entre varios dueños existen `Rc<T>` (un hilo) y `Arc<T>` (varios hilos): clonan un contador, no el contenido.

## Checklist

- [ ] Sé decir, para cada variable, si su tipo es `Copy` o se mueve.
- [ ] Leo los tres puntos que marca `E0382`: creación, movimiento y uso posterior.
- [ ] Las funciones que solo leen reciben `&T`, `&str` o `&[T]`.
- [ ] Cada `.clone()` que dejo tiene una razón que puedo justificar en una revisión.
- [ ] Sé en qué línea se libera cada recurso (archivo, socket, buffer).

:::callout[Idea clave]{type="key"}
En Rust cada valor tiene un único dueño que lo libera al salir de su ámbito: mueve para transferir responsabilidad, presta para leer y clona solo cuando necesitas dos datos de verdad.
:::
