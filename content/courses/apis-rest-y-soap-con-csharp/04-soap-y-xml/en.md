---
title: 'SOAP from the inside: envelopes, namespaces and faults'
slug: soap-and-xml
objective: Analyze SOAP 1.1 and 1.2 messages in C# by reading the envelope, the namespaces and the faults without exposure to XML attacks.
minutes: 50
---

## A real situation

Your store checks stock in a vendor's ERP that only speaks SOAP. The code you inherit looks for `<soap:Body>` with a regular expression. On Monday the vendor updates its server, messages arrive with `<s:Body>` and sales stop, even though the message is identical to any XML reader. Banks, governments, insurers and logistics companies still publish SOAP services, so knowing how to read them is part of the job.

## The concept

**SOAP is a messaging protocol in XML.** REST takes advantage of HTTP methods and codes; SOAP almost always uses HTTP as plain transport. Every operation goes through `POST` to the same address, and the message says what is being requested.

**The envelope.** Every message has the same structure:

- `Envelope`: the root.
- `Header`: optional, with infrastructure data such as security.
- `Body`: the request, the response or a `Fault` if something failed.

**Namespaces identify, prefixes do not.** `xmlns:s="…"` ties the prefix `s` to a URI. The real name of an element is the URI plus the local name. That is why `<soap:Body>` and `<s:Body>` are equal if both prefixes point to the same URI, and why `<Sku>` from `v1` and `<Sku>` from `v2` are different.

**There are two versions with different formats:**

| | SOAP 1.1 | SOAP 1.2 |
|---|---|---|
| Namespace | `http://schemas.xmlsoap.org/soap/envelope/` | `http://www.w3.org/2003/05/soap-envelope` |
| Content type | `text/xml` | `application/soap+xml` |
| Operation | `SOAPAction` header | `action` parameter of the content type |
| Error code | `faultcode`, without a namespace | `Code` and, inside it, `Value` |
| Client's fault | `Client` | `Sender` |
| Server's fault | `Server` | `Receiver` |

**The WSDL is the contract.** It is an XML document that describes operations, messages, types and addresses. It is usually found at the service address with `?wsdl`. Complete clients are generated from it, as you will see in the next concept.

**External XML is untrusted input.** A document can declare a DTD with entities that read files from the server (XXE) or that expand until memory runs out. `XmlReader` prohibits DTDs by default, but **`XDocument.Parse` accepts them** and expands their entities. With XML from outside, always create the reader yourself.

## Worked example

**Step 1. Read the real message.** This is the response of a stock service:

```xml
<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/">
  <s:Body>
    <GetStockResponse xmlns="http://tempuri.org/">
      <GetStockResult>12</GetStockResult>
    </GetStockResponse>
  </s:Body>
</s:Envelope>
```

`GetStockResponse` has no prefix, but it **does** have a namespace: the one declared by `xmlns="…"`, which its children inherit.

**Step 2. Load the XML with DTDs prohibited.**

```csharp
var settings = new XmlReaderSettings
{
    DtdProcessing = DtdProcessing.Prohibit,
    XmlResolver = null,
};
using var reader = XmlReader.Create(new StringReader(xml), settings);
var envelope = XDocument.Load(reader).Root!;
```

A malformed document, or one with a DTD, throws `XmlException`.

**Step 3. Navigate with `XNamespace`.**

```csharp
XNamespace soap = "http://schemas.xmlsoap.org/soap/envelope/";
XNamespace ns = "http://tempuri.org/";

var result = envelope
    .Element(soap + "Body")
    ?.Element(ns + "GetStockResponse")
    ?.Element(ns + "GetStockResult");
int? stock = (int?)result; // 12, or null if the element is missing
```

`Element` only searches direct children. `Descendants` would find the element anywhere, including the header.

**Step 4. Check for a `Fault` before reading data.** The same service, given an unknown SKU, responds with HTTP status `500` and this body:

```xml
<s:Fault>
  <faultcode>s:Client</faultcode>
  <faultstring xml:lang="en-US">Unknown SKU</faultstring>
</s:Fault>
```

A `500` in SOAP 1.1 does not necessarily mean that the server is broken: you have to read the body. Here the `Client` code says that the error is in the request, so retrying is useless.

:::callout[Try it on your machine]{type="tip"}
Open the WSDL of a public service in the browser and find its operations (`portType`), its types (`types`) and its address (`service`). Then send a request with `curl`, with `Content-Type: text/xml` and the `SOAPAction` header, and compare the envelope you receive.
:::

## Common mistakes and anti-patterns

| Mistake | How to spot it | How to fix it |
|---|---|---|
| Searching by prefix or with regular expressions | Fails when the prefix changes | `XNamespace` and local name |
| Forgetting the default namespace | `Element("Sku")` returns null | `ns + "Sku"` |
| Building XML by joining strings | An `&` in the name breaks the message | `XElement`, which escapes for you |
| Reading data without checking for a `Fault` | Null in a later step | Check for the `Fault` first |
| `XDocument.Parse` on external XML | Files read or memory exhausted | `XmlReader` with `DtdProcessing.Prohibit` |

## Professional judgment

Read SOAP by hand only when it is a small operation or when the WSDL is no good for generating a client; for everything else, use the tools. Keep real messages in your tests, faults included: they are the vendor's best documentation. And log the complete envelope when something fails, but first hide the credentials in the header and any personal data.

## Checklist

- [ ] I compare namespaces, never prefixes.
- [ ] I know which SOAP version the service uses.
- [ ] I check for the `Fault` before reading the response.
- [ ] DTDs are prohibited in all external XML.
- [ ] I build XML with `XElement`, not with strings.

:::callout[Key idea]{type="key"}
In XML, an element's name is its namespace plus its local name. Compare that, look for the `Fault` first and never process someone else's DTD.
:::
