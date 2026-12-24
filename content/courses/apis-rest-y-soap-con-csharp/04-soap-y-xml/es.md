---
title: 'SOAP por dentro: sobres, espacios de nombres y errores'
slug: soap-y-xml
objective: Interpretar mensajes SOAP 1.1 y 1.2 en C# leyendo el sobre, los espacios de nombres y los Fault sin exponerse a ataques XML.
minutes: 50
---

## Situación real

Tu tienda consulta las existencias en el ERP de un proveedor, que solo habla SOAP. El código que heredas busca `<soap:Body>` con una expresión regular. El lunes el proveedor actualiza su servidor, los mensajes llegan con `<s:Body>` y las ventas se detienen, aunque para cualquier lector de XML el mensaje es idéntico. Bancos, administraciones, aseguradoras y logística siguen publicando servicios SOAP, así que saber leerlos es parte del trabajo.

## El concepto

**SOAP es un protocolo de mensajes en XML.** REST aprovecha los métodos y códigos de HTTP; SOAP usa HTTP casi siempre como simple transporte. Todas las operaciones van por `POST` a una misma dirección, y el mensaje dice qué se pide.

**El sobre.** Todo mensaje tiene la misma estructura:

- `Envelope`: la raíz.
- `Header`: opcional, con datos de infraestructura, como la seguridad.
- `Body`: la petición, la respuesta o un `Fault` si algo falló.

**Los espacios de nombres identifican, los prefijos no.** `xmlns:s="…"` asocia el prefijo `s` a una URI. El nombre real de un elemento es la URI más el nombre local. Por eso `<soap:Body>` y `<s:Body>` son iguales si los dos prefijos apuntan a la misma URI, y `<Sku>` de `v1` y `<Sku>` de `v2` son distintos.

**Hay dos versiones con formatos diferentes:**

| | SOAP 1.1 | SOAP 1.2 |
|---|---|---|
| Espacio de nombres | `http://schemas.xmlsoap.org/soap/envelope/` | `http://www.w3.org/2003/05/soap-envelope` |
| Tipo de contenido | `text/xml` | `application/soap+xml` |
| Operación | Cabecera `SOAPAction` | Parámetro `action` del tipo de contenido |
| Código del error | `faultcode`, sin espacio de nombres | `Code` y, dentro, `Value` |
| Culpa del cliente | `Client` | `Sender` |
| Culpa del servidor | `Server` | `Receiver` |

**El WSDL es el contrato.** Es un XML que describe operaciones, mensajes, tipos y direcciones. Suele estar en la dirección del servicio con `?wsdl`. De él se generan clientes completos, como verás en el concepto siguiente.

**XML externo es entrada no fiable.** Un documento puede declarar un DTD con entidades que lean archivos del servidor (XXE) o que se expandan hasta agotar la memoria. `XmlReader` prohíbe el DTD por defecto, pero **`XDocument.Parse` lo acepta** y expande sus entidades. Con XML ajeno, crea siempre tú el lector.

## Ejemplo trabajado

**Paso 1. Lee el mensaje real.** Esta es la respuesta de un servicio de existencias:

```xml
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
  <s:Body>
    <GetStockResponse xmlns="http://tempuri.org/">
      <GetStockResult>12</GetStockResult>
    </GetStockResponse>
  </s:Body>
</s:Envelope>
```

`GetStockResponse` no lleva prefijo, pero **sí** tiene espacio de nombres: el que declara `xmlns="…"`, que heredan sus hijos.

**Paso 2. Carga el XML con el DTD prohibido.**

```csharp
var settings = new XmlReaderSettings
{
    DtdProcessing = DtdProcessing.Prohibit,
    XmlResolver = null,
};
using var reader = XmlReader.Create(new StringReader(xml), settings);
var envelope = XDocument.Load(reader).Root!;
```

Un documento mal formado o con DTD lanza `XmlException`.

**Paso 3. Navega con `XNamespace`.**

```csharp
XNamespace soap = "http://schemas.xmlsoap.org/soap/envelope/";
XNamespace ns = "http://tempuri.org/";

var result = envelope
    .Element(soap + "Body")
    ?.Element(ns + "GetStockResponse")
    ?.Element(ns + "GetStockResult");
int? stock = (int?)result; // 12, o null si falta el elemento
```

`Element` busca solo entre los hijos directos. `Descendants` encontraría el elemento en cualquier parte, incluida la cabecera.

**Paso 4. Mira si hay un `Fault` antes de leer datos.** El mismo servicio, ante un SKU desconocido, responde con estado HTTP `500` y este cuerpo:

```xml
<s:Fault>
  <faultcode>s:Client</faultcode>
  <faultstring xml:lang="en-US">Unknown SKU</faultstring>
</s:Fault>
```

Un `500` en SOAP 1.1 no significa necesariamente que el servidor esté roto: hay que leer el cuerpo. Aquí el código `Client` dice que el error está en la petición, así que reintentar no sirve de nada.

:::callout[Práctica en tu máquina]{type="tip"}
Abre en el navegador el WSDL de un servicio público y localiza sus operaciones (`portType`), sus tipos (`types`) y su dirección (`service`). Después envía una petición con `curl`, con `Content-Type: text/xml` y la cabecera `SOAPAction`, y compara el sobre que recibes.
:::

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Buscar por prefijo o con expresiones regulares | Falla cuando cambia el prefijo | `XNamespace` y nombre local |
| Olvidar el espacio de nombres por defecto | `Element("Sku")` devuelve null | `ns + "Sku"` |
| Crear XML concatenando textos | Un `&` en el nombre rompe el mensaje | `XElement`, que escapa solo |
| Leer datos sin mirar si hay `Fault` | Null en un paso posterior | Comprobar primero el `Fault` |
| `XDocument.Parse` con XML externo | Lectura de archivos o memoria agotada | `XmlReader` con `DtdProcessing.Prohibit` |

## Criterio profesional

Lee SOAP a mano solo cuando sea una operación pequeña o cuando el WSDL no sirva para generar un cliente; en lo demás, usa las herramientas. Guarda en tus pruebas mensajes reales, con sus errores incluidos: son la mejor documentación del proveedor. Y registra el sobre completo cuando algo falle, pero oculta antes las credenciales de la cabecera y los datos personales.

## Checklist

- [ ] Comparo espacios de nombres, nunca prefijos.
- [ ] Sé qué versión de SOAP usa el servicio.
- [ ] Compruebo el `Fault` antes de leer la respuesta.
- [ ] El DTD está prohibido en todo XML externo.
- [ ] Construyo XML con `XElement`, no con textos.

:::callout[Idea clave]{type="key"}
En XML el nombre de un elemento es su espacio de nombres más su nombre local. Compara eso, busca primero el `Fault` y nunca proceses un DTD ajeno.
:::
