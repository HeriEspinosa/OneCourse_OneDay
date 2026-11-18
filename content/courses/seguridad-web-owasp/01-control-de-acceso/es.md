---
title: OWASP Top 10 y control de acceso
slug: owasp-y-control-de-acceso
objective: Responder a un incidente de control de acceso roto (IDOR) verificando la autorización en el servidor para cada recurso.
minutes: 45
---

## El mapa de riesgos: OWASP Top 10:2025

**OWASP** (Open Worldwide Application Security Project) es una fundación sin ánimo de lucro que publica guías abiertas de seguridad. Su documento más conocido, el **Top 10**, resume los riesgos más críticos de las aplicaciones web a partir de datos reales de cientos de miles de aplicaciones. La edición vigente, **OWASP Top 10:2025**, se presentó en noviembre de 2025:

1. **A01 Broken Access Control** — Control de acceso roto (ahora incluye SSRF).
2. **A02 Security Misconfiguration** — Configuración insegura.
3. **A03 Software Supply Chain Failures** — Fallos en la cadena de suministro de software (nueva).
4. **A04 Cryptographic Failures** — Fallos criptográficos.
5. **A05 Injection** — Inyección.
6. **A06 Insecure Design** — Diseño inseguro.
7. **A07 Authentication Failures** — Fallos de autenticación.
8. **A08 Software or Data Integrity Failures** — Fallos de integridad.
9. **A09 Security Logging and Alerting Failures** — Fallos de registro y alertas.
10. **A10 Mishandling of Exceptional Conditions** — Mal manejo de condiciones excepcionales (nueva).

## A01: el riesgo número uno

**Autenticar** es comprobar quién eres. **Autorizar** es comprobar qué puedes hacer. El control de acceso roto ocurre cuando el servidor autentica, pero no autoriza **cada** acción sobre **cada** recurso.

El caso más común se llama **IDOR** (*Insecure Direct Object Reference*). La factura de Ana está en `/api/invoices/1041`. Ana cambia el número a `1042` y ve la factura de otra empresa. El servidor comprobó que Ana tenía sesión, pero no que la factura **fuera suya**.

```js
// ✗ Solo autentica
const invoice = await db.invoice.findUnique({ where: { id } });

// ✓ Autoriza: el recurso debe pertenecer al usuario de la sesión
const invoice = await db.invoice.findFirst({ where: { id, customerId: session.customerId } });
if (!invoice) return notFound();
```

## Principios que lo evitan

- **Denegar por defecto:** todo está prohibido salvo lo que se permite explícitamente.
- **Autorizar en el servidor, siempre.** Ocultar un botón en la interfaz no protege nada: cualquiera puede llamar a la API directamente.
- **Filtrar por propietario** en la consulta, no después de traer los datos.
- Responder `404` en lugar de `403` cuando revelar que el recurso existe sería una fuga de información.
- Los ids aleatorios (UUID) dificultan adivinar, pero **no sustituyen** la autorización.
- **Registrar** los accesos denegados y alertar ante patrones de enumeración (A09).

:::callout[Responder a un incidente]{type="key"}
Corregir el código es solo el primer paso. También hay que medir el alcance revisando los registros, proteger a los afectados y, si hay datos personales expuestos, evaluar la obligación legal de notificar (en la Unión Europea, el RGPD fija 72 horas para avisar a la autoridad).
:::

En la práctica gestionarás un incidente real de IDOR, desde el primer aviso hasta el cierre.
