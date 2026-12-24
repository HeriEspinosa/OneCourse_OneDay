---
title: Iteradores y closures
slug: iteradores-y-closures
objective: Transformar y agregar colecciones con cadenas de iteradores y closures (filter, map, fold) sin bucles manuales ni copias innecesarias.
minutes: 50
---

## Situación real

Finanzas pide cada lunes los tres países con más ingresos de la semana, contando solo los pedidos pagados y convirtiendo cada moneda a euros. El script actual es un bucle de 80 líneas con índices, tres vectores auxiliares y un `clone()` por pedido. Un cambio en la regla de «pagado» rompió el informe dos veces este trimestre. Te piden reescribirlo para que **se lea como la regla de negocio** y no gaste memoria de más.

## El concepto

Un **iterador** es cualquier tipo que implementa el trait `Iterator`, cuyo único método obligatorio es `next()`. Cada llamada devuelve `Some(elemento)` o `None` cuando se acaba. Sobre ese método, la biblioteca estándar construye decenas de operaciones componibles.

**Tres formas de recorrer una colección:**

| Método | Produce | La colección… |
|---|---|---|
| `iter()` | `&T` | sigue disponible (préstamo) |
| `iter_mut()` | `&mut T` | se puede modificar en el sitio |
| `into_iter()` | `T` | se consume (movimiento) |

**Adaptadores y consumidores.** Los **adaptadores** (`map`, `filter`, `filter_map`, `enumerate`, `zip`, `take_while`, `flat_map`…) transforman un iterador en otro. Son **perezosos**: no hacen nada hasta que un **consumidor** (`collect`, `sum`, `count`, `fold`, `max_by`, `for`) pide elementos. Por eso una cadena de cinco adaptadores recorre los datos **una sola vez**, elemento a elemento, sin vectores intermedios. Y el compilador la optimiza hasta un código equivalente al bucle escrito a mano: es una **abstracción de coste cero**.

**Closures.** Una closure es una función anónima que puede **capturar** variables de su entorno: `|p| p.amount > min` usa `min` sin recibirlo como parámetro. Según cómo use lo capturado, implementa uno de tres traits:

- `Fn`: solo lee lo capturado. Se puede llamar muchas veces.
- `FnMut`: modifica lo capturado, por ejemplo un contador.
- `FnOnce`: consume lo capturado. Solo se puede llamar una vez.

`move |x| …` obliga a la closure a tomar la **propiedad** de lo que captura. Es imprescindible cuando la closure se envía a otro hilo o sobrevive a la función que la crea.

**`collect` es genérico.** El mismo `collect()` construye un `Vec`, un `HashMap`, un `String` o incluso un `Result<Vec<T>, E>`, que se detiene en el primer error. El tipo de destino se indica con una anotación: `let ids: Vec<u32> = …collect();`.

## Ejemplo trabajado

**Paso 1. Los datos.**

```rust
struct Order { country: String, currency: String, amount: f64, paid: bool }

let rates = std::collections::HashMap::from([("EUR", 1.0), ("USD", 0.92), ("MXN", 0.05)]);
```

**Paso 2. Agrega con `fold` sobre un `HashMap`.**

```rust
use std::collections::HashMap;

fn revenue_by_country(orders: &[Order], rates: &HashMap<&str, f64>) -> HashMap<String, f64> {
    orders
        .iter()
        .filter(|o| o.paid)
        .filter_map(|o| rates.get(o.currency.as_str()).map(|rate| (o, o.amount * rate)))
        .fold(HashMap::new(), |mut acc, (o, eur)| {
            *acc.entry(o.country.clone()).or_insert(0.0) += eur;
            acc
        })
}
```

Cada línea es una regla: solo pagados, solo monedas conocidas (los pedidos con divisa desconocida se descartan en lugar de entrar en pánico), y sumar euros por país. `entry(…).or_insert(0.0)` crea el acumulador la primera vez. Solo se clona el nombre del país al insertarlo, no el pedido entero.

**Paso 3. El top 3.**

```rust
fn top3(totals: HashMap<String, f64>) -> Vec<(String, f64)> {
    let mut ranked: Vec<(String, f64)> = totals.into_iter().collect();
    ranked.sort_by(|a, b| b.1.total_cmp(&a.1));
    ranked.into_iter().take(3).collect()
}
```

`into_iter()` consume el mapa porque ya no hace falta. `total_cmp` ordena los `f64` con un orden total (los `f64` no implementan `Ord` por `NaN`) y `take(3)` corta sin recorrer el resto.

**Paso 4. Compara.** El bucle de 80 líneas se convierte en dos funciones de 10 líneas, sin índices y sin clonar cada pedido. Cambiar la regla de «pagado» es cambiar una closure.

:::callout[Práctica en tu máquina]{type="tip"}
Para colecciones de millones de elementos, añade `rayon` con `cargo add rayon` y cambia `iter()` por `par_iter()`. La misma cadena se reparte entre todos los núcleos. Mide el tiempo con y sin paralelismo en tu equipo: los entornos de prácticas de la plataforma limitan la CPU y los hilos.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Olvidar el consumidor | Aviso `unused_must_use`: «iterators are lazy and do nothing unless consumed» | Terminar con `collect`, `sum`, `for_each` o un `for` |
| `collect()` intermedios | Varios `Vec` temporales en la misma función | Encadenar los adaptadores y recolectar una sola vez |
| `into_iter()` cuando aún necesitas la colección | `E0382` más abajo | `iter()` para prestar |
| Ordenar `f64` con `sort()` | No compila: `f64` no es `Ord` | `sort_by(f64::total_cmp)` |
| Closures que mutan estado externo dentro de `map` | Efectos secundarios difíciles de seguir | `fold` o un `for` explícito cuando hay estado |

## Criterio profesional

Usa cadenas de iteradores cuando el proceso es **filtrar, transformar y agregar**: se leen como la especificación y el compilador las optimiza. Usa un `for` cuando hay **control de flujo complejo** (varios `break` y `continue`, `?` en medio o efectos secundarios). Un bucle claro es mejor que una cadena de quince adaptadores. Prefiere `iter()` mientras no necesites la propiedad, y `into_iter()` cuando la colección no se vuelve a usar: así evitas clones.

Un detalle de rendimiento: el `HashMap` de la biblioteca estándar no garantiza ningún orden. Si el resultado debe salir ordenado, ordénalo al final o usa `BTreeMap`.

## Checklist

- [ ] Elijo entre `iter`, `iter_mut` e `into_iter` según necesite prestar, modificar o consumir.
- [ ] Cada cadena termina en un único consumidor, sin `collect` intermedios.
- [ ] Sé qué captura cada closure y si necesita `move`.
- [ ] Ordeno floats con `total_cmp`.
- [ ] Uso un `for` cuando hay control de flujo complejo.

:::callout[Idea clave]{type="key"}
Los iteradores son perezosos y de coste cero: encadena filter, map y fold para que el código se lea como la regla de negocio, y recorre los datos una sola vez.
:::
