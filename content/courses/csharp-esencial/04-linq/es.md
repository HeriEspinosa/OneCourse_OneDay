---
title: LINQ y ejecución diferida
slug: linq
objective: Transformar y agregar datos con LINQ (Where, DistinctBy, GroupBy, ToDictionary) controlando la ejecución diferida y el orden de los operadores.
minutes: 50
---

## Situación real

El panel de soporte muestra cuántos tickets cierra cada agente. El código son tres bucles anidados con listas auxiliares, y nadie se atreve a tocarlo. Una compañera lo reescribe con LINQ en seis líneas, pero aparecen dos problemas nuevos: los números no cuadran, porque los tickets repetidos cuentan doble, y el panel tarda diez segundos, porque la misma consulta se ejecuta cuatro veces contra la base de datos. LINQ es claro cuando sabes **cuándo** se ejecuta y **en qué orden**.

## El concepto

**LINQ es una cadena de operadores sobre una secuencia.** Cada operador recibe una secuencia y devuelve otra, o un resultado:

- **Filtrar y transformar:** `Where`, `Select`, `OfType<T>` (se queda con los elementos de ese tipo y descarta los null).
- **Quitar repetidos:** `Distinct`, `DistinctBy(x => x.Id)`. Conservan la primera aparición.
- **Agrupar:** `GroupBy(x => x.Agent)` devuelve grupos con una clave (`Key`) y sus elementos.
- **Ordenar:** `OrderBy`, `OrderByDescending` y, para desempatar, `ThenBy`.
- **Terminar:** `Sum`, `Count`, `Average`, `First`, `Any`, `ToList`, `ToDictionary`.

**Ejecución diferida.** `Where`, `Select` y `GroupBy` no hacen nada al llamarlos: describen el trabajo. La consulta se ejecuta al **enumerarla**, con `foreach` o con un operador que termina, y se ejecuta de nuevo cada vez:

```csharp
var minutes = new List<int> { 10, 20 };
var longOnes = minutes.Where(m => m > 15); // aún no se ejecuta
minutes.Add(30);
Console.WriteLine(longOnes.Count()); // 2: ve también el 30
```

Si vas a usar el resultado más de una vez, guárdalo con `ToList()`.

**El orden de los operadores cambia el resultado.** `DistinctBy(id)` seguido de `Where(cerrado)` significa «quédate con la primera línea de cada ticket y mira si está cerrada». Al revés significa «entre las líneas cerradas, quédate con una por ticket». Son dos preguntas distintas de negocio.

**Secuencias vacías.** `Sum` devuelve 0, pero `Max`, `Average` y `First` lanzan `InvalidOperationException` (*Sequence contains no elements*). Usa `FirstOrDefault`, o `DefaultIfEmpty(0).Max()`, cuando el vacío sea un caso normal.

**Con Entity Framework, la consulta es SQL.** Sobre un `IQueryable`, `Where` se traduce a SQL y filtra en la base de datos. Si llamas a `ToList()` antes de `Where`, traes la tabla entera a memoria y filtras después.

## Ejemplo trabajado

**Paso 1. Parte de datos con tipo.** Cada línea del informe ya es un record:

```csharp
record Ticket(string Id, string Agent, DateOnly ClosedOn, int Minutes, string Status);
```

**Paso 2. Escribe la cadena en el orden de la pregunta.** «De cada ticket, su primera línea; de esas, las cerradas; por agente, cuántas y cuánto tardan de media»:

```csharp
var report = tickets
    .DistinctBy(t => t.Id)
    .Where(t => t.Status == "closed")
    .GroupBy(t => t.Agent)
    .Select(g => new
    {
        Agent = g.Key,
        Closed = g.Count(),
        AvgMinutes = g.Average(t => t.Minutes),
    })
    .OrderByDescending(r => r.Closed)
    .ThenBy(r => r.Agent)
    .ToList();
```

Cada línea responde a una parte de la frase. `Average` es seguro aquí porque un grupo nunca está vacío. `ThenBy` hace que dos agentes empatados salgan siempre en el mismo orden.

**Paso 3. Materializa una sola vez.** El `ToList()` final fija el resultado. El panel puede contar, mostrar y exportar `report` sin repetir la consulta.

**Paso 4. Usa el operador que ya existe.** Si solo necesitas contar por clave, `tickets.CountBy(t => t.Agent)` (desde .NET 9) sustituye a `GroupBy` más `Count` sin guardar los grupos en memoria.

:::callout[Práctica en tu máquina]{type="tip"}
Pon un `Console.WriteLine` dentro de un `Where` y enumera la consulta dos veces: verás cómo se ejecuta dos veces. Si usas Entity Framework, activa el registro de SQL y compara la consulta con `ToList()` antes y después del `Where`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Enumerar varias veces la misma consulta | La base de datos recibe consultas repetidas | `ToList()` una vez y reutilizar |
| Filtrar antes de quitar repetidos sin pensarlo | Totales que no cuadran con el origen | Ordenar los operadores según la regla de negocio |
| `ToList()` antes de `Where` con EF | Mucha memoria y consultas lentas | Filtrar sobre el `IQueryable` |
| `First` o `Max` sobre algo que puede estar vacío | `InvalidOperationException` | `FirstOrDefault` o `DefaultIfEmpty` |
| `Count() > 0` para saber si hay algo | Recorre todo o cuenta de más | `Any()` |

## Criterio profesional

Una cadena de LINQ debe leerse como la pregunta de negocio. Si pasa de siete u ocho operadores, dale nombre a un paso intermedio. Evita efectos secundarios dentro de `Select` o `Where`: con la ejecución diferida, no sabes cuántas veces ocurrirán. Un `foreach` sigue siendo mejor cuando hay que detenerse a mitad, acumular varios resultados a la vez o depurar paso a paso. Y en código muy frecuente, mide antes de sustituir LINQ por bucles.

## Checklist

- [ ] Sé en qué línea se ejecuta de verdad cada consulta.
- [ ] El orden de los operadores responde a la regla de negocio.
- [ ] Materializo con `ToList()` lo que uso más de una vez.
- [ ] He decidido qué ocurre con una secuencia vacía.
- [ ] Desempato las ordenaciones con `ThenBy`.

:::callout[Idea clave]{type="key"}
Una consulta LINQ es una descripción que se ejecuta cada vez que la enumeras. Ordena los operadores como la pregunta de negocio y materializa una sola vez.
:::
