---
title: Tipos, colecciones y valores nulos
slug: tipos-y-colecciones
objective: Elegir la colección adecuada en C# (List, Dictionary, HashSet) y tratar los valores nulos con tipos de referencia anulables y TryParse.
minutes: 50
---

## Situación real

Tu API bloquea a un usuario tras cinco intentos de acceso fallidos. Una auditoría descubre que el bloqueo se esquiva escribiendo `Ana`, `ana` o `ANA`: el contador trata cada variante como un usuario distinto. En la misma semana, el servicio se cae con una `NullReferenceException` porque un cliente no envía la cabecera `User-Agent`, y un precio de `1.5` se guarda como `15` en el servidor configurado en español. Son tres fallos distintos con un mismo origen: no saber qué garantiza cada tipo.

## El concepto

**Tipos de valor y tipos de referencia.** `int`, `long`, `bool`, `decimal` y los `struct` son tipos de **valor**: al asignarlos se copia el dato. Las clases, `List<T>` y los arrays son tipos de **referencia**: al asignarlos se copia la referencia, y las dos variables apuntan al mismo objeto.

```csharp
var original = new List<string> { "ana" };
var alias = original;          // misma lista
List<string> copia = [.. original];  // lista nueva
alias.Add("luis");             // original.Count == 2, copia.Count == 1
```

**Tipos de referencia anulables.** Con `<Nullable>enable</Nullable>`, activo en los proyectos nuevos, `string` significa «nunca debería ser null» y `string?` significa «puede faltar». El compilador avisa si usas un valor anulable sin comprobarlo: *CS8602, Dereference of a possibly null reference*. Son avisos en compilación, no comprobaciones en ejecución: un JSON externo puede dejar un null en una propiedad declarada como `string`.

- `header ?? "desconocido"` da un valor alternativo cuando es null.
- `header?.Length` devuelve null en lugar de fallar.
- `header!` solo silencia el aviso. No comprueba nada.

**Tres colecciones cubren casi todo:**

- **`List<T>`** guarda elementos en orden y permite acceso por posición. Buscar por valor recorre la lista entera.
- **`Dictionary<TKey, TValue>`** encuentra un valor por su clave en tiempo constante de media.
- **`HashSet<T>`** responde a «¿ya lo he visto?». `Add` devuelve `false` si el elemento ya estaba.

**El comparador forma parte del diccionario.** Por defecto, las claves de texto distinguen mayúsculas. Con `new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase)`, `Ana` y `ana` son la misma clave, y el diccionario conserva la grafía con la que se insertó por primera vez.

**Leer una clave que puede faltar.** `dict["x"]` lanza `KeyNotFoundException` si no existe. Usa `TryGetValue` cuando necesites distinguir «no está» de «vale cero», y `GetValueOrDefault` cuando el valor por defecto te sirva.

**`TryParse` en lugar de `Parse` para datos externos.** `Parse` lanza una excepción ante un dato inválido; `TryParse` devuelve `false`. En ambos casos, indica la cultura: `decimal.Parse("1.5")` devuelve **15** en un servidor con cultura `es-ES`, porque allí el punto separa miles. Para datos entre sistemas, usa siempre `CultureInfo.InvariantCulture`.

## Ejemplo trabajado

**Paso 1. El contador correcto.** El comparador se elige una sola vez, al crear el diccionario:

```csharp
var attempts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

void RegisterFailure(string user) =>
    attempts[user] = attempts.GetValueOrDefault(user) + 1;

bool IsBlocked(string user) =>
    attempts.TryGetValue(user, out var count) && count >= 5;
```

Tras cinco fallos con `Ana`, `ana`, `ANA`, `aNa` y `anA`, el diccionario tiene una sola clave (`Ana`) con valor 5, e `IsBlocked("ana")` devuelve `true`.

**Paso 2. La cabecera que puede faltar.** El tipo lo dice y el compilador obliga a decidir:

```csharp
string? header = request.Headers.UserAgent;
var agent = header ?? "desconocido";
```

**Paso 3. El precio que llega como texto.**

```csharp
if (!decimal.TryParse(text, NumberStyles.Number, CultureInfo.InvariantCulture, out var price))
    return Results.BadRequest("Precio inválido");
```

`1.5` es siempre uno y medio, esté donde esté el servidor, y un texto inválido produce un 400 en lugar de un 500.

**Paso 4. Ojo con la concurrencia.** `Dictionary` no admite escrituras simultáneas. En una API que atiende varias peticiones a la vez, este contador necesitaría `ConcurrentDictionary` o, si hay varias instancias, un almacén compartido como Redis.

:::callout[Práctica en tu máquina]{type="tip"}
Guarda el código en `prueba.cs` y ejecútalo con `dotnet run prueba.cs`: desde .NET 10 no hace falta crear un proyecto. En tus proyectos, añade `<WarningsAsErrors>nullable</WarningsAsErrors>` al `.csproj` para que un posible null detenga la compilación.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Leer con `dict[clave]` una clave que puede faltar | `KeyNotFoundException` en producción | `TryGetValue` o `GetValueOrDefault` |
| `Parse` sin cultura en datos externos | Importes inflados según el servidor (`19.99` → `1999`) | `TryParse` con `InvariantCulture` |
| Silenciar avisos con `!` | `NullReferenceException` lejos del origen | Comprobar el null o usar `??` |
| Creer que `var copia = lista` copia | Cambios que aparecen en dos sitios | `[.. lista]` o `new List<T>(lista)` |
| Normalizar claves con `ToLower()` | Resultados distintos en cultura turca | Comparador `OrdinalIgnoreCase` |

## Criterio profesional

Elige la colección por la **pregunta que más se repite**: por posición, `List`; por clave, `Dictionary`; «¿está?», `HashSet`. Usa `long` o `decimal` para cantidades que pueden crecer y `decimal` para dinero, nunca `double`. Valida los nulos y los formatos en el borde del sistema, donde entran los datos, para que el interior trabaje con tipos no anulables. Y trata cada `!` del código como una deuda que hay que justificar.

## Checklist

- [ ] Sé qué variables comparten objeto y cuáles tienen su propia copia.
- [ ] Elijo el comparador de textos al crear el diccionario.
- [ ] Leo claves opcionales con `TryGetValue` o `GetValueOrDefault`.
- [ ] Convierto datos externos con `TryParse` e `InvariantCulture`.
- [ ] No uso `!` para ocultar avisos de nulos.

:::callout[Idea clave]{type="key"}
Cada tipo de C# promete algo: la colección, su comparador y el `?` deciden qué claves son iguales y qué puede faltar. Elígelos en el borde y el resto del código deja de adivinar.
:::
