---
title: 'Punteros inteligentes: Box, Rc, Arc y RefCell'
slug: punteros-inteligentes
objective: Elegir entre Box, Rc, Arc, RefCell y Weak según quién posee el dato y construir un árbol en Rust sin fugas de memoria.
minutes: 50
---

## Situación real

El catálogo de tu tienda es un árbol de categorías. En otro lenguaje cada nodo tendría una referencia a su madre y una lista de hijas, y listo. En Rust, el primer intento no compila: un valor solo puede tener un dueño. Alguien lo resuelve poniendo `Rc<RefCell<…>>` en todas partes. Compila, funciona en la demo y, en producción, la memoria crece 50 MB por hora hasta que el proceso muere. Rust evita muchos errores de memoria, pero este **no**.

## El concepto

Un puntero inteligente es un tipo que posee un dato y añade una capacidad. La pregunta para elegir es siempre la misma: **¿quién es el dueño?**

**`Box<T>`: un dueño, en el heap.** Sirve para tipos recursivos, cuyo tamaño sería infinito sin él, y para objetos de trait (`Box<dyn Notifier>`). No cuesta nada más que la reserva de memoria.

**`Rc<T>`: varios dueños, un solo hilo.** Lleva la cuenta de cuántos hay. `Rc::clone(&x)` **no copia el dato**: suma uno a la cuenta. Cuando llega a cero, se libera.

**`Arc<T>`: varios dueños, varios hilos.** Es igual, pero con una cuenta atómica, algo más cara. Intentar enviar un `Rc` a otro hilo es un error de compilación, no una carrera de datos.

**`RefCell<T>`: mutar a través de una referencia compartida.** `Rc` solo da acceso de lectura. `RefCell` traslada las reglas del préstamo **a la ejecución**: `borrow()` permite muchos lectores, `borrow_mut()` un solo escritor, y si las incumples el programa entra en pánico. Entre hilos, su equivalente es `Mutex` o `RwLock`.

**`Weak<T>`: una referencia que no es dueña.** No mantiene vivo el dato. Para usarla se llama a `upgrade()`, que devuelve un `Option`: `None` si el dato ya no existe.

**El ciclo es la fuga.** Si la madre tiene un `Rc` a la hija y la hija un `Rc` a la madre, las cuentas nunca llegan a cero. La regla: los dueños apuntan **hacia abajo** con `Rc`; las referencias **hacia arriba**, con `Weak`.

**`Drop` avisa al liberar.** Implementarlo permite cerrar un archivo o devolver una conexión. Se ejecuta solo al salir del ámbito, en orden inverso al de creación.

## Ejemplo trabajado

**Paso 1. Modela la propiedad.**

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Category {
    name: String,
    parent: RefCell<Weak<Category>>,
    children: RefCell<Vec<Rc<Category>>>,
}
```

Las hijas pertenecen a su madre. La hija solo **conoce** a su madre.

**Paso 2. Enlaza en los dos sentidos.**

```rust
impl Category {
    fn new(name: &str) -> Rc<Self> {
        Rc::new(Self {
            name: name.to_string(),
            parent: RefCell::new(Weak::new()),
            children: RefCell::new(Vec::new()),
        })
    }

    fn add_child(parent: &Rc<Self>, child: Rc<Self>) {
        *child.parent.borrow_mut() = Rc::downgrade(parent);
        parent.children.borrow_mut().push(child);
    }

    fn path(&self) -> String {
        match self.parent.borrow().upgrade() {
            Some(parent) => format!("{}/{}", parent.path(), self.name),
            None => self.name.clone(),
        }
    }
}
```

**Paso 3. Comprueba que no hay fuga.**

```rust
let clothing = Category::new("ropa");
let shirts = Category::new("camisas");
Category::add_child(&clothing, Rc::clone(&shirts));

assert_eq!(shirts.path(), "ropa/camisas");
assert_eq!(Rc::strong_count(&shirts), 2);   // la variable y la lista de la madre
assert_eq!(Rc::strong_count(&clothing), 1); // Weak no cuenta como dueño

drop(clothing);
assert_eq!(shirts.path(), "camisas"); // la madre se liberó: upgrade() da None
```

Con `Rc` en `parent`, la cuenta de `clothing` sería 2 y nunca se liberaría.

**Paso 4. Mantén cortos los préstamos de `RefCell`.** Si recorres `children.borrow()` y dentro llamas a algo que hace `children.borrow_mut()`, el programa termina con `already borrowed`. Copia lo que necesitas, deja que el préstamo acabe y modifica después.

**Paso 5. Valora la alternativa sin punteros.** Guarda los nodos en un `Vec<Node>` y enlázalos por índice: `parent: Option<usize>`. No hay `Rc`, ni ciclos, ni pánicos, y la memoria es contigua. Es lo que usan muchos compiladores y motores de juego.

:::callout[Práctica en tu máquina]{type="tip"}
Implementa `Drop` en `Category` con un `println!` y observa el orden de liberación. Después cambia `Weak` por `Rc` en `parent`: los mensajes dejan de aparecer. Eso es una fuga vista en directo.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| `Rc` en los dos sentidos | La memoria crece y `Drop` no se ejecuta | `Weak` hacia arriba |
| `Rc<RefCell<…>>` por costumbre | Aparece al primer choque con el compilador | Repensar quién es el dueño |
| Préstamos de `RefCell` largos | Pánico `already borrowed` | Ámbitos cortos |
| Clonar el dato en lugar del `Rc` | Copias grandes y cambios que no se ven | `Rc::clone(&x)` |
| `Arc<Mutex<T>>` para datos que no cambian | Hilos esperando sin motivo | `Arc<T>` a secas |

## Criterio profesional

Empieza con propiedad simple y préstamos; la mayoría del código no necesita nada más. Sube un escalón solo cuando haya un motivo: `Box` para recursión o traits, `Rc` o `Arc` cuando de verdad haya varios dueños, `RefCell` cuando el diseño exija mutar desde varios sitios. Si una estructura tiene muchos enlaces, prueba antes los índices en un `Vec`. Y usa `Arc<str>` o `Arc<[T]>` para compartir datos grandes de solo lectura sin copiarlos.

## Checklist

- [ ] Puedo decir quién es el dueño de cada dato.
- [ ] Los enlaces hacia arriba o de vuelta son `Weak`.
- [ ] Los préstamos de `RefCell` duran lo mínimo.
- [ ] Uso `Arc` solo si el dato cruza hilos.
- [ ] He valorado índices en un `Vec` antes de un grafo de `Rc`.

:::callout[Idea clave]{type="key"}
Elige el puntero por la propiedad: uno, `Box`; varios, `Rc` o `Arc`; solo conocer, `Weak`. Un ciclo de dueños es una fuga que el compilador no ve.
:::
