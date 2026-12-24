---
title: Authorization and integration tests
slug: security-and-testing
objective: Implement JWT authentication, scopes and ownership checks in an ASP.NET Core API and prove them with integration tests.
minutes: 50
---

## A real situation

A customer reports it: by changing `/orders/1041` to `/orders/1042` in the address, someone else's order shows up, name and home address included. The API required signing in and every test was green. What nobody checked was **whose** order it is. This is broken access control, the first category of the OWASP Top 10, and in a European company it also means assessing whether the breach must be reported.

## The concept

**Authenticating is not authorizing.** There are three questions, and each has its own answer:

| Question | Mechanism | If it fails |
|---|---|---|
| Who are you? | Valid JWT | `401` |
| May you perform this operation? | Scope or policy | `403` |
| Is this resource yours? | Compare the owner | `404` or `403` |

**The JWT.** It is a text signed by the identity server with data (*claims*): who it is (`sub`), which API it is for (`aud`), who issued it (`iss`) and when it expires (`exp`). Your API checks the signature and those fields on every request. The content is encoded, **not encrypted**: anyone can read it, so do not put secrets in it.

**Policies group requirements.** `RequireAuthorization("orders:write")` declares what is needed right next to the route. Anything without a mark stays open, so it pays to have a default policy that requires a session and to open only what is public.

**Ownership is checked in the query.** No attribute knows whose order 1042 is. Filtering by user in the same `WHERE` is the safest option: someone else's order never even leaves the database.

**`403` or `404`?** Answering `403` for someone else's order confirms that it exists. With `404` you reveal nothing. Choose one and apply it the same way across the whole API.

**Integration tests cover what matters here.** `WebApplicationFactory` starts the complete application in memory, with its routing, its filters and its authorization. A unit test of the method would not have found this flaw.

## Worked example

**Step 1. Configure token validation.**

```csharp
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = "https://login.example.com";
        options.Audience = "orders-api";
    });

builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build())
    .AddPolicy("orders:write", policy => policy.RequireClaim("scope", "orders:write"));
```

With `Authority`, the API downloads the identity server's public keys and renews them. `SetFallbackPolicy` closes by default every endpoint that does not say otherwise. One detail: `RequireClaim` compares the whole value. If your identity server sends all the scopes in a single space-separated text, split them first in a claims transformation.

**Step 2. Filter by owner.**

```csharp
app.MapGet("/orders/{id:int}", async Task<Results<Ok<OrderDto>, NotFound>> (
    int id, ClaimsPrincipal user, ShopContext db, CancellationToken ct) =>
{
    var userId = user.FindFirstValue(ClaimTypes.NameIdentifier);
    var order = await db.Orders
        .Where(o => o.Id == id && o.OwnerId == userId)
        .Select(o => new OrderDto(o.Id, o.Status))
        .FirstOrDefaultAsync(ct);
    return order is null ? TypedResults.NotFound() : TypedResults.Ok(order);
});
```

The user always comes from the token, never from a parameter the client can change.

**Step 3. Write the test that would have prevented the incident.**

```csharp
public class OrdersApiTests(OrdersApiFactory factory) : IClassFixture<OrdersApiFactory>
{
    [Fact]
    public async Task A_customer_cannot_see_other_orders()
    {
        var client = factory.CreateClientFor("ana");
        var response = await client.GetAsync("/orders/1042"); // belongs to luis
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
```

`OrdersApiFactory` inherits from `WebApplicationFactory<Program>`, prepares a database with orders from two people and replaces authentication with a test scheme that reads the user from a header. That scheme lives only in the test project.

**Step 4. Complete the matrix.** For each endpoint: no session, no scope, someone else's resource and the correct case. These are four short tests that can be written as a `[Theory]`.

:::callout[Try it on your machine]{type="tip"}
Use `dotnet user-jwts create --scope orders:write` to issue development tokens without setting up an identity server; in that environment, register `AddJwtBearer()` without `Authority`. Call your API without a token, with an expired one and with another user's, and write down the three codes.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Only checking that there is a session | Changing the id shows other people's data | Filter by owner |
| Reading the user from the URL or the body | Anyone can impersonate them | Read it from the token |
| Looking for scopes with `Contains` in a text | `orders:reader` passes as `orders:read` | Compare whole elements |
| Endpoints left open by accident | A new route responds without a token | `SetFallbackPolicy` |
| Storing keys in `appsettings.json` | Secrets in the repository | Environment variables or a secret store |

## Professional judgment

Do not write your own identity system: use a proven one, such as Entra ID, Keycloak, Auth0 or ASP.NET Core Identity. Ask for short-lived tokens, because a stolen JWT works until it expires. Put the ownership check as close to the data as possible and turn it into a review habit: for every `{id}` in a route, ask "who else could request this?".

## Checklist

- [ ] Every endpoint requires a session except the ones declared public.
- [ ] Each operation checks its exact scope.
- [ ] Every resource with an `{id}` is filtered by owner.
- [ ] The user comes from the token, never from the request.
- [ ] There is a foreign-access test for each endpoint.

:::callout[Key idea]{type="key"}
Having a session does not grant everything: check who it is, what they may do and whose resource it is, and leave an automated test for each refusal.
:::
