---
title: Structs y métodos
slug: structs-y-metodos
objective: Modelar entidades con structs y métodos de receptor puntero para que las operaciones modifiquen el estado sin copias accidentales.
minutes: 50
---

## Situación real

En el servicio de inventario de un e-commerce, cada reserva de stock llama a `item.Reserve(2)`. Los tests unitarios pasan, pero en producción el stock nunca baja y se venden productos agotados. Tras dos días de investigación, la causa resulta ser una sola letra: el método estaba declarado con receptor por valor, `func (i Item) Reserve(...)`. Modificaba una copia que se descartaba al volver. Entender cuándo Go copia es imprescindible para que tu código haga lo que parece.

## El concepto

**Un struct agrupa campos con nombre.** Todos los tipos de Go tienen un **valor cero** útil: un `Item{}` recién declarado tiene sus números a 0, los textos vacíos y los punteros, slices y maps a `nil`. Diseña tus tipos para que ese valor cero sea válido siempre que puedas.

```go
type Item struct {
	SKU      string
	Stock    int
	Reserved int
}
```

**Go copia los valores al asignarlos y al pasarlos a funciones.** `b := a` duplica todos los campos de `a`. Lo mismo ocurre al pasar un struct a una función o al leerlo de un map: `m["sku-1"]` devuelve una copia del valor guardado.

**Métodos y receptores.** Un método es una función con un **receptor**:

```go
// Receptor por valor: trabaja sobre una copia.
func (i Item) Available() int { return i.Stock - i.Reserved }

// Receptor puntero: trabaja sobre el original.
func (i *Item) Reserve(n int) error {
	if n > i.Available() {
		return fmt.Errorf("sku %s: solo quedan %d", i.SKU, i.Available())
	}
	i.Reserved += n
	return nil
}
```

Reglas para elegir el receptor:

- **Puntero** si el método modifica el struct, si el struct es grande (evitas copiarlo) o si contiene algo que no debe copiarse, como un `sync.Mutex`.
- **Valor** para tipos pequeños e inmutables, como un `Money` o un `Point`.
- **Coherencia:** si un método del tipo necesita puntero, usa puntero en todos.

Go convierte automáticamente: si `item` es una variable, `item.Reserve(2)` se traduce a `(&item).Reserve(2)`. Pero sobre un valor que no se puede direccionar, la conversión no es posible. El caso clásico es un elemento de un map: `m["sku-1"].Reserve(2)` **no compila**, porque no se puede tomar la dirección de un valor dentro de un map.

**Maps de structs.** Por eso, cuando las entidades cambian, guarda punteros: `map[string]*Item`. Si guardas valores (`map[string]Item`), cada modificación exige leer la copia, cambiarla y volver a escribirla. Es fácil olvidar la última parte.

**Constructores y embebido.** Por convención, `NewInventory()` crea el tipo con sus maps inicializados. El **embebido** (`type Warehouse struct { Inventory; City string }`) promueve los campos y métodos de `Inventory` a `Warehouse`. Es composición, no herencia: `Warehouse` no «es» un `Inventory`.

## Ejemplo trabajado

**Paso 1. El inventario con punteros.**

```go
type Inventory struct {
	items map[string]*Item
}

func NewInventory() *Inventory {
	return &Inventory{items: make(map[string]*Item)}
}

func (inv *Inventory) Add(sku string, stock int) {
	inv.items[sku] = &Item{SKU: sku, Stock: stock}
}
```

**Paso 2. Reservar a través del puntero.**

```go
func (inv *Inventory) Reserve(sku string, n int) error {
	item, ok := inv.items[sku]
	if !ok {
		return fmt.Errorf("sku %s no existe", sku)
	}
	return item.Reserve(n) // modifica el Item guardado en el map
}
```

**Paso 3. El fallo original, reproducido.** Con `map[string]Item` y receptor por valor, `item := inv.items[sku]; item.Reserve(n)` modifica dos copias seguidas: la que devuelve el map y la del receptor. El original no cambia y no hay ningún error que lo delate. Los tests pasaban porque comprobaban el valor devuelto por `Reserve`, no el stock guardado.

**Paso 4. El test que lo habría detectado.** Reserva y después vuelve a leer del inventario: `inv.items["sku-1"].Reserved` debe valer 2. **Comprueba siempre el estado, no solo el valor de retorno.**

:::callout[Práctica en tu máquina]{type="tip"}
Escribe en tu proyecto un test con `go test` que reserve stock y compruebe el estado guardado. Cambia el receptor de `Reserve` a valor y observa cómo falla el test. Después prueba `go vet`: detecta copias de structs que contienen un `sync.Mutex` (el análisis *copylocks*).
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Receptor por valor en un método que modifica | El estado no cambia y no hay error | Receptor puntero `func (x *T)` |
| Modificar un struct guardado por valor en un map | `cannot assign to struct field m[k].F in map` o cambios perdidos | `map[K]*T`, o leer, modificar y reescribir |
| Copiar un struct con `sync.Mutex` | Aviso *copylocks* de `go vet` | Receptor puntero y pasar `*T` |
| Mezclar receptores de valor y puntero | Tipos que implementan una interfaz solo como `*T` | Elegir puntero en todos los métodos si uno lo necesita |
| Usar el embebido como herencia | Métodos promovidos que rompen invariantes | Composición explícita con un campo con nombre |

## Criterio profesional

Las entidades con identidad y estado que cambia (cuentas, pedidos, reservas) se manejan por puntero. Los valores pequeños e inmutables (dinero, coordenadas, rangos de fechas) se pasan por valor, y así el compilador te protege de cambios inesperados. Diseña el valor cero para que sea usable, o proporciona un constructor `NewX` cuando haga falta inicializar maps o canales. Y recuerda que la concurrencia añade otra capa: un puntero compartido entre goroutines necesita sincronización.

## Checklist

- [ ] Los métodos que modifican estado tienen receptor puntero.
- [ ] Mis maps de entidades guardan punteros (`map[K]*T`).
- [ ] Mis tests comprueban el estado guardado, no solo el retorno.
- [ ] Los tipos con `sync.Mutex` nunca se copian.
- [ ] Tengo un constructor cuando el valor cero no es válido.

:::callout[Idea clave]{type="key"}
Go copia los valores al asignarlos, al pasarlos y al leerlos de un map: si un método debe cambiar el estado, usa un receptor puntero y guarda punteros.
:::
