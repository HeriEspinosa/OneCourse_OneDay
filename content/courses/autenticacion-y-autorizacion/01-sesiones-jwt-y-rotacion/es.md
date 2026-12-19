---
title: Sesiones, JWT y rotación de tokens
slug: sesiones-jwt-y-rotacion
objective: Diseñar un esquema de sesiones o JWT con cookies seguras, rotación de refresh tokens y revocación inmediata ante detección de reuso.
minutes: 45
---

## Sesiones con estado frente a JWT

Elegir cómo mantener la identidad tras el inicio de sesión define tanto la seguridad como el coste operativo. Los fallos en este punto siguen figurando en **OWASP Top 10:2025 (A07 Authentication Failures)** y reciben capítulos específicos en **OWASP ASVS 5.0** (mayo de 2025).

Una **sesión con estado** entrega al cliente un identificador opaco de alta entropía (al menos 128 bits aleatorios) y guarda los datos del usuario en el servidor (Valkey, Redis o PostgreSQL). Un **JWT** (*JSON Web Token*, RFC 7519) en su forma habitual (**JWS**) transporta *claims* firmados (`header.payload.signature`) para que cualquier servicio valide la firma criptográfica sin consultar una base de sesiones.

| Criterio | Sesión con estado | JWT (JWS) de vida corta |
|---|---|---|
| Revocación inmediata | Nativa (borras la clave en servidor) | Imposible antes de `exp` sin añadir estado (*denylist*) |
| Tamaño por petición | Pequeño (~32–64 bytes) | Crece con los *claims* y permisos |
| Validación en microservicios | Consulta al almacén de sesiones o caché | Local con clave pública (JWKS) |
| Caso de uso ideal | Web *first-party* con backend propio | Autorización entre APIs distribuidas y federación |

Un error frecuente es tratar un JWS como si estuviera cifrado: su *payload* solo está codificado en Base64URL y cualquiera puede leerlo. Nunca incluyas secretos ni datos sensibles innecesarios. Además, valida siempre el algoritmo contra una lista blanca en servidor (`ES256` o `EdDSA`, rechazando `alg: none` y confusión asimétrico/simétrico) junto con `iss`, `aud`, `exp` y `nbf`.

## Cookies endurecidas frente a `localStorage`

Dónde almacena la credencial el navegador determina el impacto real de una vulnerabilidad XSS (incluso en una librería de terceros):

- ✗ **Guardar JWT o *refresh tokens* en `localStorage` o `sessionStorage`:** cualquier script ejecutado en la página los lee con una línea de JavaScript y los exfiltra de forma silenciosa.
- ✓ **Guardar la sesión en una cookie con prefijo `__Host-`:** el navegador exige `Secure`, `Path=/` y ausencia de `Domain` (bloqueando inyección desde subdominios), mientras `HttpOnly` impide el acceso desde JavaScript y `SameSite=Lax` (o `Strict`) mitiga CSRF.

```http
Set-Cookie: __Host-sid=9f8a...c41e; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800
```

Al iniciar sesión o elevar privilegios, regenera siempre el identificador de sesión para neutralizar ataques de fijación de sesión (*session fixation*).

## Rotación de *refresh tokens* y detección de reuso

Cuando usas *access tokens* JWT, mantén su vida útil muy corta (**5 a 15 minutos**) para acotar la ventana si se filtran, y combínalos con un **refresh token** de un solo uso guardado como hash (SHA-256) en servidor dentro de una **familia de tokens** (`family_id`).

En cada renovación, el servidor invalida `RT1`, emite `RT2` en la misma familia y actualiza la generación activa. Si un atacante roba `RT1` e intenta canjearlo después de que la víctima ya rotó a `RT2` —o la víctima presenta `RT1` tras el robo—, el servidor detecta el **reuso de un token ya consumido**, revoca de inmediato **toda la familia** (incluyendo `RT2`), cierra la sesión y registra una alerta de seguridad (OWASP A09). Combina siempre un tiempo de inactividad (*idle timeout*) con un límite absoluto de sesión (*absolute lifetime*).

:::callout[Sesiones opacas por defecto; JWT solo donde aporta valor]{type="key"}
Si controlas el frontend y el backend bajo el mismo sitio, las sesiones con estado respaldadas por cookies `__Host-` ofrecen revocación instantánea y menor superficie de fallo. Reserva JWT para APIs distribuidas o identidad federada, siempre con expiración corta y rotación con detección de reuso.
:::
