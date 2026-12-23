---
title: OAuth 2.1, PKCE y OpenID Connect
slug: oauth21-pkce-y-oidc
objective: Configurar flujos de delegación y login federado con OAuth 2.1, PKCE S256, OpenID Connect y patrón BFF sin exponer tokens en el navegador.
minutes: 50
---

## Situación real

Elena hereda el panel de clientes de una plataforma de facturación, una aplicación de una sola página (SPA) que permite iniciar sesión con la cuenta corporativa. Se escribió hace años con el flujo implícito de OAuth: el proveedor de identidad devuelve el token de acceso en el fragmento de la URL y la SPA lo guarda en el navegador. El registro del cliente acepta cualquier URL de redirección que empiece por `https://app.ejemplo.com/`, y la API da por autenticado a cualquiera que presente un token de acceso válido, sin comprobar para quién se emitió.

Una auditoría encuentra tres problemas: los tokens aparecen en el historial del navegador y en los logs del proxy, una página de redirección abierta en el propio dominio permite desviar el token a un tercero y un token emitido para otra aplicación del mismo proveedor sirve para entrar al panel. Elena tiene que modernizar el *login* sin romper la experiencia.

## El concepto

**Roles de OAuth.** El **propietario del recurso** (el usuario) autoriza a un **cliente** (la aplicación) a acceder a un **servidor de recursos** (la API) mediante tokens que emite un **servidor de autorización**. OAuth sirve para **delegar acceso**; no dice quién es el usuario.

**OAuth 2.1.** Es un borrador del IETF que consolida diez años de buenas prácticas de OAuth 2.0; a finales de 2026 sigue sin publicarse como RFC, pero sus reglas ya están recogidas en la guía de seguridad RFC 9700, de enero de 2025:

- Elimina el flujo **implícito** y el de **contraseña del propietario**.
- Exige **PKCE** en el flujo de código de autorización.
- Exige coincidencia **exacta** de las URL de redirección.
- Pide que los refresh tokens de clientes públicos roten o estén ligados al cliente.

**PKCE.** Protege el código de autorización frente a quien lo intercepte. El cliente genera un `code_verifier` aleatorio y envía en la petición de autorización su resumen: `code_challenge = BASE64URL(SHA256(code_verifier))` con `code_challenge_method=S256`. Al canjear el código, presenta el `code_verifier` original; el servidor comprueba que coincide. Quien robe el código sin el verificador no puede canjearlo. El método `plain` no aporta esta protección y no debe usarse.

**OpenID Connect.** Añade autenticación sobre OAuth. Además del token de acceso, el proveedor emite un **ID token**, un JWT que dice quién inició sesión y para qué cliente:

| Token | Para quién es | Para qué sirve |
|---|---|---|
| **ID token** | El cliente que pidió el *login* (`aud` = su identificador) | Saber quién es el usuario |
| **Token de acceso** | La API (servidor de recursos) | Autorizar llamadas a la API |

El cliente valida el ID token comprobando firma, `iss`, `aud`, `exp` y `nonce`. Usar un token de acceso como prueba de identidad es un error clásico: puede haberse emitido para otra aplicación. El parámetro `state` protege el flujo frente a CSRF, y `nonce` frente a la reutilización del ID token.

**Patrón BFF.** En un *Backend for Frontend*, el servidor de la aplicación actúa como cliente **confidencial**: hace el flujo OAuth, guarda los tokens y entrega al navegador solo una cookie de sesión `HttpOnly`. El navegador nunca ve un token, así que un XSS no puede robarlo.

## Ejemplo trabajado

Elena reemplaza el flujo implícito por código de autorización con PKCE y un BFF:

1. El usuario pulsa «Entrar». El BFF genera `state`, `nonce` y un `code_verifier` de 64 caracteres aleatorios, los guarda en una cookie temporal cifrada y redirige al proveedor con el `code_challenge` S256.
2. El usuario se autentica en el proveedor, que redirige a `https://app.ejemplo.com/auth/callback` (registrada de forma exacta) con un código y el `state`.
3. El BFF comprueba que `state` coincide, canjea el código con su secreto de cliente y el `code_verifier`, y recibe ID token, token de acceso y refresh token.
4. Valida el ID token (firma, `iss`, `aud` igual a su `client_id`, `exp` y `nonce`), crea una sesión en servidor y entrega una cookie `__Host-session`.
5. Cuando la SPA llama a la API, lo hace a través del BFF, que añade el token de acceso. La API valida que el token se emitió para ella (`aud`) y con los permisos (`scope`) necesarios.

Elena borra las URL de redirección con comodín y registra solo dos URL exactas: producción y pruebas. Tras el cambio, los tokens desaparecen del historial y de los logs, la redirección abierta ya no sirve de nada porque no coincide exactamente, y los tokens emitidos para otras aplicaciones se rechazan por audiencia.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Flujo implícito | Tokens en URL, historial y logs | Código de autorización con PKCE |
| PKCE `plain` o sin PKCE | Código interceptado canjeable | PKCE con `S256` |
| URL de redirección con comodín | Desvío de códigos o tokens | Coincidencia exacta |
| Usar el token de acceso como *login* | Tokens de otras aplicaciones aceptados | Validar el ID token y su `aud` |
| Tokens en el navegador de una SPA | Robo por XSS | Patrón BFF con cookie `HttpOnly` |

## Criterio profesional

Distingue siempre delegar de autenticar. OAuth responde «¿qué puede hacer esta aplicación en nombre del usuario?»; OpenID Connect responde «¿quién es el usuario?». Mezclarlos produce los fallos más comunes.

Aplica ya las reglas de OAuth 2.1 aunque el documento siga en borrador: PKCE en todos los clientes, redirecciones exactas y adiós a los flujos implícito y de contraseña. Son las mismas que exige hoy la guía de seguridad publicada.

Para aplicaciones web, prefiere que los tokens no lleguen al navegador. Un BFF añade un componente, pero elimina una clase entera de ataques y simplifica la revocación. Y en las APIs, valida siempre emisor, audiencia, caducidad y permisos de cada token.

## Checklist

- [ ] Ningún cliente usa el flujo implícito ni el de contraseña.
- [ ] Todos los flujos de código usan PKCE con `S256`.
- [ ] Las URL de redirección se registran de forma exacta.
- [ ] El ID token se valida con firma, `iss`, `aud`, `exp` y `nonce`.
- [ ] Las aplicaciones web usan un BFF y la API comprueba `aud` y `scope`.

:::callout[Idea clave]{type="key"}
Usa código de autorización con PKCE S256 y redirecciones exactas, distingue el ID token (quién es el usuario) del token de acceso (qué puede hacer la aplicación) y, en la web, deja que un BFF guarde los tokens para que nunca lleguen al navegador.
:::
