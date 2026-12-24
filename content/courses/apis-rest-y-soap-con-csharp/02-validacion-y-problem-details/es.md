---
title: Validación y errores con Problem Details
slug: validacion-y-problem-details
objective: Validar la entrada de una API en ASP.NET Core y devolver todos los errores en un formato estándar con Problem Details (RFC 9457).
minutes: 50
---

## Situación real

El equipo de soporte recibe capturas de pantalla con «Error 500: Object reference not set to an instance of an object». Vienen del formulario de pedidos: si falta la cantidad, la API falla en mitad del proceso y enseña la traza. Cuando sí valida, devuelve solo el primer error, y cada endpoint lo hace con un formato distinto: unos con `message`, otros con `error`, otros con texto suelto. La aplicación web tiene tres funciones para interpretar errores y ninguna acierta siempre.

## El concepto

**Valida en el borde.** Los datos externos no son de fiar: se comprueban al entrar, antes de tocar la base de datos o llamar a otro servicio. Hay tres niveles, y cada uno responde con un código distinto:

- **Forma:** el JSON está bien escrito y los tipos encajan. Si no, `400`.
- **Reglas del dato:** obligatorio, longitud, rango, formato. Si no se cumplen, `400`, que es lo que usa ASP.NET Core por defecto. Algunas API eligen `422`; lo importante es usar siempre el mismo.
- **Reglas del negocio:** hay existencias, el pedido sigue abierto. Si no, `409` cuando la petición choca con el estado actual.

**Devuelve todos los errores juntos.** Una persona que rellena un formulario quiere corregirlo de una vez.

**Problem Details es el formato estándar.** El RFC 9457 define un JSON con el tipo de contenido `application/problem+json` y campos fijos: `type`, `title`, `status`, `detail` e `instance`. Se puede ampliar, y ASP.NET Core añade `errors`, con una lista de mensajes por campo.

**Separa el código del texto.** El cliente debe decidir con algo estable (`status`, `type` o un código como `out_of_range`), nunca con una frase que mañana se traduce o se corrige.

**No reveles el interior.** Una excepción inesperada se registra completa en el servidor y sale como un `500` sin detalles. La respuesta incluye un `traceId` para que soporte localice el registro exacto.

## Ejemplo trabajado

**Paso 1. Declara las reglas en el DTO.** Desde .NET 10, `AddValidation()` valida los parámetros de las Minimal APIs a partir de los atributos:

```csharp
builder.Services.AddProblemDetails();
builder.Services.AddValidation();

public record CreateProduct(
    [property: Required, StringLength(80)] string Name,
    [property: Range(1, 1_000_000)] long PriceCents);
```

**Paso 2. Activa las respuestas uniformes.**

```csharp
app.UseExceptionHandler();
app.UseStatusCodePages();
```

La primera línea convierte las excepciones en Problem Details. La segunda da cuerpo a los `404`, `405` o `415` que genera el enrutador, que de otro modo salen vacíos.

**Paso 3. Mira lo que recibe el cliente** al enviar un nombre vacío y un precio de -1:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Name": ["The Name field is required."],
    "PriceCents": ["The field PriceCents must be between 1 and 1000000."]
  },
  "traceId": "00-2d501a90d51e2c38…"
}
```

Los dos errores llegan en la misma respuesta y cada uno indica su campo.

**Paso 4. Traduce los errores del negocio en un solo sitio.**

```csharp
sealed class OutOfStockHandler(IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext context, Exception exception, CancellationToken ct)
    {
        if (exception is not OutOfStockException outOfStock) return false;
        context.Response.StatusCode = StatusCodes.Status409Conflict;
        return await problems.TryWriteAsync(new()
        {
            HttpContext = context,
            ProblemDetails = { Title = "Sin stock", Detail = outOfStock.Message, Status = 409 },
        });
    }
}
```

Se registra con `AddExceptionHandler<OutOfStockHandler>()`. Si devuelve `false`, el siguiente manejador lo intenta; si nadie lo reconoce, el cliente recibe un `500` genérico.

**Paso 5. Las reglas que combinan campos van en código.** «El cupón exige dos unidades» no cabe en un atributo de un solo campo. Escríbela en un método que acumule errores en un diccionario y devuélvelo con `TypedResults.ValidationProblem(errors)`.

:::callout[Práctica en tu máquina]{type="tip"}
En tu proyecto, envía con `curl` un JSON cortado, uno con campos vacíos y uno con un tipo de contenido `text/plain`. Los tres deben responder `application/problem+json`, con los códigos `400`, `400` y `415`.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Parar en el primer error | El usuario reenvía varias veces | Acumular y devolver todos |
| Un formato de error por endpoint | Varias funciones para interpretarlos | Problem Details en toda la API |
| Mostrar la excepción al cliente | Trazas o SQL en la respuesta | `500` genérico con `traceId` |
| Validar solo en el navegador | Datos imposibles en la base | Validar siempre en el servidor |
| Decidir según el texto del mensaje | Se rompe al traducirlo | Códigos estables |

## Criterio profesional

Usa atributos para reglas simples de un campo y código normal para las que combinan varios; si se acumulan muchas, una biblioteca como FluentValidation las ordena. No lances excepciones para un formulario incompleto: es un caso esperado. Resérvalas para lo que el flujo normal no contempla. Y documenta tus códigos de error igual que documentas tus rutas, porque también forman parte del contrato.

## Checklist

- [ ] Todo dato externo se valida antes de usarlo.
- [ ] La respuesta incluye todos los errores, agrupados por campo.
- [ ] Todos los errores salen como `application/problem+json`.
- [ ] Ningún `500` muestra trazas, consultas ni rutas internas.
- [ ] El cliente decide con códigos, no con frases.

:::callout[Idea clave]{type="key"}
Valida en el borde, acumula todos los errores y devuélvelos siempre con el mismo formato: Problem Details para el cliente, el detalle técnico para tu registro.
:::
