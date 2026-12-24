---
title: Interfaces y pattern matching
slug: interfaces-y-pattern-matching
objective: Modelar variantes con records y aplicar reglas de negocio con switch expressions y patrones de propiedad, relacionales y de lista.
minutes: 50
---

## Situación real

El módulo de pagos calcula la comisión con una cadena de `if`: comprueba `tipo == "card"`, luego una marca, luego si es extranjera, y cada condición depende de la anterior. Finanzas pide añadir las transferencias. El cambio funciona, pero nadie actualiza el informe mensual, que tiene su propia cadena de `if`, y las transferencias aparecen sin comisión durante dos meses. El compilador no pudo avisar, porque para él solo había textos.

## El concepto

C# ofrece dos formas de que el comportamiento dependa del tipo.

**1. Interfaces: conjunto abierto de implementaciones.** Una interfaz declara qué se puede hacer, y cada clase decide cómo:

```csharp
interface INotifier { Task SendAsync(string to, string message); }

sealed class Checkout(INotifier notifier)
{
    public Task ConfirmAsync(string email) =>
        notifier.SendAsync(email, "Pedido confirmado");
}
```

`Checkout` no sabe si el aviso sale por correo o por SMS. En producción recibe una implementación real; en los tests, una falsa que guarda los mensajes en una lista. Añadir un canal nuevo no obliga a tocar `Checkout`.

**2. Pattern matching: conjunto cerrado de variantes.** Cuando las variantes son datos conocidos y lo que cambia son las reglas, decláralas como records y decide con una `switch` expression. Se evalúa **de arriba abajo** y gana el primer patrón que encaja:

| Patrón | Ejemplo | Encaja cuando |
|---|---|---|
| De tipo | `Card card` | el valor es una `Card` |
| De propiedad | `Card { Foreign: true }` | además, la propiedad cumple |
| Relacional | `< 18`, `>= 18 and < 65` | el número está en el rango |
| De lista | `["card", var brand]` | hay exactamente esos elementos |
| Con `when` | `Transfer when cents >= 100_000` | además, se cumple la condición |
| Descarte | `_` | cualquier otro valor |

`x is not null` y `x is string s` son los mismos patrones usados dentro de un `if`.

**Exhaustividad.** Si falta un caso, el compilador avisa con CS8509 y, si ese valor llega en ejecución, se lanza `SwitchExpressionException`. Con C# 15 (.NET 11) puedes declarar la jerarquía como `closed record Payment`: solo se puede derivar de ella en el mismo ensamblado, el compilador conoce todas las variantes y no hace falta el `_`. En versiones anteriores se usa `abstract record` con un caso final que lanza una excepción.

**El orden importa.** Pon primero lo más específico. Si un caso general va antes, los siguientes son inalcanzables, y el compilador lo rechaza con el error CS8510.

## Ejemplo trabajado

**Paso 1. Declara las variantes.** Cada una lleva solo los datos que le corresponden:

```csharp
closed record Payment;
sealed record Card(string Brand, bool Foreign) : Payment;
sealed record Transfer(string Iban) : Payment;
sealed record Cash : Payment;
```

Una transferencia con marca de tarjeta ya no se puede representar.

**Paso 2. Convierte el texto en el borde.** Los patrones de lista describen la forma exacta de la entrada:

```csharp
Payment? Parse(string text) => text.Split(':') switch
{
    ["card", var brand] => new Card(brand, Foreign: false),
    ["card", var brand, "foreign"] => new Card(brand, Foreign: true),
    ["transfer", { Length: 24 } iban] => new Transfer(iban),
    ["cash"] => new Cash(),
    _ => null,
};
```

`cash:1` tiene dos elementos, así que no encaja con `["cash"]` y se rechaza. No hay que comprobar longitudes a mano.

**Paso 3. Escribe las reglas como una tabla.**

```csharp
long FeeCents(Payment payment, long cents) => payment switch
{
    Card { Brand: "amex" } => cents * 3 / 100,
    Card { Foreign: true } => cents * 2 / 100,
    Card => cents * 1 / 100,
    Transfer when cents >= 100_000 => 0,
    Transfer => 50,
    Cash => 0,
};
```

Para 100 €, una `amex` extranjera paga 3 €, porque su regla va primero. Cualquiera de Finanzas puede revisar esta tabla.

**Paso 4. Añade una variante y deja que el compilador te guíe.** Al declarar `sealed record Wallet(string Provider) : Payment;`, cada `switch` que no la contempla produce un aviso CS8509: el cálculo de comisiones y también el informe olvidado.

:::callout[Práctica en tu máquina]{type="tip"}
Añade `<WarningsAsErrors>CS8509</WarningsAsErrors>` a tu `.csproj` para que un caso sin cubrir detenga la compilación. `closed` necesita el SDK de .NET 11; comprueba el tuyo con `dotnet --version`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Un `_` que devuelve un valor «razonable» | Las variantes nuevas pasan sin avisar | Cubrir cada caso o lanzar una excepción |
| Caso general antes que el específico | Error CS8510 | Ordenar de específico a general |
| Límites con `<` donde toca `<=` | Falla justo en 20 g o 500 g | Probar el límite y el valor siguiente |
| Interfaz con una sola implementación y sin tests que la necesiten | Navegar por capas que no aportan nada | Usar la clase directamente |
| Variante como texto y propiedades opcionales | Combinaciones imposibles en los datos | Un record por variante |

## Criterio profesional

Pregúntate **qué va a crecer**. Si crecerán las implementaciones (proveedores de correo, almacenes, pasarelas), usa una interfaz: añadir una no toca el código existente. Si crecerán las operaciones sobre un conjunto estable de variantes (calcular, validar, informar), usa records y pattern matching. Mantén las interfaces pequeñas y defínelas según lo que necesita quien las consume. Y si una `switch` expression pasa de unos diez casos, extrae los cálculos a métodos con nombre.

## Checklist

- [ ] Sé si lo que crecerá son las implementaciones o las operaciones.
- [ ] Cada variante es un record con solo sus datos.
- [ ] Los casos van de más específico a más general.
- [ ] No hay un `_` que esconda variantes nuevas.
- [ ] He probado cada límite y el valor siguiente.

:::callout[Idea clave]{type="key"}
Interfaz cuando crecen las implementaciones; records y `switch` cuando crecen las reglas. Con variantes cerradas, el compilador te señala cada sitio que olvidaste actualizar.
:::
