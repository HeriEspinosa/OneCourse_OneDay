---
title: Autorización y pruebas de integración
slug: seguridad-y-pruebas
objective: Proteger una API de ASP.NET Core con autenticación JWT, permisos y comprobación de propiedad, y demostrarlo con pruebas de integración.
minutes: 50
---

## Situación real

Un cliente avisa: al cambiar `/orders/1041` por `/orders/1042` en la dirección, ve el pedido de otra persona, con nombre y domicilio. La API exigía haber iniciado sesión y todas las pruebas estaban en verde. Lo que nadie comprobaba era **de quién** es el pedido. Es un control de acceso roto, la primera categoría del OWASP Top 10, y en una empresa europea obliga además a valorar si hay que notificar la brecha.

## El concepto

**Autenticar no es autorizar.** Son tres preguntas, y cada una tiene su respuesta:

| Pregunta | Mecanismo | Si falla |
|---|---|---|
| ¿Quién eres? | Token JWT válido | `401` |
| ¿Puedes hacer esta operación? | Permiso o política | `403` |
| ¿Es tuyo este recurso? | Comparar propietario | `404` o `403` |

**El token JWT.** Es un texto firmado por el servidor de identidad con datos (*claims*): quién es (`sub`), para qué API sirve (`aud`), quién lo emitió (`iss`) y cuándo caduca (`exp`). Tu API comprueba la firma y esos campos en cada petición. El contenido va codificado, **no cifrado**: cualquiera puede leerlo, así que no pongas secretos.

**Las políticas agrupan requisitos.** `RequireAuthorization("orders:write")` declara junto a la ruta lo que hace falta. Lo que no lleva ninguna marca queda abierto, así que conviene una política por defecto que exija sesión y abrir solo lo público.

**La propiedad se comprueba en la consulta.** Ningún atributo sabe de quién es el pedido 1042. Filtrar por usuario en el mismo `WHERE` es lo más seguro: el pedido ajeno ni siquiera sale de la base de datos.

**¿`403` o `404`?** Responder `403` a un pedido ajeno confirma que existe. Con `404` no revelas nada. Elige uno y aplícalo igual en toda la API.

**Las pruebas de integración prueban lo que importa aquí.** `WebApplicationFactory` arranca la aplicación completa en memoria, con su enrutado, sus filtros y su autorización. Una prueba unitaria del método no habría encontrado este fallo.

## Ejemplo trabajado

**Paso 1. Configura la validación del token.**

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

Con `Authority`, la API descarga las claves públicas del servidor de identidad y las renueva. `SetFallbackPolicy` cierra por defecto todo endpoint que no diga otra cosa. Un detalle: `RequireClaim` compara el valor completo. Si tu servidor de identidad envía todos los permisos en un solo texto separado por espacios, sepáralos antes en una transformación de *claims*.

**Paso 2. Filtra por propietario.**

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

El usuario sale siempre del token, nunca de un parámetro que el cliente pueda cambiar.

**Paso 3. Escribe la prueba que habría evitado el incidente.**

```csharp
public class OrdersApiTests(OrdersApiFactory factory) : IClassFixture<OrdersApiFactory>
{
    [Fact]
    public async Task Un_cliente_no_ve_pedidos_ajenos()
    {
        var client = factory.CreateClientFor("ana");
        var response = await client.GetAsync("/orders/1042"); // es de luis
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
```

`OrdersApiFactory` hereda de `WebApplicationFactory<Program>`, prepara una base de datos con pedidos de dos personas y sustituye la autenticación por un esquema de prueba que lee el usuario de una cabecera. Ese esquema vive solo en el proyecto de pruebas.

**Paso 4. Completa la matriz.** Para cada endpoint: sin sesión, sin permiso, recurso ajeno y caso correcto. Son cuatro pruebas cortas que se pueden escribir como un `[Theory]`.

:::callout[Práctica en tu máquina]{type="tip"}
Usa `dotnet user-jwts create --scope orders:write` para emitir tokens de desarrollo sin montar un servidor de identidad; en ese entorno, registra `AddJwtBearer()` sin `Authority`. Llama a tu API sin token, con uno caducado y con uno de otro usuario, y anota los tres códigos.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Comprobar solo que hay sesión | Cambiar el id enseña datos ajenos | Filtrar por propietario |
| Leer el usuario de la URL o del cuerpo | Cualquiera puede suplantarlo | Leerlo del token |
| Buscar permisos con `Contains` en un texto | `orders:reader` pasa por `orders:read` | Comparar elementos completos |
| Endpoints abiertos por olvido | Una ruta nueva responde sin token | `SetFallbackPolicy` |
| Guardar claves en `appsettings.json` | Secretos en el repositorio | Variables de entorno o un almacén de secretos |

## Criterio profesional

No escribas tu propio sistema de identidad: usa uno probado, como Entra ID, Keycloak, Auth0 o ASP.NET Core Identity. Pide tokens de vida corta, porque un JWT robado sirve hasta que caduca. Pon la comprobación de propiedad lo más cerca posible de los datos y conviértela en un hábito de revisión: ante cada `{id}` en una ruta, pregunta «¿quién más podría pedir esto?».

## Checklist

- [ ] Todo endpoint exige sesión salvo los públicos declarados.
- [ ] Cada operación comprueba su permiso exacto.
- [ ] Cada recurso con `{id}` se filtra por propietario.
- [ ] El usuario sale del token, nunca de la petición.
- [ ] Hay una prueba de acceso ajeno por cada endpoint.

:::callout[Idea clave]{type="key"}
Tener sesión no da derecho a todo: comprueba quién es, qué puede hacer y de quién es el recurso, y deja una prueba automática para cada negativa.
:::
