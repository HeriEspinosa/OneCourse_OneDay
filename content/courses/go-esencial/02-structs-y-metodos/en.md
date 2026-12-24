---
title: Structs and methods
slug: structs-and-methods
objective: Model entities with structs and pointer-receiver methods so operations change state without accidental copies.
minutes: 50
---

## A real situation

In an e-commerce inventory service, every stock reservation calls `item.Reserve(2)`. Unit tests pass, but in production stock never goes down and sold-out products keep selling. After two days of digging, the cause turns out to be a single character: the method was declared with a value receiver, `func (i Item) Reserve(...)`. It changed a copy that was thrown away on return. Knowing when Go copies is essential for your code to do what it looks like it does.

## The concept

**A struct groups named fields.** Every Go type has a useful **zero value**: a freshly declared `Item{}` has its numbers at 0, its strings empty and its pointers, slices and maps `nil`. Design your types so that zero value is valid whenever you can.

```go
type Item struct {
	SKU      string
	Stock    int
	Reserved int
}
```

**Go copies values when assigning them and when passing them to functions.** `b := a` duplicates every field of `a`. The same happens when you pass a struct to a function or read it from a map: `m["sku-1"]` returns a copy of the stored value.

**Methods and receivers.** A method is a function with a **receiver**:

```go
// Value receiver: works on a copy.
func (i Item) Available() int { return i.Stock - i.Reserved }

// Pointer receiver: works on the original.
func (i *Item) Reserve(n int) error {
	if n > i.Available() {
		return fmt.Errorf("sku %s: only %d left", i.SKU, i.Available())
	}
	i.Reserved += n
	return nil
}
```

Rules for choosing the receiver:

- **Pointer** if the method changes the struct, if the struct is large (you avoid copying it) or if it holds something that must not be copied, such as a `sync.Mutex`.
- **Value** for small, immutable types, such as a `Money` or a `Point`.
- **Consistency:** if one method of the type needs a pointer, use a pointer on all of them.

Go converts automatically: if `item` is a variable, `item.Reserve(2)` becomes `(&item).Reserve(2)`. But on a value that is not addressable, that conversion is impossible. The classic case is a map element: `m["sku-1"].Reserve(2)` **does not compile**, because you cannot take the address of a value inside a map.

**Maps of structs.** That is why, when entities change, you store pointers: `map[string]*Item`. If you store values (`map[string]Item`), every change means reading the copy, changing it and writing it back. The last step is easy to forget.

**Constructors and embedding.** By convention, `NewInventory()` creates the type with its maps initialized. **Embedding** (`type Warehouse struct { Inventory; City string }`) promotes the fields and methods of `Inventory` to `Warehouse`. It is composition, not inheritance: a `Warehouse` is not an `Inventory`.

## Worked example

**Step 1. The inventory with pointers.**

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

**Step 2. Reserve through the pointer.**

```go
func (inv *Inventory) Reserve(sku string, n int) error {
	item, ok := inv.items[sku]
	if !ok {
		return fmt.Errorf("sku %s does not exist", sku)
	}
	return item.Reserve(n) // changes the Item stored in the map
}
```

**Step 3. The original bug, reproduced.** With `map[string]Item` and a value receiver, `item := inv.items[sku]; item.Reserve(n)` changes two copies in a row: the one the map returns and the receiver's. The original never changes and there is no error to give it away. The tests passed because they checked the value returned by `Reserve`, not the stored stock.

**Step 4. The test that would have caught it.** Reserve, then read from the inventory again: `inv.items["sku-1"].Reserved` must be 2. **Always check the state, not just the return value.**

:::callout[Try it on your machine]{type="tip"}
In your project, write a `go test` test that reserves stock and checks the stored state. Switch `Reserve` to a value receiver and watch the test fail. Then try `go vet`: it catches copies of structs that hold a `sync.Mutex` (the *copylocks* analysis).
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Value receiver on a method that changes state | State does not change and there is no error | Pointer receiver `func (x *T)` |
| Changing a struct stored by value in a map | `cannot assign to struct field m[k].F in map` or lost changes | `map[K]*T`, or read, change and write back |
| Copying a struct that holds a `sync.Mutex` | `go vet` *copylocks* warning | Pointer receiver and pass `*T` |
| Mixing value and pointer receivers | Types that only satisfy an interface as `*T` | Use pointers on every method if one needs it |
| Using embedding as inheritance | Promoted methods that break invariants | Explicit composition with a named field |

## Professional judgment

Entities with identity and changing state (accounts, orders, reservations) are handled through pointers. Small, immutable values (money, coordinates, date ranges) are passed by value, so the compiler protects you from unexpected changes. Design the zero value to be usable, or provide a `NewX` constructor when maps or channels need initializing. And remember that concurrency adds another layer: a pointer shared between goroutines needs synchronization.

## Checklist

- [ ] Methods that change state have a pointer receiver.
- [ ] My entity maps store pointers (`map[K]*T`).
- [ ] My tests check the stored state, not just the return value.
- [ ] Types holding a `sync.Mutex` are never copied.
- [ ] I have a constructor when the zero value is not valid.

:::callout[Key idea]{type="key"}
Go copies values when you assign them, pass them and read them from a map: if a method must change state, use a pointer receiver and store pointers.
:::
