---
title: Validation and errors with Problem Details
slug: validation-and-problem-details
objective: Validate the input of an ASP.NET Core API and return every error in a standard format with Problem Details (RFC 9457).
minutes: 50
---

## A real situation

The support team receives screenshots saying "Error 500: Object reference not set to an instance of an object". They come from the order form: if the quantity is missing, the API fails halfway through and shows the stack trace. When it does validate, it returns only the first error, and each endpoint uses a different format: some with `message`, some with `error`, some with loose text. The web app has three functions to interpret errors, and none of them always gets it right.

## The concept

**Validate at the edge.** External data cannot be trusted: check it as it comes in, before touching the database or calling another service. There are three levels, and each one responds with a different code:

- **Shape:** the JSON is well written and the types fit. Otherwise, `400`.
- **Data rules:** required, length, range, format. If they are not met, `400`, which is what ASP.NET Core uses by default. Some APIs choose `422`; what matters is always using the same one.
- **Business rules:** there is stock, the order is still open. Otherwise, `409` when the request clashes with the current state.

**Return all the errors together.** Someone filling in a form wants to fix it in one go.

**Problem Details is the standard format.** RFC 9457 defines a JSON document with the content type `application/problem+json` and fixed fields: `type`, `title`, `status`, `detail` and `instance`. It can be extended, and ASP.NET Core adds `errors`, with a list of messages per field.

**Separate the code from the text.** The client must decide using something stable (`status`, `type` or a code such as `out_of_range`), never a sentence that gets translated or corrected tomorrow.

**Do not reveal the inside.** An unexpected exception is logged in full on the server and goes out as a `500` without details. The response includes a `traceId` so that support can find the exact log entry.

## Worked example

**Step 1. Declare the rules in the DTO.** Since .NET 10, `AddValidation()` validates Minimal API parameters from their attributes:

```csharp
builder.Services.AddProblemDetails();
builder.Services.AddValidation();

public record CreateProduct(
    [property: Required, StringLength(80)] string Name,
    [property: Range(1, 1_000_000)] long PriceCents);
```

**Step 2. Turn on uniform responses.**

```csharp
app.UseExceptionHandler();
app.UseStatusCodePages();
```

The first line turns exceptions into Problem Details. The second gives a body to the `404`, `405` or `415` responses the router generates, which would otherwise go out empty.

**Step 3. Look at what the client receives** after sending an empty name and a price of -1:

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

Both errors arrive in the same response and each one names its field.

**Step 4. Translate business errors in a single place.**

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
            ProblemDetails = { Title = "Out of stock", Detail = outOfStock.Message, Status = 409 },
        });
    }
}
```

Register it with `AddExceptionHandler<OutOfStockHandler>()`. If it returns `false`, the next handler tries; if nobody recognizes the exception, the client receives a generic `500`.

**Step 5. Rules that combine fields go in code.** "The coupon requires two units" does not fit in a single-field attribute. Write it in a method that accumulates errors in a dictionary and return it with `TypedResults.ValidationProblem(errors)`.

:::callout[Try it on your machine]{type="tip"}
In your project, use `curl` to send a truncated JSON document, one with empty fields and one with the `text/plain` content type. All three must respond `application/problem+json`, with codes `400`, `400` and `415`.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Stopping at the first error | The user resubmits several times | Accumulate and return them all |
| One error format per endpoint | Several functions to interpret them | Problem Details across the whole API |
| Showing the exception to the client | Stack traces or SQL in the response | Generic `500` with a `traceId` |
| Validating only in the browser | Impossible data in the database | Always validate on the server |
| Deciding based on the message text | Breaks when it is translated | Stable codes |

## Professional judgment

Use attributes for simple single-field rules and plain code for those that combine several; if many pile up, a library such as FluentValidation keeps them tidy. Do not throw exceptions for an incomplete form: it is an expected case. Keep them for what the normal flow does not contemplate. And document your error codes just as you document your routes, because they are part of the contract too.

## Checklist

- [ ] All external data is validated before it is used.
- [ ] The response includes every error, grouped by field.
- [ ] Every error goes out as `application/problem+json`.
- [ ] No `500` shows stack traces, queries or internal paths.
- [ ] The client decides with codes, not with sentences.

:::callout[Key idea]{type="key"}
Validate at the edge, accumulate every error and always return them in the same format: Problem Details for the client, the technical detail for your log.
:::
