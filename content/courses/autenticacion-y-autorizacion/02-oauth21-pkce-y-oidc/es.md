---
title: OAuth 2.1, PKCE y OpenID Connect
slug: oauth21-pkce-y-oidc
objective: Configurar flujos de delegación y login federado con OAuth 2.1, PKCE S256, OpenID Connect y patrón BFF sin exponer tokens en el navegador.
minutes: 50
---

## OAuth 2.1: consolidación segura de la autorización delegada

Antes de elegir flujos conviene fijar la frontera: **OAuth** resuelve **autorización delegada** (qué API puede invocar una aplicación en nombre de un usuario); **OpenID Connect (OIDC)** añade encima la capa de **autenticación** (quién es el usuario). **OWASP ASVS 5.0** (mayo de 2025) incorporó secciones dedicadas exclusivamente a auditar ambos protocolos.

**OAuth 2.1** —borrador activo del IETF (versiones `-17`/`-18` en 2026)— consolida OAuth 2.0 y sus mejores prácticas de seguridad en una sola línea base:

- **PKCE obligatorio** en todos los flujos *Authorization Code*, tanto para clientes públicos (móvil, SPA) como confidenciales, usando `code_challenge_method=S256`.
- **Eliminación de Implicit Grant (`response_type=token`) y ROPC (`grant_type=password`):** Implicit exponía tokens en el fragmento de la URL y el historial del navegador; ROPC obligaba a capturar la contraseña del usuario en el cliente, rompiendo MFA y passkeys.
- **Coincidencia exacta de `redirect_uri`:** quedan prohibidos los comodines (`https://*.ejemplo.com/cb`) o prefijos abiertos que facilitan el robo de códigos mediante redirecciones abiertas.
- **Prohibición de tokens en la *query string*:** los *access tokens* viajan en la cabecera `Authorization: Bearer` (o vinculados al emisor con DPoP/mTLS), nunca en `?access_token=`.

## Flujo Authorization Code con PKCE (`S256`)

El cliente genera un secreto aleatorio `code_verifier` (43–128 caracteres), deriva `code_challenge = BASE64URL(SHA256(code_verifier))` y redirige al servidor de autorización con `code_challenge`, `S256`, `state` (anti-CSRF) y `nonce` (protección contra repetición en OIDC). Al volver con un `code` de un solo uso, el cliente lo canjea en `/token` entregando el `code_verifier` original. Si un atacante intercepta el `code` en la redirección, no puede canjearlo sin conocer el verificador.

```http
POST /oauth/token HTTP/1.1
Content-Type: application/x-www-form-urlencoded

grant_type=authorization_code&code=SplxlOBeZQQYbYS6WxSbIA
&redirect_uri=https%3A%2F%2Fapp.acme.com%2Fcallback
&client_id=acme-bff&code_verifier=dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
```

## OpenID Connect: ID Token frente a Access Token

Cuando el cliente solicita `scope=openid`, el servidor de autorización emite además un **ID Token**. Confundir ambos tokens es uno de los errores más graves en integraciones federadas:

| Aspecto | ID Token (OIDC) | Access Token (OAuth) |
|---|---|---|
| Propósito | Autenticar al usuario ante el cliente | Autorizar llamadas a una API (*Resource Server*) |
| Formato | Siempre JWT firmado (JWS) | Opaco o JWT según el servidor |
| Audiencia (`aud`) | `client_id` de la aplicación | Identificador de la API destino |
| Quién lo valida | El cliente (JWKS, `iss`, `aud`, `exp`, `nonce`) | La API (`aud`, `scope`, `exp`, firma o introspección) |

- ✗ **Enviar el ID Token en `Authorization: Bearer` a una API** o decodificar un Access Token en el frontend asumiendo que contiene identidad estable.
- ✓ **Validar el ID Token en el cliente** para crear la sesión y **enviar solo el Access Token** a las APIs cuyas audiencias y *scopes* coincidan.

## Patrón BFF (*Backend for Frontend*) para SPAs

PKCE protege el intercambio del código, no el almacenamiento posterior en el navegador. En aplicaciones web sensibles (banca, B2B, salud), adopta el **patrón BFF**: un backend ligero bajo el mismo origen actúa como cliente confidencial (con `private_key_jwt` o secreto), ejecuta Authorization Code + PKCE, guarda los tokens en servidor, inyecta `Authorization: Bearer` hacia las APIs y entrega al navegador únicamente una cookie `__Host-` `HttpOnly`.

:::callout[PKCE no protege tokens frente a XSS]{type="warning"}
Usar OAuth 2.1 con PKCE directamente desde JavaScript en el navegador no impide que un script XSS exfiltre o abuse de los tokens obtenidos. Si manejas datos críticos, desplaza el rol de cliente OAuth a un BFF en servidor.
:::
