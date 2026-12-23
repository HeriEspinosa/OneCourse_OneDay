---
title: Autenticación de APIs con OAuth y JWT
slug: autenticacion-de-apis
objective: Elegir el mecanismo de autenticación adecuado para cada cliente de una API y validar tokens JWT de forma segura.
minutes: 50
---

## Situación real

La API de pedidos va a abrirse a una app móvil, a la web de la tienda y a socios externos. Hoy funciona con una única clave compartida que está escrita en la app móvil, la conocen tres socios y nunca se ha cambiado. Un análisis de la app publicada en la tienda de aplicaciones encontró esa clave en segundos. Te piden un esquema de autenticación en el que cada cliente tenga sus credenciales, sus permisos y su forma de revocarlas.

## El concepto

**Quién llama determina el mecanismo:**

| Cliente | Mecanismo | Por qué |
|---|---|---|
| App móvil o web que actúa por un usuario | OAuth 2.0 **Authorization Code con PKCE** | El usuario se autentica en el servidor de autorización; la app nunca ve su contraseña |
| Servidor de un socio, sin usuarios | OAuth **Client Credentials** o una **clave de API** por socio | Credencial propia, revocable y con alcance limitado |
| Web con su propio backend | Patrón **BFF**: el backend guarda los tokens y usa cookies `HttpOnly` con el navegador | Los tokens no quedan al alcance de un XSS |

Una app móvil o una web no pueden guardar secretos: todo lo que se distribuye se puede extraer. Por eso usan flujos sin secreto de cliente, protegidos con **PKCE**.

**Buenas prácticas actuales de OAuth.** La **RFC 9700** (*Best Current Practice for OAuth 2.0 Security*, enero de 2025) recoge lo aprendido en una década: PKCE para todos los clientes que usan Authorization Code, nada de flujo implícito ni de enviar la contraseña del usuario a la aplicación, URIs de redirección registradas de forma exacta y tokens con el menor alcance posible. OAuth 2.1, que consolida estas reglas en una sola especificación, sigue en fase de borrador en la IETF.

**Tokens de acceso y de refresco.** El **token de acceso** se envía en cada petición, en la cabecera `Authorization: Bearer <token>`, y dura poco: minutos. El **token de refresco** sirve para obtener nuevos tokens de acceso y se puede revocar. Con **rotación**, cada uso devuelve un token de refresco nuevo; si uno ya usado vuelve a aparecer, es señal de robo y se revoca toda la familia.

**JWT: legible, no secreto.** Un **JWT** (RFC 7519) tiene tres partes en base64url: cabecera, contenido (*claims*) y firma. Cualquiera puede leer su contenido; la firma solo garantiza que no se alteró. Validarlo bien significa, en este orden:

1. Aceptar solo los **algoritmos esperados**, nunca el que diga el propio token (por ejemplo, rechazar `"alg": "none"`).
2. Verificar la **firma** con la clave correspondiente, normalmente obtenida del endpoint de claves del emisor.
3. Comprobar la **caducidad** (`exp`) y, si existe, `nbf`.
4. Comprobar el **emisor** (`iss`) y la **audiencia** (`aud`): un token emitido para otra API no vale para la tuya.
5. Comprobar que los **alcances** (*scopes*) permiten la operación concreta.

**Claves de API bien gestionadas.** Si se usan claves, se generan con suficiente aleatoriedad, se muestran una sola vez, se guardan como hash, llevan un prefijo que permita identificarlas en registros y se pueden rotar sin cortar el servicio.

## Ejemplo trabajado

**Paso 1. Revocar.** La clave compartida se retira con un plazo de dos semanas y cada socio recibe credenciales propias de Client Credentials con alcances limitados.

**Paso 2. App móvil.** Pasa a Authorization Code con PKCE. Los tokens se guardan en el almacenamiento seguro del sistema operativo.

**Paso 3. Web.** El backend de la web actúa como BFF: guarda los tokens en el servidor y el navegador solo recibe una cookie de sesión `HttpOnly`.

**Paso 4. Validación en la API.** Un middleware valida algoritmo, firma, `exp`, `iss` y `aud`, y cada endpoint declara el alcance que necesita, como `orders:read` u `orders:write`.

**Paso 5. Ciclo de vida.** Tokens de acceso de 10 minutos, tokens de refresco con rotación y detección de reutilización. Cuando un socio filtra su credencial por error, se revoca solo la suya en un minuto.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Secretos dentro de la app | Claves extraíbles del paquete | PKCE sin secreto de cliente |
| Una clave para todos | Imposible revocar a uno solo | Credenciales por cliente |
| Tokens en localStorage | Accesibles desde un XSS | BFF con cookies `HttpOnly` |
| Leer el algoritmo del token | Tokens con `alg: none` aceptados | Lista fija de algoritmos |
| No comprobar `aud` | Tokens de otra API aceptados | Validar emisor y audiencia |
| Tokens de acceso de larga vida | Filtraciones útiles durante meses | Minutos de vida y refresco con rotación |

## Criterio profesional

- **Cada cliente, su credencial.** Así se puede limitar, auditar y revocar de forma individual.
- **Lo que se distribuye no es secreto.** Apps y webs usan flujos diseñados para clientes públicos.
- **Valida todo el token.** Firma, caducidad, emisor, audiencia y alcance; saltarse uno abre una puerta.
- **Diseña la revocación desde el principio.** La pregunta no es si una credencial se filtrará, sino cuándo.

## Checklist

- [ ] Las apps y webs usan Authorization Code con PKCE o un BFF.
- [ ] Los socios tienen credenciales propias con alcances mínimos.
- [ ] Los JWT se validan con algoritmos fijos, firma, `exp`, `iss` y `aud`.
- [ ] Los tokens de acceso duran minutos y los de refresco rotan.
- [ ] Las claves de API se guardan como hash y se pueden rotar.
- [ ] Ningún token viaja en la URL ni aparece en los registros.

:::callout[Idea clave]{type="key"}
El mecanismo depende de quién llama: Authorization Code con PKCE para apps de usuario, credenciales propias para servidores de socios y un BFF para webs. Un JWT se puede leer, así que lo que protege es validarlo entero: algoritmo, firma, caducidad, emisor, audiencia y alcance.
:::
