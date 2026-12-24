---
title: Endpoints and contracts with Minimal APIs
slug: endpoints-and-contracts
objective: Implement REST endpoints in ASP.NET Core with routes, DTOs and status codes that honor the HTTP contract.
minutes: 50
---

## A real situation

Your company's products API answers `200 OK` to everything. If the product does not exist, it returns `200` with an empty body; if creation works, it returns `200` with the text "ok". The mobile app has to guess what happened, and the CDN cache stores errors as if they were products. On top of that, the database entity goes straight into the JSON, purchase cost included. You are asked for a new version with a contract people can trust.

## The concept

**An endpoint joins an HTTP method, a route and a function.** In ASP.NET Core, Minimal APIs express it in one line. The framework fills in the parameters from their type and name:

- **From the route:** `int id` in `/products/{id:int}`. If the text is not an integer, the route does not match and the response is `404`.
- **From the query:** a simple type that is not in the route, such as `int size = 20`.
- **From the JSON body:** a complex type, such as `CreateProduct request`.
- **From services:** whatever is registered in the container, such as `IProductStore store`. It also receives the request's `CancellationToken`.

**The contract is a DTO, not the entity.** A DTO is a record with the fields you publish. It separates what you store from what you show: adding a column does not change the API, and nobody can send fields you do not expect.

**The status code is part of the response:**

| Operation | Success | Usual failure |
|---|---|---|
| `GET /products/7` | `200` with the product | `404` |
| `POST /products` | `201` and a `Location` header | `400` |
| `PUT /products/7` | `204` without a body | `404`, `400` |
| `DELETE /products/7` | `204` without a body | `404` |

The router itself takes care of three: `404` if no route matches, `405` if the route exists with another method and `415` if the body is not JSON.

**`TypedResults` makes the contract checkable.** With `Results<Ok<ProductDto>, NotFound>`, the compiler rejects any other response and the OpenAPI documentation is generated with the real codes.

**Service lifetimes.** `AddSingleton` creates one for the whole application, `AddScoped` one per request and `AddTransient` one each time it is requested. A singleton that holds a *scoped* service keeps it alive longer than it should: a classic mistake with the database context.

## Worked example

**Step 1. Define the contract.** Input and output are different types:

```csharp
record CreateProduct(string Name, long PriceCents);
record ProductDto(int Id, string Name, long PriceCents);
```

The client does not send the `Id`, so `CreateProduct` does not have it. The amount travels in whole cents to avoid rounding.

**Step 2. Group the routes and type the responses.**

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

**Step 3. Check the contract from the outside.** A successful creation responds like this:

```text
201 Created
Location: /products/1
{"id":1,"name":"Mug","priceCents":900}
```

`GET /products/9` returns `404`, `PUT /products/1` returns `405` because that operation does not exist yet, and `GET /products/abc` returns `404` thanks to the `:int` constraint.

**Step 4. Publish the description.** With the `Microsoft.AspNetCore.OpenApi` package, `AddOpenApi()` and `MapOpenApi()` generate `/openapi/v1.json` from the types. The mobile team can generate its client without reading your code.

:::callout[Try it on your machine]{type="tip"}
Create the project with `dotnet new web -o Shop`, copy the example and implement `PUT` and `DELETE`. Try each code with `curl -i` and compare the response with the table. The exercise on this page reproduces that contract in memory.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Returning `200` with an error message | The client parses text | The status code that applies |
| Exposing the database entity | Internal fields in the JSON | One DTO per operation |
| Verbs in the route: `/getProduct` | One route per action | A noun in the route and an HTTP method |
| Reusing deleted ids | Old links that open another resource | Identifiers that never repeat |
| Business logic in the lambda | 80-line endpoints | A service that the endpoint calls |

## Professional judgment

Think about the contract before the code: **whoever consumes your API cannot deploy together with you**. Adding an optional field is safe; removing it, renaming it or changing its type breaks clients and calls for a new version. Use Minimal APIs for new services and group them in one file per resource as they grow. Controllers are still valid, and migrating them only for style does not pay off.

## Checklist

- [ ] Each operation returns the code that describes what happened.
- [ ] Input and output are DTOs, never the entity.
- [ ] Creations respond `201` with `Location`.
- [ ] Response types are declared with `TypedResults`.
- [ ] The OpenAPI document matches what the API does.

:::callout[Key idea]{type="key"}
An API is a contract: route, method, DTO and status code. If the code tells the truth, the client does not have to guess.
:::
