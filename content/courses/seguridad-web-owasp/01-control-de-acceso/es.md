---
title: OWASP Top 10 y control de acceso
slug: owasp-y-control-de-acceso
objective: Responder a un incidente de control de acceso roto (IDOR) verificando la autorización en el servidor para cada recurso.
minutes: 50
---

## Situación real

Una plataforma de facturación para empresas recibe un correo de una clienta: al cambiar el número de su factura en la dirección del navegador, vio la factura de otra empresa. El equipo descubre que la API comprueba que hay una sesión iniciada, pero no a quién pertenece cada factura. Es el fallo más frecuente de la web, y te toca corregirlo, medir a quién afectó y evitar que se repita en el resto de la aplicación.

## El concepto

**El mapa de riesgos: OWASP Top 10:2025.** OWASP (*Open Worldwide Application Security Project*) es una fundación sin ánimo de lucro que publica guías abiertas de seguridad. Su documento más conocido, el **Top 10**, resume los riesgos más críticos de las aplicaciones web a partir de datos reales. La edición vigente se presentó en noviembre de 2025:

| Código | Riesgo |
|---|---|
| A01 | Broken Access Control: control de acceso roto, ahora incluye SSRF |
| A02 | Security Misconfiguration: configuración insegura |
| A03 | Software Supply Chain Failures: cadena de suministro (nueva) |
| A04 | Cryptographic Failures: fallos criptográficos |
| A05 | Injection: inyección |
| A06 | Insecure Design: diseño inseguro |
| A07 | Authentication Failures: fallos de autenticación |
| A08 | Software or Data Integrity Failures: integridad |
| A09 | Security Logging and Alerting Failures: registro y alertas |
| A10 | Mishandling of Exceptional Conditions: condiciones excepcionales (nueva) |

**A01: el riesgo número uno.** **Autenticar** es comprobar quién eres; **autorizar** es comprobar qué puedes hacer. El control de acceso roto ocurre cuando el servidor autentica, pero no autoriza **cada** acción sobre **cada** recurso.

El caso más común se llama **IDOR** (*Insecure Direct Object Reference*): la factura de Ana está en `/api/invoices/1041`, Ana cambia el número a `1042` y ve la factura de otra empresa. El servidor comprobó que Ana tenía sesión, pero no que la factura fuera suya:

```js
// ✗ Solo autentica
const invoice = await db.invoice.findUnique({ where: { id } });

// ✓ Autoriza: el recurso debe pertenecer al cliente de la sesión
const invoice = await db.invoice.findFirst({ where: { id, customerId: session.customerId } });
if (!invoice) return notFound();
```

Hay otras variantes del mismo fallo: **escalada vertical**, cuando un usuario normal llega a funciones de administración, y modificar campos que no debería, como su propio rol o el precio de un pedido.

**Principios que lo evitan:**

- **Denegar por defecto:** todo está prohibido salvo lo que se permite de forma explícita.
- **Autorizar en el servidor, siempre.** Ocultar un botón no protege nada, porque cualquiera puede llamar a la API directamente.
- **Filtrar por propietario en la consulta**, no después de traer los datos.
- **Centralizar la autorización** en una capa de acceso a datos o de políticas que todos los endpoints usan, para que no dependa de que cada persona se acuerde.
- Responder `404` en lugar de `403` cuando revelar que el recurso existe sería una fuga de información.
- Los identificadores aleatorios (UUID) dificultan adivinar, pero **no sustituyen** la autorización.
- **Registrar** los accesos denegados y alertar ante patrones de enumeración (A09).

**Responder al incidente.** Corregir el código es solo una parte. También hay que contener la exposición mientras se corrige, medir el alcance en los registros, proteger a los afectados y, si hay datos personales, evaluar la obligación legal de notificar. En la Unión Europea, el RGPD fija 72 horas desde que se conoce la brecha para avisar a la autoridad de control cuando hay riesgo para las personas.

## Ejemplo trabajado

**Paso 1. Confirmar.** Con dos cuentas de prueba, la cuenta A pide la factura de la cuenta B y la recibe. Se abre un incidente prioritario.

**Paso 2. Contener.** El detalle de facturas se desactiva unas horas con un aviso de mantenimiento y se preservan los registros.

**Paso 3. Corregir la causa.** La consulta filtra por `id` y por `customerId`, y responde 404 si no coincide. Una prueba automática con dos cuentas protege el cambio.

**Paso 4. Corregir el patrón.** Una búsqueda en el código encuentra 37 endpoints con el mismo problema. Se crea una capa de acceso a datos que siempre filtra por cliente y se añaden pruebas de dos cuentas a todos.

**Paso 5. Medir y notificar.** Los registros muestran 312 facturas leídas sin permiso. Se notifica a la autoridad de control, se informa a las empresas afectadas y se bloquean las cuentas implicadas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Buscar recursos solo por `id` | Consultas sin filtro de propietario | Filtrar por propietario o permiso |
| Confiar en la interfaz | Botones ocultos como única protección | Autorizar en el servidor |
| UUID como protección | «Nadie puede adivinarlo» | Autorización explícita |
| Autorización repartida por el código | Endpoints que la olvidan | Capa central de políticas |
| Sin pruebas de dos cuentas | Regresiones silenciosas | Tests de acceso cruzado |
| Arreglar y callar | Afectados sin avisar | Medir el alcance y notificar |

## Criterio profesional

- **Cada petición es sospechosa.** El servidor decide en cada una si ese usuario puede tocar ese recurso.
- **Corrige el patrón, no el caso.** Si un endpoint falla, busca los demás que comparten el mismo diseño.
- **La seguridad se prueba.** Las pruebas con dos cuentas son tan importantes como las funcionales.
- **La transparencia protege a la empresa.** Ocultar un incidente siempre sale más caro que gestionarlo bien.

## Checklist

- [ ] Cada consulta filtra por el propietario o el permiso del usuario.
- [ ] La autorización está centralizada y se deniega por defecto.
- [ ] Hay pruebas automáticas de acceso cruzado con dos cuentas.
- [ ] Los accesos denegados se registran y generan alertas.
- [ ] Existe un plan de respuesta: contener, corregir, medir y notificar.
- [ ] Conozco las obligaciones legales de notificación que aplican.

:::callout[Idea clave]{type="key"}
El control de acceso roto es el riesgo número uno del OWASP Top 10:2025. Autenticar no es autorizar: el servidor comprueba en cada petición que ese usuario puede tocar ese recurso, con una capa central, pruebas de dos cuentas y un plan de respuesta para cuando algo falle.
:::
