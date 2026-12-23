---
title: Sesiones, JWT y rotación de tokens
slug: sesiones-jwt-y-rotacion
objective: Diseñar un esquema de sesiones o JWT con cookies seguras, rotación de refresh tokens y revocación inmediata ante detección de reuso.
minutes: 50
---

## Situación real

Rubén es desarrollador backend en una aplicación de banca para pymes. El *login* devuelve un JWT firmado que dura 30 días y que el *frontend* guarda en `localStorage`. Es cómodo: no hay consultas a la base de datos en cada petición y el usuario apenas vuelve a iniciar sesión. Un día, una librería de analítica comprometida inyecta un *script* en la web que lee `localStorage` y envía los tokens a un servidor externo. Durante dos semanas, el atacante opera con las cuentas de 40 clientes.

Cuando el equipo intenta reaccionar, descubre que no puede invalidar esos tokens: son válidos hasta que caducan y el servidor no guarda ningún estado. La única opción es cambiar la clave de firma, lo que cierra la sesión de todos los usuarios a la vez. Rubén necesita un diseño que limite el daño de un token robado y permita revocarlo.

## El concepto

**Sesión con estado o token autocontenido.** Hay dos modelos básicos:

| Modelo | Cómo funciona | Ventaja | Inconveniente |
|---|---|---|---|
| **Sesión en servidor** | Una cookie lleva un identificador opaco; el estado vive en el servidor | Revocación inmediata | Consulta al almacén en cada petición |
| **JWT** | El token lleva *claims* firmados que el servidor verifica sin consultar | Escala sin estado compartido | No se puede revocar antes de que caduque |

Para una aplicación web con su propio *backend*, la sesión en servidor con cookie suele ser la opción más simple y segura. Los JWT encajan bien entre servicios o en APIs consumidas por terceros, siempre con vida corta.

**Cookies endurecidas.** El identificador o el token viajan en una cookie con:

- `HttpOnly`: el JavaScript de la página no puede leerla, así que un XSS no la roba directamente.
- `Secure`: solo se envía por HTTPS.
- `SameSite=Lax` o `Strict`: limita su envío en peticiones iniciadas desde otros sitios, lo que mitiga CSRF.
- Prefijo `__Host-`: obliga a `Secure`, a `Path=/` y a no tener `Domain`, de modo que un subdominio no puede sobrescribirla.

Guardar tokens en `localStorage` o `sessionStorage` los expone a cualquier *script* que se ejecute en la página.

**Tokens de acceso cortos y refresh tokens rotatorios.** Si se usan JWT, el token de acceso dura minutos (por ejemplo, 10) y un **refresh token** permite obtener uno nuevo sin volver a pedir credenciales. Cada vez que se usa, el refresh token se **rota**: se emite uno nuevo y el anterior queda invalidado. Todos los tokens de una misma sesión forman una **familia**.

**Detección de reuso.** Si alguien presenta un refresh token que ya fue usado, significa que hay dos copias: la del usuario y la de un atacante. La respuesta correcta es **revocar la familia entera** y obligar a iniciar sesión de nuevo. Así, un token robado tiene una vida útil muy corta.

**Validar bien un JWT.** Un JWT firmado no está cifrado: cualquiera puede leer su contenido. Al validarlo hay que fijar el algoritmo esperado (nunca aceptar `none` ni dejar que el token lo elija), y comprobar la firma, `exp`, `iss` y `aud`.

**Caducidades.** Además de la caducidad por inactividad, una sesión necesita una caducidad absoluta, y debe revocarse al cambiar la contraseña, al cerrar sesión y ante señales de riesgo.

## Ejemplo trabajado

Rubén rediseña la autenticación. La web y la API comparten dominio, así que pasa a un patrón en el que el navegador nunca ve los tokens: una cookie `__Host-session` con `HttpOnly`, `Secure` y `SameSite=Lax` lleva un identificador opaco, y el servidor guarda la sesión en Redis. Para las aplicaciones móviles, que no usan cookies, emite tokens de acceso de 10 minutos y refresh tokens rotatorios.

Define las ventanas: inactividad de 30 minutos en la web, refresh tokens con caducidad de 14 días por inactividad y una caducidad absoluta de 30 días para toda la familia. En el peor caso, un token de acceso robado sirve 10 minutos.

Después prueba la detección de reuso. Un atacante roba un refresh token del móvil de una clienta y lo usa a las 10:02; recibe un token nuevo. A las 10:05 la aplicación legítima intenta refrescar con el token original, que ya está marcado como usado. El servidor detecta el reuso, revoca la familia completa (incluido el token del atacante) y pide a la clienta que vuelva a iniciar sesión. El acceso del atacante termina en ese momento.

Por último, añade revocación explícita: al cambiar la contraseña o al pulsar «cerrar sesión en todos los dispositivos», se borran todas las sesiones y familias del usuario. Lo que antes requería rotar la clave de firma para todos ahora afecta solo a la cuenta comprometida.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Tokens en `localStorage` | Cualquier XSS los roba | Cookie `HttpOnly` o patrón BFF |
| JWT de larga duración sin revocación | Un token robado vale semanas | Acceso corto y refresh rotatorio |
| Refresh tokens reutilizables | El robo pasa desapercibido | Rotación con detección de reuso |
| Aceptar el algoritmo que indica el token | Firmas falsificadas | Fijar el algoritmo en el servidor |
| Meter datos sensibles en el JWT | Cualquiera puede leerlos | Solo identificadores y *claims* necesarios |

## Criterio profesional

Elige el modelo por el problema, no por la moda. Para una aplicación web con *backend* propio, una sesión en servidor con cookie endurecida es difícil de superar: simple, revocable y fuera del alcance del JavaScript. Usa JWT cuando necesites verificar sin estado entre servicios, y entonces mantenlos cortos.

Diseña pensando en el robo. La pregunta no es si un token se filtrará alguna vez, sino cuánto tiempo y cuánto daño podrá hacer quien lo tenga. Vidas cortas, rotación, detección de reuso y revocación por usuario reducen esa ventana a minutos.

Haz que la revocación sea una operación normal y probada: cerrar sesión, cambiar la contraseña y responder a un incidente deben invalidar exactamente lo que corresponde, sin afectar a todos los usuarios.

## Checklist

- [ ] Los tokens no se guardan en `localStorage` ni `sessionStorage`.
- [ ] Las cookies usan `HttpOnly`, `Secure`, `SameSite` y el prefijo `__Host-`.
- [ ] Los tokens de acceso duran minutos y los refresh tokens rotan.
- [ ] El reuso de un refresh token revoca toda la familia.
- [ ] La validación de JWT fija el algoritmo y comprueba firma, `exp`, `iss` y `aud`.

:::callout[Idea clave]{type="key"}
Diseña para el día en que roben un token: guárdalo donde el JavaScript no llegue, que dure minutos, rótalo en cada uso, revoca la familia entera si se reutiliza y asegúrate de poder cerrar las sesiones de una cuenta sin afectar a las demás.
:::
