---
title: Traits y genéricos
slug: traits-y-genericos
objective: Elegir entre genéricos con trait bounds, impl Trait y dyn Trait y escribir los bounds que hacen compilar una API reutilizable.
minutes: 50
---

## Situación real

El servicio de notificaciones envía alertas por correo, SMS y Slack. Cada canal tiene su propia función (`send_email`, `send_sms`, `send_slack`) con lógica de reintentos copiada tres veces. Producto ya pidió un cuarto canal, y cada corrección de los reintentos hay que hacerla tres veces. Te piden una abstracción común **sin perder rendimiento** y que permita configurar en tiempo de ejecución qué canales recibe cada cliente.

## El concepto

Un **trait** es un contrato de comportamiento: un conjunto de métodos que un tipo se compromete a implementar. Se parece a una interfaz, pero puede traer **métodos por defecto** y se puede implementar para tipos que ya existen.

```rust
trait Notifier {
    fn name(&self) -> &str;
    fn send(&self, to: &str, msg: &str) -> Result<(), String>;

    /// Método por defecto: todos los canales lo heredan.
    fn send_all(&self, to: &[&str], msg: &str) -> usize {
        to.iter().filter(|t| self.send(t, msg).is_ok()).count()
    }
}

struct Email { from: String }

impl Notifier for Email {
    fn name(&self) -> &str { "email" }
    fn send(&self, to: &str, _msg: &str) -> Result<(), String> {
        if to.contains('@') { Ok(()) } else { Err(format!("dirección inválida: {to}")) }
    }
}
```

**Genéricos con trait bounds.** Una función genérica funciona con cualquier tipo que cumpla un contrato. El **bound** dice cuál:

```rust
fn alert<N: Notifier>(channel: &N, on_call: &str) -> Result<(), String> {
    channel.send(on_call, "CPU > 90 %")
}
```

Si necesitas varias capacidades, se suman con `+`: `T: Display + Clone`. Cuando la lista crece, una cláusula `where` mantiene legible la firma. El compilador genera una copia especializada de la función para cada tipo concreto (**monomorfización**). Las llamadas son directas e incluso se pueden expandir en línea: el **despacho es estático** y su coste es cero en tiempo de ejecución.

**`impl Trait`.** Es una forma corta de escribir genéricos. En un parámetro, `fn alert(channel: &impl Notifier, …)` equivale a la versión con `<N: Notifier>`. En el retorno, `fn make() -> impl Notifier` devuelve **un tipo concreto** que el llamante no necesita conocer. Es el patrón habitual para devolver iteradores y closures.

**`dyn Trait`.** Cuando necesitas **mezclar tipos distintos** en la misma colección, o decidir el tipo en tiempo de ejecución, usas un **objeto trait**: `Box<dyn Notifier>` o `&dyn Notifier`. La llamada pasa por una tabla de métodos (**vtable**) y el **despacho es dinámico**: cuesta una indirección por llamada, a cambio de flexibilidad.

```rust
let channels: Vec<Box<dyn Notifier>> = vec![
    Box::new(Email { from: "alerts@acme.io".into() }),
    // Box::new(Sms { … }), Box::new(Slack { … }), según la configuración del cliente
];
```

No todo trait se puede usar con `dyn`. Si tiene métodos genéricos, o devuelve `Self`, no es *dyn compatible* (antes se decía *object safe*) y el compilador da `E0038`.

**Traits derivables.** `#[derive(Debug, Clone, PartialEq)]` implementa traits estándar automáticamente. Muchas funciones de la biblioteca estándar los exigen como bound: para ordenar hace falta `Ord`, y para usar un tipo como clave de `HashMap`, `Hash` y `Eq`.

## Ejemplo trabajado

**Paso 1. El bound mínimo.** Quieres una función que devuelva el mayor elemento de un slice:

```rust
fn largest<T: PartialOrd + Copy>(items: &[T]) -> Option<T> {
    let mut best = *items.first()?;
    for &item in items {
        if item > best { best = item; }
    }
    Some(best)
}
```

Sin `PartialOrd`, el compilador rechaza `item > best` con `E0369`. Sin `Copy`, rechaza `*items.first()?` porque no puede mover el valor fuera de un préstamo. Cada bound existe porque una línea concreta lo necesita.

**Paso 2. Elige el despacho.** Para la alerta de guardia, que siempre usa el mismo canal, el genérico `alert<N: Notifier>` es lo correcto. Para la lista de canales de cada cliente, configurable en tiempo de ejecución, `Vec<Box<dyn Notifier>>` es lo correcto.

**Paso 3. Elimina la duplicación.** La lógica de reintentos pasa a un método por defecto del trait. Los tres canales la heredan, y el cuarto solo implementa `name` y `send`.

:::callout[Práctica en tu máquina]{type="tip"}
Compila con `cargo build --release` una versión con genéricos y otra con `dyn`, y compara el tamaño de los binarios y el tiempo con un bucle de 10 millones de llamadas. La diferencia suele ser pequeña. Medirla en tu equipo te enseña cuándo importa de verdad.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Genérico sin el bound necesario | `E0369` o `E0599: method not found` | Añadir exactamente el trait que exige la línea |
| `dyn` en todas partes «por si acaso» | `Box<dyn …>` donde siempre hay un solo tipo | Genéricos o `impl Trait` |
| Trait con métodos genéricos usado como `dyn` | `E0038` | Separar los métodos genéricos o usar genéricos en el llamante |
| Bounds en el struct en lugar de en el `impl` | Bounds repetidos en cada uso del tipo | Poner los bounds en los `impl` y las funciones que los necesitan |
| Implementar un trait ajeno para un tipo ajeno | `E0117: only traits defined in the current crate…` | Un tipo envoltorio propio (patrón *newtype*) |

## Criterio profesional

Empieza por **genéricos o `impl Trait`**: son más rápidos y el compilador detecta más errores. Pasa a **`dyn`** cuando necesites colecciones heterogéneas, plugins cargados según la configuración o reducir el tamaño del binario y el tiempo de compilación en código muy genérico. Diseña los traits pequeños y con un propósito claro: un trait de veinte métodos es difícil de implementar y casi nunca es *dyn compatible*.

Pide en los bounds lo mínimo: `&[T]` con `T: PartialOrd` es más reutilizable que exigir `Ord + Clone + Debug` «por si acaso». Cada bound de más es un tipo que ya no puede usar tu API.

## Checklist

- [ ] Mis traits son pequeños y tienen métodos por defecto cuando la lógica es común.
- [ ] Cada bound de una función genérica lo exige al menos una línea del cuerpo.
- [ ] Uso `impl Trait` para devolver iteradores y closures.
- [ ] Uso `dyn Trait` solo para mezclar tipos o elegirlos en tiempo de ejecución.
- [ ] Sé leer `E0038`, `E0369` y `E0599` y qué bound o diseño piden.

:::callout[Idea clave]{type="key"}
Un trait es un contrato: con genéricos el compilador especializa el código para cada tipo y con dyn decides en tiempo de ejecución; pide solo los bounds que tu código usa de verdad.
:::
