---
title: Implicit interfaces
slug: interfaces
objective: Design small, implicitly satisfied interfaces and distinguish a nil interface from one holding a nil pointer.
minutes: 50
---

## A real situation

The billing service calls the payment provider's HTTP client directly, so every unit test makes a real request and the suite takes 6 minutes. On top of that, last week there was a strange incident: a function returned "no error", yet `if err != nil` was always true and every charge was marked as failed. Both problems are solved by understanding Go interfaces.

## The concept

**An interface is a set of methods.** A type satisfies it **implicitly**, simply by having those methods. There is no `implements`:

```go
type Charger interface {
	Charge(ctx context.Context, customerID string, cents int) (string, error)
}
```

Any type with a `Charge` method with that signature is a `Charger`: the provider's real client, a test fake or a decorator that adds retries. The package that **uses** the interface declares it, and the provider does not need to know it exists.

**Small interfaces.** The standard library is built on one- or two-method interfaces: `io.Reader` (`Read`), `io.Writer` (`Write`), `fmt.Stringer` (`String`) and `error` (`Error`). The fewer methods an interface asks for, the more types satisfy it and the easier a fake is to write. As the Go proverb says: "the bigger the interface, the weaker the abstraction".

**"Accept interfaces, return structs".** Functions take the smallest interface they need and return concrete types. That way the caller keeps access to the whole type and decides what to abstract.

**Method sets.** If the methods have pointer receivers, only `*T` satisfies the interface, not `T`. `var c Charger = Client{}` fails to compile; `var c Charger = &Client{}` works.

**An interface value is a (type, value) pair.** An interface is `nil` only if **both** parts are nil. That is where the incident came from:

```go
type PaymentError struct{ Code string }

func (e *PaymentError) Error() string { return "payment declined: " + e.Code }

func validate(cents int) error {
	var perr *PaymentError // nil pointer
	if cents <= 0 {
		perr = &PaymentError{Code: "amount"}
	}
	return perr // interface with type *PaymentError and a nil value: NOT nil!
}
```

`validate(100) != nil` is `true`. The returned interface has a type (`*PaymentError`) even though its value is nil. The fix is to return a literal `nil` on the no-error path: `if cents <= 0 { return &PaymentError{…} }; return nil`.

**Getting the concrete type back.** The assertion `v, ok := x.(T)` checks whether the interface holds a `T` (without `ok`, a mismatch panics). A `switch v := x.(type)` chooses among several types. `any` is the alias of `interface{}`, which every type satisfies: use it only when you really accept anything.

## Worked example

**Step 1. Declare the interface where it is used.** In the billing package:

```go
type Charger interface {
	Charge(ctx context.Context, customerID string, cents int) (string, error)
}

type Billing struct{ payments Charger }

func (b *Billing) Close(ctx context.Context, inv *Invoice) error {
	id, err := b.payments.Charge(ctx, inv.CustomerID, inv.Cents)
	if err != nil {
		return fmt.Errorf("invoice %s: %w", inv.ID, err)
	}
	inv.PaymentID = id
	return nil
}
```

**Step 2. A fake for the tests.** It satisfies the interface without saying so:

```go
type fakeCharger struct{ calls int }

func (f *fakeCharger) Charge(ctx context.Context, id string, cents int) (string, error) {
	f.calls++
	return "pay_test_1", nil
}
```

`&Billing{payments: &fakeCharger{}}` lets you test `Close` in milliseconds, with no network.

**Step 3. Compile-time check.** So that a signature change breaks the build rather than a run, add `var _ Charger = (*stripe.Client)(nil)` next to the real adapter.

**Step 4. Fix the incident.** Look for functions that declare `var err *SomeError` and return it as `error`, and change them to return an explicit `nil`. Check for this in code reviews: the compiler does not catch it.

:::callout[Try it on your machine]{type="tip"}
Reproduce the incident in a local `main.go` with `fmt.Println(validate(100) != nil)` and check that it prints `true`. Then apply the fix. Also try writing a fake for `io.Writer` (a `bytes.Buffer` already is one) and passing it to `fmt.Fprintf`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Returning a typed nil pointer as `error` | `err != nil` even though "nothing failed" | Return a literal `nil` on the happy path |
| Huge interfaces "just in case" | 15-method fakes in tests | Interfaces of 1 to 3 methods, defined by the consumer |
| Declaring the interface next to the implementation | Packages exporting both `IService` and `Service` | Declare it in the package that uses it |
| Assertions without `ok` | `panic: interface conversion` | `v, ok := x.(T)` or `switch x.(type)` |
| `any` everywhere | Runtime conversions and panics | Concrete types, generics or interfaces with methods |

## Professional judgment

Introduce an interface when there are **two real implementations** (the provider and the test fake count) or a clear boundary between packages. Do not create one interface per struct: premature abstraction makes the code harder to navigate. Keep interfaces small and on the consumer side, and return concrete types. On error paths, always return an explicit `nil` when there is no error.

## Checklist

- [ ] My interfaces have few methods and are declared by whoever uses them.
- [ ] My functions accept interfaces and return concrete types.
- [ ] I know what satisfies the interface: `T` or `*T`.
- [ ] I never return a typed nil pointer as `error`.
- [ ] I use assertions with `ok` or a type switch.

:::callout[Key idea]{type="key"}
In Go, interfaces are satisfied without saying so: keep them small, define them where they are used, and remember an interface is nil only if both its type and its value are nil.
:::
