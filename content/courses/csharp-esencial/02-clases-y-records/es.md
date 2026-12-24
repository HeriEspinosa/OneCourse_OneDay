---
title: Clases, records y structs
slug: clases-y-records
objective: Decidir entre class, record y struct según la igualdad, la mutabilidad y el coste de copia que necesita cada tipo del dominio.
minutes: 50
---

## Situación real

En la tienda, un cliente guarda dos veces la misma dirección y el sistema no detecta el duplicado: `direccionA == direccionB` devuelve `false` aunque todos los campos coinciden. Para arreglarlo, alguien convierte **todas** las clases en records. A la semana siguiente, dos pedidos distintos con los mismos datos se tratan como uno solo, y una lista de líneas aparece modificada en un pedido que nadie tocó. El problema no era la sintaxis: nadie decidió qué significa «ser igual» para cada tipo.

## El concepto

**`class`: identidad.** Dos objetos son iguales solo si son **el mismo objeto**. Es lo adecuado para entidades que cambian con el tiempo, como un pedido o un usuario: siguen siendo las mismas aunque cambien sus datos.

**`record`: valor.** Dos records son iguales si son del mismo tipo y **todos sus miembros** son iguales:

```csharp
record Address(string Street, string City, string PostalCode);

var a = new Address("Mayor 1", "Madrid", "28013");
var b = new Address("Mayor 1", "Madrid", "28013");
Console.WriteLine(a == b); // True
```

El compilador genera la igualdad, `GetHashCode`, un `ToString` legible y la copia con `with`. Las propiedades posicionales son `init`: se asignan al crear el objeto y después no cambian. Para obtener una variante, se crea otra: `a with { Street = "Sol 3" }`.

**La copia de `with` es superficial.** Si un record contiene una `List<string>`, el original y la copia comparten la misma lista. Además, `List<T>` se compara por referencia, así que dos records con listas de igual contenido **no** son iguales.

**`struct`: valor que se copia.** Cada asignación y cada paso como argumento copian todos los campos. Eso evita reservas de memoria en el heap cuando el tipo es pequeño, pero un struct mutable da sorpresas:

```csharp
var points = new List<Point> { new() { X = 1 } };
points[0].X = 5; // error CS1612: points[0] devuelve una copia
```

Declara los structs como `readonly struct` o `readonly record struct`. Ojo: en un `record struct` sin `readonly`, las propiedades posicionales **sí** se pueden modificar. Y `default(Money)` existe siempre, sin pasar por el constructor, con los números a cero y los textos a null.

**Construcción segura.** `required` obliga a dar valor a una propiedad al crear el objeto (si falta, error CS9035), e `init` impide cambiarla después (CS8852).

**Constructores primarios.** En `class PriceService(decimal rate)`, `rate` es un parámetro disponible en toda la clase, no una propiedad pública. En un `record`, en cambio, cada parámetro genera una propiedad.

## Ejemplo trabajado

**Paso 1. Pregunta qué es la igualdad para cada tipo.** Dos direcciones con los mismos datos son la misma: `record`. Dos pedidos con los mismos datos son pedidos distintos: `class`. Un importe es un valor pequeño que se copia mucho: `readonly record struct`.

```csharp
readonly record struct Money(long Cents, string Currency);
record OrderLine(string Sku, int Quantity);
```

**Paso 2. La entidad protege su estado.**

```csharp
sealed class Order
{
    private readonly List<OrderLine> _lines = [];

    public required string Id { get; init; }
    public required Address ShipTo { get; set; }
    public IReadOnlyList<OrderLine> Lines => _lines;

    public void AddLine(string sku, int quantity)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(quantity);
        _lines.Add(new OrderLine(sku, quantity));
    }
}
```

`Lines` se expone como solo lectura: la única forma de añadir una línea es `AddLine`, que valida la cantidad. Con `public List<OrderLine> Lines { get; set; }`, cualquier parte del código podría saltarse esa regla.

**Paso 3. Detecta el duplicado sin escribir comparaciones.** Como `Address` es un record, funciona directamente en un `HashSet`:

```csharp
var unique = new HashSet<Address> { a, b };
Console.WriteLine(unique.Count); // 1
```

**Paso 4. Cambia la dirección de un solo pedido.** `order.ShipTo = order.ShipTo with { Street = "Sol 3" };` crea una dirección nueva. Los demás pedidos que compartían la anterior no se enteran.

:::callout[Práctica en tu máquina]{type="tip"}
Copia los tipos `Address`, `Money` y `Order` en un archivo y ejecútalo con `dotnet run`. Provoca a propósito los errores CS1612, CS8852 y CS9035 y lee el mensaje completo: reconocerlos te ahorrará tiempo en el trabajo.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Convertir entidades en records | Dos entidades distintas resultan «iguales» | `class` con un `Id` |
| Record con una `List<T>` dentro | Igualdad falsa y listas compartidas tras `with` | Colección inmutable o igualdad propia |
| Struct mutable | CS1612 o cambios que se pierden | `readonly struct` y crear valores nuevos |
| Exponer `List<T>` con `set` | Reglas que se saltan desde fuera | Lista privada e `IReadOnlyList<T>` |
| Clave de `HashSet` mutable | El elemento «desaparece» del conjunto | Usar como clave solo tipos inmutables |

## Criterio profesional

Empieza por `class` para lo que tiene identidad y ciclo de vida, y por `record` para lo que se define solo por sus datos: direcciones, eventos, DTO, resultados. Reserva `struct` para valores pequeños (la guía de .NET orienta a menos de 16 bytes), inmutables y muy numerosos, y mide antes de elegirlo por rendimiento. Marca las clases como `sealed` salvo que las hayas diseñado para heredar. Y si dudas, pregunta al negocio: «si dos tienen los mismos datos, ¿son el mismo?».

## Checklist

- [ ] Puedo decir qué significa la igualdad en cada tipo que creo.
- [ ] Mis entidades son clases con identidad; mis valores, records.
- [ ] Mis structs son `readonly` y pequeños.
- [ ] No hay listas mutables expuestas ni compartidas tras un `with`.
- [ ] Los datos obligatorios son `required` o van en el constructor.

:::callout[Idea clave]{type="key"}
Elige el tipo por su igualdad: `class` si importa quién es, `record` si solo importa qué contiene y `readonly struct` si además es pequeño y se copia mucho.
:::
