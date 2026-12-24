---
title: Endpoints y contratos con Minimal APIs
slug: endpoints-y-contratos
objective: Implementar endpoints REST en ASP.NET Core con rutas, DTO y códigos de estado que respeten el contrato HTTP.
minutes: 50
---

## Situación real

La API de productos de tu empresa responde `200 OK` a todo. Si el producto no existe, devuelve `200` con un cuerpo vacío; si el alta sale bien, devuelve `200` con el texto «ok». La aplicación móvil tiene que adivinar qué ha pasado, y la caché del CDN guarda errores como si fueran productos. Además, la entidad de la base de datos sale tal cual en el JSON, con el coste de compra incluido. Te piden una versión nueva con un contrato en el que se pueda confiar.

## El concepto

**Un endpoint une un método HTTP, una ruta y una función.** En ASP.NET Core, las Minimal APIs lo expresan en una línea. El framework rellena los parámetros a partir de su tipo y su nombre:

- **De la ruta:** `int id` en `/products/{id:int}`. Si el texto no es un entero, la ruta no coincide y la respuesta es `404`.
- **De la query:** un tipo simple que no está en la ruta, como `int size = 20`.
- **Del cuerpo JSON:** un tipo complejo, como `CreateProduct request`.
- **De los servicios:** lo registrado en el contenedor, como `IProductStore store`. También recibe el `CancellationToken` de la petición.

**El contrato es un DTO, no la entidad.** Un DTO es un record con los campos que publicas. Separa lo que guardas de lo que enseñas: añadir una columna no cambia la API, y nadie puede enviar campos que no esperas.

**El código de estado es parte de la respuesta:**

| Operación | Éxito | Fallo habitual |
|---|---|---|
| `GET /products/7` | `200` con el producto | `404` |
| `POST /products` | `201` y cabecera `Location` | `400` |
| `PUT /products/7` | `204` sin cuerpo | `404`, `400` |
| `DELETE /products/7` | `204` sin cuerpo | `404` |

Hay tres que resuelve el propio enrutador: `404` si ninguna ruta coincide, `405` si la ruta existe con otro método y `415` si el cuerpo no es JSON.

**`TypedResults` hace comprobable el contrato.** Con `Results<Ok<ProductDto>, NotFound>`, el compilador rechaza cualquier otra respuesta y la documentación OpenAPI se genera con los códigos reales.

**Duración de los servicios.** `AddSingleton` crea uno para toda la aplicación, `AddScoped` uno por petición y `AddTransient` uno cada vez que se pide. Un singleton que guarda un servicio *scoped* lo mantiene vivo más de lo debido: es un error clásico con el contexto de la base de datos.

## Ejemplo trabajado

**Paso 1. Define el contrato.** Entrada y salida son tipos distintos:

```csharp
record CreateProduct(string Name, long PriceCents);
record ProductDto(int Id, string Name, long PriceCents);
```

El cliente no envía el `Id`, así que `CreateProduct` no lo tiene. El importe va en céntimos enteros para evitar redondeos.

**Paso 2. Agrupa las rutas y tipa las respuestas.**

```csharp
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<IProductStore, InMemoryProductStore>();
var app = builder.Build();

var products = app.MapGroup("/products");

products.MapGet("/{id:int}", Results<Ok<ProductDto>, NotFound> (int id, IProductStore store) =>
    store.Find(id) is { } product
        ? TypedResults.Ok(product)
        : TypedResults.NotFound());

products.MapPost("/", (CreateProduct request, IProductStore store) =>
{
    var product = store.Add(request);
    return TypedResults.Created($"/products/{product.Id}", product);
});

app.Run();
```

**Paso 3. Comprueba el contrato desde fuera.** Un alta correcta responde así:

```text
201 Created
Location: /products/1
{"id":1,"name":"Taza","priceCents":900}
```

`GET /products/9` devuelve `404`, `PUT /products/1` devuelve `405` porque aún no existe esa operación, y `GET /products/abc` devuelve `404` gracias a la restricción `:int`.

**Paso 4. Publica la descripción.** Con el paquete `Microsoft.AspNetCore.OpenApi`, `AddOpenApi()` y `MapOpenApi()` generan `/openapi/v1.json` a partir de los tipos. El equipo móvil puede generar su cliente sin leer tu código.

:::callout[Práctica en tu máquina]{type="tip"}
Crea el proyecto con `dotnet new web -o Tienda`, copia el ejemplo e impleméntale `PUT` y `DELETE`. Prueba cada código con `curl -i` y compara la respuesta con la tabla. El ejercicio de esta página reproduce ese contrato en memoria.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Devolver `200` con un mensaje de error | El cliente interpreta textos | El código de estado que corresponde |
| Exponer la entidad de la base de datos | Campos internos en el JSON | Un DTO por operación |
| Verbos en la ruta: `/getProduct` | Una ruta por acción | Sustantivo en la ruta y método HTTP |
| Reutilizar ids borrados | Enlaces antiguos que abren otro recurso | Identificadores que nunca se repiten |
| Lógica de negocio en la lambda | Endpoints de 80 líneas | Un servicio que el endpoint invoca |

## Criterio profesional

Piensa el contrato antes que el código: **quien consume tu API no puede desplegar contigo**. Añadir un campo opcional es seguro; quitarlo, renombrarlo o cambiar su tipo rompe clientes y exige una versión nueva. Usa Minimal APIs para servicios nuevos y agrúpalas en un archivo por recurso cuando crezcan. Los controladores siguen siendo válidos, y no compensa migrarlos solo por estilo.

## Checklist

- [ ] Cada operación devuelve el código que describe lo que pasó.
- [ ] La entrada y la salida son DTO, nunca la entidad.
- [ ] Las altas responden `201` con `Location`.
- [ ] Los tipos de respuesta están declarados con `TypedResults`.
- [ ] El documento OpenAPI coincide con lo que hace la API.

:::callout[Idea clave]{type="key"}
Una API es un contrato: ruta, método, DTO y código de estado. Si el código dice la verdad, el cliente no tiene que adivinar.
:::
