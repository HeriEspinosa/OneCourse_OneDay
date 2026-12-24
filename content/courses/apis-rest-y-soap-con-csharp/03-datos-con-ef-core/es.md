---
title: Datos con EF Core sin consultas de más
slug: datos-con-ef-core
objective: Diseñar el acceso a datos de una API con EF Core usando proyecciones, paginación por clave y control de concurrencia.
minutes: 50
---

## Situación real

El listado de pedidos tarda 40 ms en tu equipo y 6 segundos en producción. En el registro aparecen 201 consultas para una página de 200 pedidos. El equipo aumenta la máquina y no mejora. Además, dos personas de almacén editan el mismo pedido a la vez y los cambios de una desaparecen sin aviso. EF Core hizo exactamente lo que el código pedía: nadie miró el SQL que generaba.

## El concepto

**El `DbContext` es una unidad de trabajo corta.** Representa una conversación con la base de datos: carga entidades, recuerda sus valores originales y, al llamar a `SaveChangesAsync`, envía los cambios en una transacción. `AddDbContext` crea uno por petición, que es lo correcto. No admite dos operaciones a la vez y nunca debe ser un singleton.

**La consulta se ejecuta al materializarla.** `Where`, `Select` y `OrderBy` construyen SQL; `ToListAsync` o `FirstOrDefaultAsync` lo envían. Todo lo que filtres después de materializar ocurre en la memoria de tu servidor.

**Proyecta lo que vas a devolver.** Un `Select` hacia un DTO pide solo esas columnas, resuelve las relaciones en la misma consulta y no deja entidades en seguimiento. Para una API de lectura es casi siempre la mejor opción.

**El problema N+1.** Una consulta trae N pedidos y después, por cada uno, otra trae sus líneas: N+1 viajes a la base de datos. Aparece al cargar relaciones dentro de un bucle. Se evita con una proyección o con `Include`. Ojo: sin `Include` ni carga diferida, la colección llega **vacía**, sin ningún error.

**Seguimiento.** Las entidades consultadas quedan vigiladas para detectar cambios. Si solo vas a leer entidades completas, `AsNoTracking()` ahorra memoria. A cambio, modificar una de ellas y guardar no hace nada: `SaveChanges` devuelve 0.

**Paginación.** `Skip(100_000).Take(20)` obliga a la base a recorrer cien mil filas. La paginación por clave pide «las 20 siguientes a la última que vi», y con un índice cuesta lo mismo en cualquier página. Pon siempre un máximo al tamaño.

**Concurrencia optimista.** Una columna de versión marcada como testigo se añade al `WHERE` de cada actualización. Si otra persona guardó antes, no se actualiza ninguna fila y EF Core lanza `DbUpdateConcurrencyException`.

## Ejemplo trabajado

**Paso 1. Mide.** Activa el registro de SQL en desarrollo con el nivel `Information` para `Microsoft.EntityFrameworkCore.Database.Command`. Cuenta las consultas de una petición: deberían ser una o dos, no cientos.

**Paso 2. Sustituye el bucle por una proyección.**

```csharp
var orders = await db.Orders
    .Where(o => o.CustomerId == customerId && o.Id > after)
    .OrderBy(o => o.Id)
    .Take(Math.Clamp(size, 1, 100))
    .Select(o => new OrderSummary(o.Id, o.Status, o.Lines.Sum(l => l.Quantity)))
    .ToListAsync(ct);
```

Una sola consulta sustituye a las 201. `after` es el último `Id` que recibió el cliente, y `Math.Clamp` impide que alguien pida un millón de filas.

**Paso 3. Protege la edición simultánea.**

```csharp
public class Order
{
    public int Id { get; set; }
    public required string Status { get; set; }
    [ConcurrencyCheck] public int Version { get; set; }
}
```

```csharp
order.Status = request.Status;
order.Version++;
try
{
    await db.SaveChangesAsync(ct);
}
catch (DbUpdateConcurrencyException)
{
    return TypedResults.Conflict();
}
```

La segunda persona recibe `409`, vuelve a cargar el pedido y decide con los datos actuales. En HTTP, la versión puede viajar como `ETag` y volver en `If-Match`; si no coincide, la respuesta es `412`.

**Paso 4. Actualiza muchas filas sin cargarlas.**

```csharp
await db.Orders
    .Where(o => o.Status == "draft" && o.CreatedAt < limit)
    .ExecuteUpdateAsync(s => s.SetProperty(o => o.Status, "expired"), ct);
```

Es un único `UPDATE`. No pasa por el seguimiento, así que las entidades que ya tuvieras cargadas no se enteran.

**Paso 5. Versiona el esquema.** `dotnet ef migrations add AddOrderVersion` genera el cambio en código. Revisa el SQL antes de aplicarlo en producción, y aplícalo en el despliegue, no al arrancar cada instancia.

:::callout[Práctica en tu máquina]{type="tip"}
Crea un proyecto con el paquete `Microsoft.EntityFrameworkCore.Sqlite`, guarda 200 pedidos con líneas y cuenta las consultas del bucle y de la proyección con `LogTo(Console.WriteLine)`. Después reproduce el conflicto con dos `DbContext` abiertos a la vez.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Consultar dentro de un bucle | Muchas consultas iguales en el registro | Proyección o `Include` |
| `ToListAsync()` antes de filtrar | Memoria alta y lentitud creciente | Filtrar antes de materializar |
| Listados sin límite | La respuesta crece cada mes | `Take` con un máximo |
| Concatenar valores en SQL | Inyección SQL | LINQ, o `FromSql` con interpolación |
| Ignorar la edición simultánea | Cambios que desaparecen | Testigo de concurrencia y `409` |

## Criterio profesional

EF Core es una buena opción por defecto en .NET: tipado, migraciones y parámetros seguros. Cuando una consulta necesite SQL a medida, escríbela con `FromSql` o Dapper en el mismo proyecto, sin abandonar lo demás. No envuelvas el `DbContext` en un repositorio genérico que solo repite sus métodos; crea consultas con nombre cuando aporten significado. Y prueba contra el mismo motor que usas en producción, porque cada uno traduce y compara de forma distinta.

## Checklist

- [ ] Sé cuántas consultas hace cada endpoint.
- [ ] Las lecturas proyectan a un DTO.
- [ ] Todo listado tiene orden, límite y paginación.
- [ ] Las ediciones simultáneas se detectan y responden `409` o `412`.
- [ ] Las migraciones se revisan y se aplican en el despliegue.

:::callout[Idea clave]{type="key"}
EF Core traduce lo que escribes: proyecta en una sola consulta, limita siempre el resultado y usa una versión para que nadie pise los cambios de otro.
:::
