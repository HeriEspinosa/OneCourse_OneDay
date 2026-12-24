---
title: Generics and constraints
slug: generics
objective: Choose the right constraint (any, comparable, cmp.Ordered or a custom one) and write reusable generic functions in Go.
minutes: 50
---

## A real situation

The platform team's `util` package has `SumInts`, `SumFloat64s`, `SumDurations`, `UniqueStrings`, `UniqueIDs` and `MaxInt64`: six nearly identical functions. Another part of the code uses `[]interface{}` with type assertions, and last week a `.(int)` on an `int64` caused a production panic. You are asked to cut that duplication without losing type safety, and to decide where generics help and where they do not.

## The concept

Since Go 1.18, functions and types can have **type parameters**. A type parameter goes in square brackets, and each one has a **constraint**: the interface that defines which operations are allowed on it.

```go
func Max[T cmp.Ordered](values ...T) (T, bool) {
	var zero T
	if len(values) == 0 {
		return zero, false
	}
	best := values[0]
	for _, v := range values[1:] {
		if v > best {
			best = v
		}
	}
	return best, true
}
```

The compiler **infers** `T` from the arguments: `Max(3, 9, 4)` uses `int` and `Max("b", "a")` uses `string`. If you call `Max` with a type that does not meet the constraint, the error shows up at compile time.

**The most common constraints:**

| Constraint | Allows | Typical use |
|---|---|---|
| `any` | assign, pass and return; nothing else | containers: `Stack[T]`, `Map` |
| `comparable` | `==` and `!=`; can be a map key | `Set[T]`, deduplicating, searching |
| `cmp.Ordered` | `<`, `>`, `<=`, `>=` (integers, floats and strings) | `Max`, sorting, ranges |
| a custom one | whatever you declare | adding numbers |

**Custom constraints with unions.** A constraint can list types. The `~` symbol also includes the types defined on top of them:

```go
type Number interface {
	~int | ~int64 | ~float64
}

func Sum[T Number](values []T) T {
	var total T
	for _, v := range values {
		total += v
	}
	return total
}
```

With `~int64`, `Sum` also accepts `time.Duration`, which is defined as an `int64`. Without the tilde, `Sum([]time.Duration{…})` would not compile.

**Generic types.** Structs can have type parameters too:

```go
type Set[T comparable] struct{ items map[T]struct{} }

func NewSet[T comparable]() *Set[T] { return &Set[T]{items: map[T]struct{}{}} }
func (s *Set[T]) Add(v T)           { s.items[v] = struct{}{} }
func (s *Set[T]) Has(v T) bool      { _, ok := s.items[v]; return ok }
```

**Several type parameters.** A function can have more than one, each with its own constraint: `func GroupBy[T any, K comparable](items []T, key func(T) K) map[K][]T` groups items of any type by a key that must be comparable. The compiler infers both from the arguments.

**How they are compiled.** Go does not generate a full copy of the code for each type. It groups types that share the same memory shape (for example, all pointers) and shares the code among them, passing it a dictionary with the type information. The cost is usually negligible compared with `interface{}` and assertions. Even so, on very hot paths it is worth measuring with a benchmark before assuming a generic is as fast as hand-written code for one concrete type.

**The standard library is already generic.** Before writing your own function, check the `slices` (`Contains`, `Index`, `Sort`, `Max`, `Compact`), `maps` (`Keys`, `Values`, `Clone`) and `cmp` (`Compare`, `Or`) packages.

## Worked example

**Step 1. Merge the six functions.** `SumInts`, `SumFloat64s` and `SumDurations` become `Sum[T Number]`. `MaxInt64` disappears: there is `slices.Max`, and since Go 1.21 the `max` builtin too.

**Step 2. Deduplicate while keeping order.**

```go
func Unique[T comparable](values []T) []T {
	seen := make(map[T]struct{}, len(values))
	out := make([]T, 0, len(values))
	for _, v := range values {
		if _, ok := seen[v]; !ok {
			seen[v] = struct{}{}
			out = append(out, v)
		}
	}
	return out
}
```

`comparable` is exactly what is needed to use `T` as a map key. `UniqueStrings` and `UniqueIDs` disappear.

**Step 3. Remove the `[]interface{}`.** The code that used assertions moves to `Sum[int64]`. The `.(int)` panic can no longer happen, because the type is checked at compile time.

**Step 4. Decide where not to use generics.** Sending notifications (email, SMS, Slack) has **different behavior** per type. There, the right tool is an interface with methods, not a generic. Rule of thumb: generics when **the same algorithm** applies to several types; interfaces when **the behavior changes** with the type.

:::callout[Try it on your machine]{type="tip"}
Write a `go test -bench=.` benchmark that compares `Sum[int64]` with a version that takes `[]any` and uses assertions. Also look at the compile errors when you call `Sum` with a `[]string`: that is how the constraint protects you.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using `any` when you need `==` | `invalid operation: incomparable types in type set` | `comparable` |
| Using `comparable` to sort | `type parameter T cannot use operator >` | `cmp.Ordered` |
| Forgetting `~` in the constraint | Defined types such as `time.Duration` do not compile | `~int64` instead of `int64` |
| Generics for per-type behavior | A `switch any(v).(type)` inside the generic function | An interface with methods |
| Reinventing `slices` and `maps` | Utility functions that already exist | Use the standard library |

## Professional judgment

Start by writing concrete code. When you have **two or three copies** of the same algorithm for different types, extract the generic with the **weakest** constraint that works: `any` before `comparable`, and `comparable` before `cmp.Ordered`. That way the function serves more types. Prefer interfaces when what varies is behavior. And check the standard library first: many utilities every team used to write now live in `slices`, `maps` and `cmp`.

## Checklist

- [ ] I use generics when the same algorithm repeats for several types.
- [ ] I pick the weakest constraint that allows the operations I need.
- [ ] I use `~` in custom constraints to accept defined types.
- [ ] I check `slices`, `maps` and `cmp` before writing utilities.
- [ ] I use interfaces, not generics, when behavior changes per type.

:::callout[Key idea]{type="key"}
Generics reuse one algorithm with type safety: ask for the weakest constraint you need, and use interfaces when what changes is the behavior.
:::
