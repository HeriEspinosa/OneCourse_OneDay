---
title: Integrar un servicio SOAP en una aplicación .NET
slug: integrar-soap
objective: Integrar un servicio SOAP en .NET generando el cliente desde el WSDL y aislándolo tras una interfaz propia con tiempos y errores controlados.
minutes: 50
---

## Situación real

El servicio de existencias del proveedor ya funciona en tu tienda, pero su cliente se ha extendido por todo el proyecto: hay `StockServiceClient` en la página de producto, en el carrito y en tres informes. Un viernes el ERP tarda 60 segundos en responder y arrastra a toda la web, porque nadie fijó un tiempo límite. El lunes llega una versión nueva del WSDL y hay que tocar 14 archivos. Te toca poner orden sin poder cambiar el servicio ajeno.

## El concepto

**Genera el cliente, no lo escribas.** La herramienta `dotnet-svcutil` lee el WSDL y crea los tipos, la interfaz del servicio y una clase cliente. El código generado se apoya en los paquetes `System.ServiceModel`, que son la parte cliente de WCF en .NET moderno.

**El enlace (*binding*) decide cómo se habla.** `BasicHttpBinding` usa SOAP 1.1 y es lo más frecuente. `WSHttpBinding` usa SOAP 1.2 y funciones WS-*. Ahí se fijan los tiempos límite, el tamaño máximo de la respuesta y la seguridad, que normalmente es HTTPS.

**Tres errores distintos, tres decisiones distintas:**

- `FaultException`: el servicio recibió el mensaje y contestó con un `Fault`. Casi siempre es un error de negocio, y repetir la llamada no lo arregla.
- `TimeoutException`: no hubo respuesta a tiempo. **No sabes si la operación se ejecutó.**
- `CommunicationException`: falló la red o la conexión. Suele ser transitorio.

`FaultException` **hereda** de `CommunicationException`, así que su `catch` tiene que ir primero.

**Aísla lo ajeno detrás de tu propia interfaz.** Es la capa anticorrupción: el resto de la aplicación conoce `IStockGateway` y tus tipos. Los nombres, las rarezas y los cambios del ERP se quedan en una sola clase.

**El canal tiene ciclo de vida.** `Dispose` llama a `Close`, y `Close` puede lanzar una excepción si el canal quedó en error, lo que oculta la causa original. El patrón seguro es cerrar si todo fue bien y llamar a `Abort()` si algo falló.

**Y si te piden publicar SOAP**, .NET moderno no incluye el servidor de WCF. El proyecto CoreWCF, que cuenta con soporte de Microsoft, permite exponer servicios SOAP en ASP.NET Core junto a tus endpoints REST.

## Ejemplo trabajado

**Paso 1. Genera el cliente a partir del WSDL.**

```bash
dotnet tool install --global dotnet-svcutil
dotnet-svcutil "https://erp.example.com/stock?wsdl" --namespace "*,Erp.Stock"
```

Obtienes `StockServiceClient` y su interfaz `IStockService`. No edites ese archivo: se vuelve a generar cuando cambia el contrato.

**Paso 2. Define lo que tu aplicación necesita.**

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

**Paso 3. Traduce en un único adaptador.**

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

El enlace se configura una vez, con `SendTimeout = TimeSpan.FromSeconds(3)` y un `MaxReceivedMessageSize` acorde a las respuestas reales. Aquí ese tiempo límite es la diferencia entre una función degradada y una web caída.

**Paso 4. Ofrece una fachada REST.** Tu endpoint `GET /stock/{sku}` usa `IStockGateway` y devuelve `200`, `404` si el SKU no existe o `503` si el ERP no responde. El frontend nunca ve XML.

**Paso 5. Reduce la dependencia.** Guarda en caché las existencias durante 30 segundos. Si el ERP cae, puedes mostrar el último dato conocido indicando su hora.

:::callout[Práctica en tu máquina]{type="tip"}
Crea un servicio con el paquete `CoreWCF.Http`, publica su WSDL y genera el cliente con `dotnet-svcutil` en otro proyecto. Después ejecuta `dotnet list package --vulnerable --include-transitive`: las integraciones antiguas suelen arrastrar dependencias que hay que actualizar.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar el cliente generado por toda la aplicación | Un cambio del WSDL toca muchos archivos | Una interfaz propia y un adaptador |
| Dejar los tiempos por defecto | Un minuto de espera por llamada | `SendTimeout` de pocos segundos |
| Capturar `CommunicationException` primero | Los `Fault` se tratan como fallos de red | `FaultException` antes |
| Reintentar tras un tiempo agotado sin pensar | Pedidos duplicados en el ERP | Reintentar solo lecturas o con clave de idempotencia |
| `using` sobre el canal | La causa real queda oculta | `CloseAsync` si va bien, `Abort` si falla |

## Criterio profesional

SOAP no es un error que haya que borrar: si un servicio funciona, tiene un WSDL claro y no cambia, intégralo bien y sigue adelante. Propón REST o gRPC para lo nuevo. Pide al proveedor un entorno de pruebas, un ejemplo de cada `Fault` y su tiempo de respuesta habitual **antes** de estimar. Y mide la integración por separado: cuando algo vaya lento, necesitas saber en un minuto si es tu código o el suyo.

## Checklist

- [ ] El cliente se genera desde el WSDL y nadie lo edita.
- [ ] Solo un adaptador conoce los tipos del proveedor.
- [ ] Hay tiempo límite, y es corto.
- [ ] Distingo un `Fault`, un tiempo agotado y un fallo de red.
- [ ] La aplicación sigue siendo útil si el servicio no responde.

:::callout[Idea clave]{type="key"}
Genera el cliente, enciérralo en un adaptador con tiempo límite y traduce sus errores a los tuyos. El resto de tu aplicación no debería saber que existe SOAP.
:::
