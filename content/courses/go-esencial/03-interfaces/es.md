---
title: Interfaces implícitas
slug: interfaces
objective: Diseñar interfaces pequeñas que se satisfacen implícitamente y distinguir una interfaz nil de una que contiene un puntero nil.
minutes: 50
---

## Situación real

El servicio de facturación llama directamente al cliente HTTP del proveedor de pagos, así que cada test unitario hace una petición real y la suite tarda 6 minutos. Además, la semana pasada hubo un incidente extraño: una función devolvía «sin error», pero `if err != nil` se cumplía siempre y todos los cobros se marcaban como fallidos. Las dos situaciones se resuelven entendiendo las interfaces de Go.

## El concepto

**Una interfaz es un conjunto de métodos.** Un tipo la satisface **implícitamente**, por el simple hecho de tener esos métodos. No existe `implements`:

```go
type Charger interface {
	Charge(ctx context.Context, customerID string, cents int) (string, error)
}
```

Cualquier tipo con un método `Charge` con esa firma es un `Charger`: el cliente real del proveedor, un fake para los tests o un decorador que añade reintentos. El paquete que **usa** la interfaz es el que la declara, y el proveedor no necesita saber que existe.

**Interfaces pequeñas.** La biblioteca estándar está construida con interfaces de uno o dos métodos: `io.Reader` (`Read`), `io.Writer` (`Write`), `fmt.Stringer` (`String`) y `error` (`Error`). Cuantos menos métodos pide una interfaz, más tipos la cumplen y más fácil es escribir un fake. Proverbio de Go: «cuanto mayor es la interfaz, más débil es la abstracción».

**«Acepta interfaces, devuelve structs».** Las funciones reciben la interfaz mínima que necesitan y devuelven tipos concretos. Así el llamante conserva acceso a todo el tipo y decide él qué abstraer.

**Conjuntos de métodos.** Si los métodos tienen receptor puntero, solo `*T` satisface la interfaz, no `T`. `var c Charger = Client{}` falla al compilar; `var c Charger = &Client{}` funciona.

**El valor de una interfaz es un par (tipo, valor).** Una interfaz es `nil` solo si **las dos** partes son nil. Ahí está el origen del incidente:

```go
type PaymentError struct{ Code string }

func (e *PaymentError) Error() string { return "pago rechazado: " + e.Code }

func validate(cents int) error {
	var perr *PaymentError // puntero nil
	if cents <= 0 {
		perr = &PaymentError{Code: "amount"}
	}
	return perr // ¡interfaz con tipo *PaymentError y valor nil: NO es nil!
}
```

`validate(100) != nil` es `true`. La interfaz devuelta tiene tipo (`*PaymentError`) aunque su valor sea nil. La corrección es devolver `nil` literal en el camino sin error: `if cents <= 0 { return &PaymentError{…} }; return nil`.

**Recuperar el tipo concreto.** La aserción `v, ok := x.(T)` comprueba si la interfaz contiene un `T` (sin `ok`, un fallo provoca un pánico). El `switch v := x.(type)` decide entre varios tipos. `any` es el alias de `interface{}`, que cumple cualquier tipo: úsalo solo cuando de verdad aceptas cualquier cosa.

## Ejemplo trabajado

**Paso 1. Declara la interfaz donde se usa.** En el paquete de facturación:

```go
type Charger interface {
	Charge(ctx context.Context, customerID string, cents int) (string, error)
}

type Billing struct{ payments Charger }

func (b *Billing) Close(ctx context.Context, inv *Invoice) error {
	id, err := b.payments.Charge(ctx, inv.CustomerID, inv.Cents)
	if err != nil {
		return fmt.Errorf("factura %s: %w", inv.ID, err)
	}
	inv.PaymentID = id
	return nil
}
```

**Paso 2. Un fake para los tests.** Cumple la interfaz sin declararlo:

```go
type fakeCharger struct{ calls int }

func (f *fakeCharger) Charge(ctx context.Context, id string, cents int) (string, error) {
	f.calls++
	return "pay_test_1", nil
}
```

`&Billing{payments: &fakeCharger{}}` permite probar `Close` en milisegundos y sin red.

**Paso 3. Verificación en compilación.** Para que un cambio de firma rompa la compilación y no la ejecución, añade `var _ Charger = (*stripe.Client)(nil)` junto al adaptador real.

**Paso 4. Arregla el incidente.** Busca funciones que declaren `var err *TipoError` y lo devuelvan como `error`, y cámbialas para que devuelvan `nil` explícito. Revísalo en cada code review: el compilador no lo detecta.

:::callout[Práctica en tu máquina]{type="tip"}
Reproduce el incidente en un `main.go` local con `fmt.Println(validate(100) != nil)` y comprueba que imprime `true`. Después aplica la corrección. Prueba también a escribir un fake para `io.Writer` (un `bytes.Buffer` ya lo es) y a pasárselo a `fmt.Fprintf`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Devolver un puntero nil tipado como `error` | `err != nil` aunque «no hubo error» | Devolver `nil` literal en el camino feliz |
| Interfaces enormes «por si acaso» | Fakes de 15 métodos en los tests | Interfaces de 1 a 3 métodos, definidas por el consumidor |
| Declarar la interfaz junto a la implementación | Paquetes que exportan `IService` y `Service` | Declararla en el paquete que la usa |
| Aserciones sin `ok` | `panic: interface conversion` | `v, ok := x.(T)` o `switch x.(type)` |
| `any` en todas partes | Conversiones y pánicos en tiempo de ejecución | Tipos concretos, genéricos o interfaces con métodos |

## Criterio profesional

Introduce una interfaz cuando haya **dos implementaciones reales** (el proveedor y el fake de los tests cuentan) o un límite claro entre paquetes. No crees una interfaz por cada struct: la abstracción prematura dificulta navegar el código. Mantén las interfaces pequeñas y del lado del consumidor, y devuelve tipos concretos. En los caminos de error, devuelve siempre `nil` explícito cuando no hay error.

## Checklist

- [ ] Mis interfaces tienen pocos métodos y las declara quien las usa.
- [ ] Mis funciones aceptan interfaces y devuelven tipos concretos.
- [ ] Sé qué satisface la interfaz: `T` o `*T`.
- [ ] Nunca devuelvo un puntero nil tipado como `error`.
- [ ] Uso aserciones con `ok` o un `switch` de tipos.

:::callout[Idea clave]{type="key"}
En Go las interfaces se cumplen sin declararlo: hazlas pequeñas, defínelas donde se usan y recuerda que una interfaz solo es nil si su tipo y su valor lo son.
:::
