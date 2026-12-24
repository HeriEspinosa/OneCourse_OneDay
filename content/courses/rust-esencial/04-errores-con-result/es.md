---
title: Errores con Result y el operador ?
slug: errores-con-result
objective: Propagar errores con Result y el operador ? para validar registros de entrada e informar el motivo exacto de cada rechazo.
minutes: 50
---

## Situación real

Un domingo a las 3:00 el servicio de notificaciones se reinicia en bucle. El motivo: alguien escribió `TIMEOUT_MS=30s` en la configuración y el código hacía `value.parse::<u64>().unwrap()`. El pánico tumbó el proceso sin decir qué variable fallaba ni por qué. La guardia tardó 40 minutos en encontrarlo. El postmortem pide una regla: **los datos de entrada nunca provocan un pánico**. Los errores se devuelven, se propagan y se informan con un motivo exacto.

## El concepto

Rust separa dos clases de fallo:

- **Errores irrecuperables** (`panic!`): un bug del programa, un invariante roto. El hilo se detiene. `unwrap()` y `expect()` entran en pánico si no hay valor.
- **Errores recuperables** (`Result<T, E>`): situaciones esperables, como un archivo que no existe, un número mal escrito o una red caída. Son **valores** que la función devuelve y el llamante decide qué hacer.

`Result` es un enum: `Ok(T)` con el valor o `Err(E)` con el error. El compilador te obliga a mirarlo antes de usar el valor. Además, ignorar un `Result` produce el aviso `unused_must_use`.

**El operador `?`.** Escribir `let n = texto.parse::<u64>()?;` significa: si es `Ok`, dame el valor; si es `Err`, **devuélvelo ya** desde esta función. Sustituye al bloque `match` repetitivo y deja visible el camino feliz:

```rust
fn port(raw: &str) -> Result<u16, std::num::ParseIntError> {
    let port = raw.trim().parse::<u16>()?;
    Ok(port)
}
```

`?` solo funciona dentro de funciones que devuelven `Result` (u `Option`). Antes de devolver el error, lo convierte con el trait `From`. Así, un error de bajo nivel se transforma en el error de tu dominio.

**Errores de dominio con un enum.** En lugar de devolver textos, define un enum con **un motivo por variante**. El llamante puede reaccionar a cada uno, y los mensajes se generan en un solo lugar:

```rust
#[derive(Debug)]
enum ConfigError {
    Missing(&'static str),
    NotANumber { key: &'static str, value: String },
    OutOfRange { key: &'static str, min: u64, max: u64 },
}
```

**Herramientas del día a día.**

- `map_err` traduce un error a otro.
- `ok_or` convierte un `Option` en `Result`.
- `and_then` encadena pasos que pueden fallar.
- `impl std::fmt::Display` da un mensaje legible a tu error.

En aplicaciones, la crate `anyhow` simplifica la propagación. En bibliotecas, `thiserror` genera `Display` y `From`. Las dos son opcionales: el mecanismo base es `Result` y `?`.

## Ejemplo trabajado

**Paso 1. Valida cada campo con una función pequeña que devuelve `Result`.**

```rust
fn read_u64(key: &'static str, raw: Option<&str>, min: u64, max: u64) -> Result<u64, ConfigError> {
    let raw = raw.ok_or(ConfigError::Missing(key))?;
    let value: u64 = raw.trim().parse().map_err(|_| ConfigError::NotANumber {
        key,
        value: raw.to_string(),
    })?;
    if !(min..=max).contains(&value) {
        return Err(ConfigError::OutOfRange { key, min, max });
    }
    Ok(value)
}
```

**Paso 2. Compón con `?`.** La función de alto nivel se lee como la lista de requisitos:

```rust
struct Config { port: u64, timeout_ms: u64 }

fn load(vars: &std::collections::HashMap<&str, &str>) -> Result<Config, ConfigError> {
    let port = read_u64("PORT", vars.get("PORT").copied(), 1, 65_535)?;
    let timeout_ms = read_u64("TIMEOUT_MS", vars.get("TIMEOUT_MS").copied(), 100, 60_000)?;
    Ok(Config { port, timeout_ms })
}
```

**Paso 3. Decide en el borde.** Solo `main`, o el manejador de la petición, decide qué hacer con el error: registrarlo, devolver un 400 o salir con un código distinto de 0. Con `TIMEOUT_MS=30s`, el log dirá `NotANumber { key: "TIMEOUT_MS", value: "30s" }` en lugar de un pánico anónimo.

**Paso 4. Valida en lote sin detenerte.** Cuando procesas muchos registros, no cortes el lote al primer error. Aplica la validación a cada uno, convierte cada `Result` en una línea de informe y deja que el lote continúe.

:::callout[Práctica en tu máquina]{type="tip"}
En un proyecto con `cargo new`, añade `thiserror` con `cargo add thiserror` y reescribe `ConfigError` con `#[derive(thiserror::Error)]` y mensajes `#[error("…")]`. Compara cuánto código te ahorra frente al `impl Display` manual. Los ejercicios de la plataforma solo usan la biblioteca estándar.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `unwrap()` sobre datos de entrada | Pánicos en producción con mensajes genéricos | Devolver `Result` y propagar con `?` |
| Errores como `String` | Comparaciones de texto para decidir qué hacer | Un enum con una variante por motivo |
| `?` que pierde contexto | Logs con «invalid digit» sin saber qué campo | `map_err` para añadir la clave o el valor |
| Cortar el lote al primer error | Un registro malo bloquea miles de buenos | Validar registro a registro e informar de cada uno |
| `expect` con mensajes vagos | `expect("error")` | Mensajes que expliquen el invariante roto, o mejor un `Result` |

## Criterio profesional

Usa `panic!`, `unwrap` o `expect` solo para **invariantes del programa**: un índice que tu propio código garantiza o un `Regex` constante que no puede fallar. En los tests también valen. Todo lo que llega del exterior (archivos, red, usuario, otros equipos) se valida y se devuelve como `Result`.

Diseña los errores para quien los recibe. Un enum permite decidir (reintentar, rechazar o alertar), y un `Display` claro permite diagnosticar. Valida tan pronto como el dato entra en tu sistema: después trabajas con tipos que ya garantizan su validez, como un `u16` de puerto en lugar de un texto.

## Checklist

- [ ] Ningún dato de entrada pasa por `unwrap()` o `expect()`.
- [ ] Mis errores de dominio son un enum con una variante por motivo.
- [ ] Uso `?` para propagar y `map_err` para añadir contexto.
- [ ] Solo el borde (`main` o el manejador) decide cómo informar del error.
- [ ] Un registro inválido no detiene el procesamiento de los demás.

:::callout[Idea clave]{type="key"}
Lo que llega de fuera nunca debe provocar un pánico: devuelve un Result con un motivo preciso, propágalo con ? y decide qué hacer con él solo en el borde del sistema.
:::
