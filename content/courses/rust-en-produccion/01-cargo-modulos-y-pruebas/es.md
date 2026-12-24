---
title: Cargo, módulos y pruebas
slug: cargo-modulos-y-pruebas
objective: Organizar un proyecto Rust con módulos y workspaces de Cargo y verificarlo con pruebas, Clippy y una auditoría de dependencias.
minutes: 50
---

## Situación real

El servicio de reservas empezó en un `main.rs` de 300 líneas. Hoy tiene 6000, compila en cuatro minutos y nadie sabe qué función puede llamar a cuál. Para probar el cálculo de precios hay que levantar la base de datos. La semana pasada una dependencia con una vulnerabilidad conocida llegó a producción, y nadie se enteró hasta que lo avisó un cliente. El código es correcto; lo que falta es un proyecto que se pueda mantener.

## El concepto

**Un paquete de Cargo puede tener una biblioteca y varios ejecutables.** Pon la lógica en `src/lib.rs` y deja `src/main.rs` para arrancar: leer la configuración, construir las piezas y llamarlas. Lo que está en la biblioteca se puede probar y reutilizar.

**Los módulos controlan la visibilidad.** `mod pricing;` busca `src/pricing.rs` o `src/pricing/mod.rs`. Todo es **privado por defecto**:

- `pub` lo hace visible para quien use el módulo.
- `pub(crate)` lo limita a tu paquete.
- Los campos de un struct público siguen siendo privados si no llevan `pub`. Así un constructor puede garantizar que el valor es válido.

**Un workspace agrupa varios paquetes** que comparten `Cargo.lock` y la carpeta `target`. Separar paquetes acelera la compilación, porque solo se recompila lo que cambia y lo que depende de ello, y obliga a que las dependencias vayan en un solo sentido.

**Tres lugares para las pruebas:**

| Tipo | Dónde | Qué ve |
|---|---|---|
| Unitarias | `#[cfg(test)] mod tests` en el mismo archivo | También lo privado |
| De integración | Carpeta `tests/` | Solo la API pública |
| De documentación | Bloques de código en comentarios `///` | Solo la API pública |

`cargo test` ejecuta las tres. Las de documentación evitan que los ejemplos queden obsoletos.

**Las herramientas forman parte del proyecto:**

- `cargo fmt --check`: un solo estilo, sin debates.
- `cargo clippy -- -D warnings`: cientos de comprobaciones de errores y malas costumbres.
- `cargo audit`: compara `Cargo.lock` con la base de avisos de seguridad RustSec.

**`Cargo.lock` fija las versiones exactas.** En `Cargo.toml`, `serde = "1.0"` admite cualquier versión compatible de la rama 1. El archivo de bloqueo es lo que hace que tu compilación y la de producción sean la misma: súbelo al repositorio.

## Ejemplo trabajado

**Paso 1. Separa lógica y arranque.**

```text
bookings/
├── Cargo.toml          # [workspace] members = ["crates/*"]
└── crates/
    ├── domain/         # reglas de negocio, sin red ni base de datos
    ├── storage/        # depende de domain
    └── api/            # depende de domain y storage
```

`domain` no conoce a nadie. Sus pruebas tardan milisegundos.

**Paso 2. Protege una regla con visibilidad.**

```rust
/// Porcentaje de descuento, siempre entre 0 y 100.
///
/// ```
/// use domain::Discount;
/// assert!(Discount::new(20).is_some());
/// assert!(Discount::new(120).is_none());
/// ```
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct Discount(u8);

impl Discount {
    pub fn new(percent: u8) -> Option<Self> {
        (percent <= 100).then_some(Self(percent))
    }

    pub fn apply(self, cents: u64) -> u64 {
        cents - cents * u64::from(self.0) / 100
    }
}
```

El campo es privado: fuera del módulo, la única forma de tener un `Discount` es `new`, así que un descuento del 120 % no puede existir. El ejemplo del comentario se ejecuta como prueba.

**Paso 3. Prueba el límite, no solo el caso normal.**

```rust
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn aplica_los_limites() {
        for (percent, expected) in [(0, 999), (50, 500), (100, 0)] {
            let discount = Discount::new(percent).expect("porcentaje válido");
            assert_eq!(discount.apply(999), expected, "con {percent} %");
        }
    }
}
```

`#[cfg(test)]` hace que el módulo no se compile en la versión final.

**Paso 4. Automatiza la puerta de entrada.** La integración continua ejecuta, en este orden, `fmt`, `clippy`, `test --workspace` y `audit`. Si uno falla, no se integra. Usa `--locked` para que nadie compile con versiones distintas a las del archivo de bloqueo.

:::callout[Práctica en tu máquina]{type="tip"}
Crea una biblioteca con `cargo new --lib domain`, copia `Discount` y ejecuta `cargo test`: verás una prueba unitaria y otra de documentación. Cambia el ejemplo del comentario para que falle y comprueba que Cargo lo detecta.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Toda la lógica en `main.rs` | No se puede probar sin arrancar | Moverla a `lib.rs` |
| `pub` en todo | Cualquier cambio rompe algo | Privado por defecto, `pub(crate)` si hace falta |
| No subir `Cargo.lock` en una aplicación | Compila hoy y mañana no | Incluirlo en el repositorio |
| `unwrap()` en código de producción | Pánicos con entradas raras | `?` y errores con tipo |
| Silenciar Clippy con `allow` global | Avisos útiles perdidos | `#[expect(…, reason = "…")]` en el sitio |

## Criterio profesional

No empieces con diez paquetes. Un solo paquete con módulos claros sirve hasta que la compilación moleste o hasta que dos equipos trabajen en él. Divide por **dirección de dependencia**, con el dominio en el centro, no por tipo de archivo. Añade una dependencia cuando ahorre trabajo de verdad, y mira antes su mantenimiento y cuántas arrastra con `cargo tree`. Fija la versión de Rust del proyecto en `rust-toolchain.toml`.

## Checklist

- [ ] `main.rs` solo configura y arranca.
- [ ] Los campos que protegen una regla son privados.
- [ ] Hay pruebas unitarias, de integración y ejemplos que se ejecutan.
- [ ] La integración continua bloquea si fallan `clippy` o `audit`.
- [ ] `Cargo.lock` está en el repositorio y se compila con `--locked`.

:::callout[Idea clave]{type="key"}
Un buen proyecto Rust hace difícil el error: lo privado protege las reglas, las pruebas viven junto al código y Cargo rechaza lo que no cumple.
:::
