---
title: Genéricos y constraints
slug: genericos
objective: Elegir el constraint adecuado (any, comparable, cmp.Ordered o uno propio) y escribir funciones genéricas reutilizables en Go.
minutes: 50
---

## Situación real

El paquete `util` del equipo de plataforma tiene `SumInts`, `SumFloat64s`, `SumDurations`, `UniqueStrings`, `UniqueIDs` y `MaxInt64`, seis funciones casi idénticas. Otra parte del código usa `[]interface{}` con aserciones, y la semana pasada un `.(int)` sobre un `int64` provocó un pánico en producción. Te piden reducir esa duplicación sin perder la seguridad de tipos, y decidir dónde los genéricos aportan y dónde no.

## El concepto

Desde Go 1.18, funciones y tipos pueden tener **parámetros de tipo**. Un parámetro de tipo va entre corchetes, y cada uno lleva un **constraint**: la interfaz que define qué operaciones se permiten sobre él.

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

El compilador **infiere** `T` a partir de los argumentos: `Max(3, 9, 4)` usa `int` y `Max("b", "a")` usa `string`. Si llamas a `Max` con un tipo que no cumple el constraint, el error aparece al compilar.

**Los constraints más habituales:**

| Constraint | Permite | Ejemplo de uso |
|---|---|---|
| `any` | asignar, pasar y devolver; nada más | contenedores: `Stack[T]`, `Map` |
| `comparable` | `==` y `!=`; puede ser clave de un map | `Set[T]`, deduplicar, buscar |
| `cmp.Ordered` | `<`, `>`, `<=`, `>=` (enteros, floats y strings) | `Max`, ordenar, rangos |
| uno propio | lo que declares | sumar números |

**Constraints propios con uniones.** Un constraint puede enumerar tipos. El símbolo `~` incluye también los tipos definidos sobre ellos:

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

Con `~int64`, `Sum` acepta también `time.Duration`, que está definido como `int64`. Sin la tilde, `Sum([]time.Duration{…})` no compilaría.

**Tipos genéricos.** Los structs también pueden tener parámetros de tipo:

```go
type Set[T comparable] struct{ items map[T]struct{} }

func NewSet[T comparable]() *Set[T] { return &Set[T]{items: map[T]struct{}{}} }
func (s *Set[T]) Add(v T)           { s.items[v] = struct{}{} }
func (s *Set[T]) Has(v T) bool      { _, ok := s.items[v]; return ok }
```

**Varios parámetros de tipo.** Una función puede tener más de uno, cada uno con su constraint: `func GroupBy[T any, K comparable](items []T, key func(T) K) map[K][]T` agrupa elementos de cualquier tipo por una clave que debe ser comparable. El compilador infiere los dos a partir de los argumentos.

**Cómo se compilan.** Go no genera una copia completa del código por cada tipo. Agrupa los tipos que tienen la misma forma en memoria (por ejemplo, todos los punteros) y comparte el código entre ellos, pasándole un diccionario con la información de tipos. El coste suele ser despreciable frente a `interface{}` con aserciones. Aun así, en rutas muy críticas conviene medirlo con un benchmark antes de asumir que un genérico es tan rápido como el código escrito a mano para un tipo concreto.

**La biblioteca estándar ya es genérica.** Antes de escribir tu propia función, mira los paquetes `slices` (`Contains`, `Index`, `Sort`, `Max`, `Compact`), `maps` (`Keys`, `Values`, `Clone`) y `cmp` (`Compare`, `Or`).

## Ejemplo trabajado

**Paso 1. Unifica las seis funciones.** `SumInts`, `SumFloat64s` y `SumDurations` se convierten en `Sum[T Number]`. `MaxInt64` desaparece: existe `slices.Max`, y desde Go 1.21 también el builtin `max`.

**Paso 2. Deduplica conservando el orden.**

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

`comparable` es justo lo necesario para usar `T` como clave de un map. `UniqueStrings` y `UniqueIDs` desaparecen.

**Paso 3. Elimina el `[]interface{}`.** El código que hacía aserciones pasa a `Sum[int64]`. El pánico de `.(int)` ya no puede ocurrir porque el tipo se comprueba al compilar.

**Paso 4. Decide dónde no usar genéricos.** El envío de notificaciones (correo, SMS, Slack) tiene un **comportamiento distinto** por tipo. Ahí lo correcto es una interfaz con métodos, no un genérico. Regla: genéricos cuando **el mismo algoritmo** se aplica a varios tipos; interfaces cuando **el comportamiento cambia** con el tipo.

:::callout[Práctica en tu máquina]{type="tip"}
Escribe un benchmark con `go test -bench=.` que compare `Sum[int64]` con una versión que recibe `[]any` y hace aserciones. Observa también los errores de compilación al llamar a `Sum` con `[]string`: así es como el constraint te protege.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar `any` cuando necesitas `==` | `invalid operation: incomparable types in type set` | `comparable` |
| Usar `comparable` para ordenar | `type parameter T cannot use operator >` | `cmp.Ordered` |
| Olvidar `~` en el constraint | Tipos definidos como `time.Duration` no compilan | `~int64` en lugar de `int64` |
| Genéricos para comportamiento distinto por tipo | `switch any(v).(type)` dentro de la función genérica | Una interfaz con métodos |
| Reinventar `slices` y `maps` | Funciones utilitarias que ya existen | Usar la biblioteca estándar |

## Criterio profesional

Empieza escribiendo código concreto. Cuando tengas **dos o tres copias** del mismo algoritmo para tipos distintos, extrae el genérico con el constraint **más débil** que funcione: `any` antes que `comparable`, y `comparable` antes que `cmp.Ordered`. Así la función sirve para más tipos. Prefiere interfaces cuando lo que varía es el comportamiento. Y revisa antes la biblioteca estándar: muchas utilidades que antes escribía cada equipo hoy están en `slices`, `maps` y `cmp`.

## Checklist

- [ ] Uso genéricos cuando el mismo algoritmo se repite para varios tipos.
- [ ] Elijo el constraint más débil que permite las operaciones que necesito.
- [ ] Uso `~` en los constraints propios para aceptar tipos definidos.
- [ ] Reviso `slices`, `maps` y `cmp` antes de escribir utilidades.
- [ ] Uso interfaces, no genéricos, cuando el comportamiento cambia por tipo.

:::callout[Idea clave]{type="key"}
Los genéricos reutilizan un mismo algoritmo con seguridad de tipos: pide el constraint más débil que necesites y usa interfaces cuando lo que cambia es el comportamiento.
:::
