---
title: Integrating a SOAP service into a .NET application
slug: integrating-soap
objective: Build a SOAP integration in .NET by generating the client from the WSDL and isolating it behind your own interface with controlled timeouts and errors.
minutes: 50
---

## A real situation

The vendor's stock service already works in your store, but its client has spread across the whole project: there is a `StockServiceClient` in the product page, in the cart and in three reports. One Friday the ERP takes 60 seconds to respond and drags the entire site down, because nobody set a time limit. On Monday a new version of the WSDL arrives and 14 files have to change. It is up to you to bring order without being able to change someone else's service.

## The concept

**Generate the client, do not write it.** The `dotnet-svcutil` tool reads the WSDL and creates the types, the service interface and a client class. The generated code relies on the `System.ServiceModel` packages, which are the client side of WCF in modern .NET.

**The binding decides how they talk.** `BasicHttpBinding` uses SOAP 1.1 and is the most common one. `WSHttpBinding` uses SOAP 1.2 and WS-* features. That is where you set the time limits, the maximum response size and the security, which is normally HTTPS.

**Three different errors, three different decisions:**

- `FaultException`: the service received the message and answered with a `Fault`. It is almost always a business error, and repeating the call does not fix it.
- `TimeoutException`: there was no response in time. **You do not know whether the operation ran.**
- `CommunicationException`: the network or the connection failed. It is usually transient.

`FaultException` **inherits** from `CommunicationException`, so its `catch` has to come first.

**Isolate what is foreign behind your own interface.** This is the anti-corruption layer: the rest of the application knows `IStockGateway` and your types. The ERP's names, quirks and changes stay in a single class.

**The channel has a life cycle.** `Dispose` calls `Close`, and `Close` can throw an exception if the channel ended up faulted, which hides the original cause. The safe pattern is to close if everything went well and call `Abort()` if something failed.

**And if you are asked to publish SOAP**, modern .NET does not include the WCF server. The CoreWCF project, which is supported by Microsoft, lets you expose SOAP services in ASP.NET Core next to your REST endpoints.

## Worked example

**Step 1. Generate the client from the WSDL.**

```bash
dotnet tool install --global dotnet-svcutil
dotnet-svcutil "https://erp.example.com/stock?wsdl" --namespace "*,Erp.Stock"
```

You get `StockServiceClient` and its `IStockService` interface. Do not edit that file: it is generated again when the contract changes.

**Step 2. Define what your application needs.**

```csharp
public interface IStockGateway
{
    Task<StockResult> GetStockAsync(string sku, CancellationToken ct);
}

public abstract record StockResult
{
    public sealed record Available(int Units) : StockResult;
    public sealed record UnknownSku : StockResult;
    public sealed record Unavailable(string Reason) : StockResult;
}
```

**Step 3. Translate in a single adapter.**

```csharp
public async Task<StockResult> GetStockAsync(string sku, CancellationToken ct)
{
    var client = new StockServiceClient(_binding, _address);
    try
    {
        var units = await client.GetStockAsync(sku).WaitAsync(ct);
        await client.CloseAsync();
        return new StockResult.Available(units);
    }
    catch (FaultException ex) when (ex.Code.Name == "Client")
    {
        client.Abort();
        return new StockResult.UnknownSku();
    }
    catch (Exception ex) when (ex is TimeoutException or CommunicationException)
    {
        client.Abort();
        return new StockResult.Unavailable(ex.GetType().Name);
    }
}
```

The binding is configured once, with `SendTimeout = TimeSpan.FromSeconds(3)` and a `MaxReceivedMessageSize` that suits the real responses. Here that time limit is the difference between a degraded feature and a site that is down.

**Step 4. Offer a REST facade.** Your `GET /stock/{sku}` endpoint uses `IStockGateway` and returns `200`, `404` if the SKU does not exist or `503` if the ERP does not respond. The frontend never sees XML.

**Step 5. Reduce the dependency.** Cache the stock for 30 seconds. If the ERP goes down, you can show the last known figure along with its time.

:::callout[Try it on your machine]{type="tip"}
Create a service with the `CoreWCF.Http` package, publish its WSDL and generate the client with `dotnet-svcutil` in another project. Then run `dotnet list package --vulnerable --include-transitive`: old integrations often drag in dependencies that must be updated.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Using the generated client all over the application | A WSDL change touches many files | Your own interface and one adapter |
| Leaving the default time limits | A one-minute wait per call | A `SendTimeout` of a few seconds |
| Catching `CommunicationException` first | Faults are treated as network failures | `FaultException` before it |
| Retrying after a timeout without thinking | Duplicate orders in the ERP | Retry only reads, or use an idempotency key |
| `using` on the channel | The real cause stays hidden | `CloseAsync` if all goes well, `Abort` if it fails |

## Professional judgment

SOAP is not a mistake to be erased: if a service works, has a clear WSDL and does not change, integrate it well and move on. Propose REST or gRPC for what is new. Ask the vendor for a test environment, an example of each `Fault` and their usual response time **before** estimating. And measure the integration separately: when something is slow, you need to know within a minute whether it is your code or theirs.

## Checklist

- [ ] The client is generated from the WSDL and nobody edits it.
- [ ] Only one adapter knows the vendor's types.
- [ ] There is a time limit, and it is short.
- [ ] I distinguish a `Fault`, a timeout and a network failure.
- [ ] The application is still useful if the service does not respond.

:::callout[Key idea]{type="key"}
Generate the client, enclose it in an adapter with a time limit and translate its errors into yours. The rest of your application should not know that SOAP exists.
:::
