---
title: Structs, enums y match
slug: structs-y-enums
objective: Modelar los estados de un pedido con structs y enums con datos y aplicar sus transiciones con match exhaustivo.
minutes: 50
---

## Situación real

En el servicio de suscripciones de una plataforma SaaS, el estado de cada cliente se guarda como un texto (`"trial"`, `"active"`, `"past_due"`) junto a cinco campos opcionales: fecha de fin de prueba, plan, fecha de renovación, número de reintentos de cobro… Cada mes aparece un caso imposible: clientes `"active"` sin plan, o `"trial"` con reintentos de cobro. Soporte pierde horas corrigiéndolos a mano. Te piden un modelo en el que **esos estados no se puedan representar**.

## El concepto

Rust ofrece dos herramientas para modelar datos, y se combinan:

- Un **struct** agrupa campos que existen **todos a la vez** («y»): un cliente tiene id **y** email **y** estado.
- Un **enum** representa **una alternativa entre variantes** («o»): la suscripción está en prueba **o** activa **o** en mora. Cada variante puede llevar **sus propios datos**.

```rust
struct Customer {
    id: u64,
    email: String,
    subscription: Subscription,
}

enum Subscription {
    Trial { ends_on: String },
    Active { plan: Plan, renews_on: String },
    PastDue { plan: Plan, retries: u8 },
    Cancelled,
}

enum Plan { Basic, Pro }
```

Ahora un cliente activo **siempre** tiene plan y fecha de renovación, y uno en prueba **nunca** tiene reintentos. El estado imposible ya no se puede escribir. A esta idea se la conoce como **hacer irrepresentables los estados ilegales**.

**`match` exhaustivo.** Para usar un enum se compara con `match`, que obliga a cubrir **todas** las variantes:

```rust
fn monthly_fee(s: &Subscription) -> u32 {
    match s {
        Subscription::Trial { .. } | Subscription::Cancelled => 0,
        Subscription::Active { plan, .. } | Subscription::PastDue { plan, .. } => match plan {
            Plan::Basic => 19,
            Plan::Pro => 49,
        },
    }
}
```

Si mañana alguien añade la variante `Paused`, el compilador marca **cada `match`** que no la contempla (`E0004: non-exhaustive patterns`). Es una lista de tareas gratuita para el cambio. El comodín `_` desactiva esa protección: úsalo solo cuando de verdad «el resto» tenga el mismo tratamiento.

**Métodos.** Un bloque `impl` añade comportamiento a structs y enums. `&self` presta el valor, `&mut self` lo modifica y `self` lo consume. Este último resulta útil en las transiciones de estado, que convierten un estado en el siguiente.

**`Option` es un enum.** `Option<T>` es simplemente `Some(T)` o `None`, y `Result<T, E>` es `Ok(T)` o `Err(E)`. Todo lo que aprendes con `match` aplica a ellos. Para un solo caso existen atajos: `if let Some(x) = valor { … }` y `let Some(x) = valor else { return …; };`.

## Ejemplo trabajado

**Paso 1. Las transiciones como función.** Una transición recibe el estado actual y un evento, y devuelve el siguiente estado o `None` si no está permitida:

```rust
enum Event { PaymentOk { plan: Plan, next: String }, PaymentFailed, Cancel }

fn next(current: Subscription, event: Event) -> Option<Subscription> {
    use Subscription::*;
    match (current, event) {
        (Trial { .. }, Event::PaymentOk { plan, next }) => Some(Active { plan, renews_on: next }),
        (Active { plan, .. }, Event::PaymentFailed) => Some(PastDue { plan, retries: 1 }),
        (PastDue { plan, retries }, Event::PaymentFailed) if retries < 3 => {
            Some(PastDue { plan, retries: retries + 1 })
        }
        (PastDue { .. }, Event::PaymentFailed) => Some(Cancelled),
        (PastDue { plan, .. }, Event::PaymentOk { next, .. }) => Some(Active { plan, renews_on: next }),
        (Cancelled, _) => None,
        (_, Event::Cancel) => Some(Cancelled),
        _ => None,
    }
}
```

**Paso 2. Lee el `match` como una tabla.** Cada brazo es una fila «estado + evento → siguiente estado». La guarda `if retries < 3` decide entre reintentar y cancelar. El orden importa: gana el primer brazo que encaja. Por eso `(Cancelled, _)` va antes que `(_, Event::Cancel)`.

**Paso 3. Los datos viajan con la variante.** Al pasar de `PastDue` a `Active` se conserva el `plan` que ya traía. No hay un campo `plan` global que alguien pueda olvidar actualizar.

**Paso 4. Aplica una secuencia.** Con `fold` o un bucle se aplica cada evento. Al primer `None` paras y registras qué evento llegó en qué estado: ese registro es lo que soporte necesita para investigar.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Estado como `String` o entero | Comparaciones con textos y casos «imposibles» en la base de datos | Un enum con una variante por estado |
| Struct con muchos `Option` que dependen del estado | Combinaciones de campos que no tienen sentido | Mover esos datos a la variante que los usa |
| Abusar de `_` en `match` | Una variante nueva no provoca errores de compilación | Enumerar las variantes explícitamente |
| Guardas con efectos o demasiado largas | Brazos ilegibles | Extraer la condición a un método con nombre |
| Clonar el estado en cada transición | `.clone()` en funciones de transición | Recibir `self` por valor y construir el siguiente estado |

## Criterio profesional

Modela con enums todo lo que tenga **estados excluyentes**: pedidos, pagos, conexiones, estados de un despliegue. Usa structs para lo que siempre existe junto. No conviertas en enum lo que es un dato abierto, como el nombre de un país o una etiqueta que crece cada semana. Para eso existe `String` con validación.

Ten en cuenta el coste de los enums públicos: añadir una variante rompe el `match` de quien los use. En bibliotecas se marca el enum con `#[non_exhaustive]` para obligar a los usuarios a tener un brazo `_`. Dentro de tu propio servicio, la exhaustividad es justo lo que quieres.

## Checklist

- [ ] Cada estado excluyente es una variante de un enum, no un texto.
- [ ] Los datos que solo existen en un estado viajan dentro de esa variante.
- [ ] Mis `match` sobre enums propios enumeran las variantes en lugar de usar `_`.
- [ ] Las transiciones devuelven `Option` o `Result` en lugar de entrar en pánico.
- [ ] Sé usar `if let` y `let … else` para los casos de un solo patrón.

:::callout[Idea clave]{type="key"}
Usa structs para lo que existe junto y enums para lo que es una alternativa: con match exhaustivo, los estados imposibles dejan de poder escribirse.
:::
