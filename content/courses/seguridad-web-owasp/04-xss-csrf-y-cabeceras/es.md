---
title: XSS, CSRF y cabeceras de seguridad
slug: xss-csrf-y-cabeceras-de-seguridad
objective: Prevenir XSS y CSRF con codificación de salida, saneamiento, cookies seguras, CSP y cabeceras de seguridad.
minutes: 50
---

## Situación real

El foro de clientes de una tienda online permite comentarios con formato. Un atacante publicó un comentario con un script oculto que enviaba a su servidor los datos de sesión de cada persona que lo leía, y en dos días tomó el control de 230 cuentas. Al investigar, el equipo descubre además que una web externa podía cambiar la dirección de envío de cualquier usuario con un formulario oculto. Te piden cerrar ambos agujeros y endurecer el navegador como segunda línea de defensa.

## El concepto

**XSS (*Cross-Site Scripting*).** Ocurre cuando la página incluye contenido controlado por un atacante que el navegador ejecuta como código, con los permisos de **tu** sitio. Forma parte de la inyección (A05). Hay tres variantes: **almacenado**, cuando el script se guarda en el servidor, como en el foro; **reflejado**, cuando viaja en la URL y se devuelve en la respuesta; y **basado en el DOM**, cuando el propio JavaScript del cliente lo inserta, por ejemplo con `innerHTML`.

**Defensas contra XSS, por capas:**

1. **Codificar la salida según el contexto.** Un texto que va en HTML, en un atributo, en una URL o en JavaScript se codifica de forma distinta. React y otros frameworks escapan por defecto el texto que se interpola con llaves, lo que elimina la mayoría de los casos.
2. **Vigilar las salidas de emergencia.** `dangerouslySetInnerHTML`, `innerHTML` o `v-html` saltan esa protección. Si hay que mostrar HTML de usuarios, se sanea con una librería de **lista permitida**, como DOMPurify. Los enlaces que escriben los usuarios se validan para aceptar solo `http` y `https`, porque un `javascript:` en un `href` ejecuta código.
3. **Content Security Policy.** Una CSP estricta, con *nonces* o *hashes* en `script-src`, impide ejecutar scripts que el servidor no autorizó, así que un XSS que se cuele tiene mucho menos efecto. Permitir `unsafe-inline` la debilita.
4. **Cookies `HttpOnly`.** El script no puede leer la cookie de sesión, aunque se ejecute.

**CSRF (*Cross-Site Request Forgery*).** Una web maliciosa provoca que el navegador de la víctima envíe una petición a tu sitio, y el navegador adjunta las cookies automáticamente. Las defensas son:

- Cookies con **`SameSite=Lax`** o **`Strict`**, que no se envían en la mayoría de peticiones desde otros sitios.
- **Tokens anti-CSRF** en los formularios y comprobación de la cabecera **`Origin`**.
- Las peticiones **GET nunca cambian el estado**; las acciones usan POST, PUT, PATCH o DELETE.

Los frameworks modernos suelen incluir protección: las Server Actions de Next.js, por ejemplo, comparan el origen de la petición con el del sitio.

**CORS no es una defensa del servidor.** CORS es la regla con la que el navegador permite a una web **leer** respuestas de otro origen. Reflejar cualquier `Origin` en `Access-Control-Allow-Origin` y permitir credenciales deja que cualquier web lea datos con la sesión del usuario: se usa una lista de orígenes permitidos.

**Cabeceras de seguridad:**

| Cabecera | Protege de |
|---|---|
| `Content-Security-Policy` | XSS e inyección de recursos; `frame-ancestors` evita el *clickjacking* |
| `Strict-Transport-Security` | Conexiones sin HTTPS |
| `X-Content-Type-Options: nosniff` | Que el navegador interprete archivos con otro tipo |
| `Referrer-Policy` | Fugas de URLs con datos en el Referer |

## Ejemplo trabajado

**Paso 1. Contener.** Se retiran los comentarios maliciosos y se invalidan todas las sesiones activas.

**Paso 2. Corregir el XSS.** El foro mostraba el HTML con `dangerouslySetInnerHTML` sin sanear. Ahora pasa por DOMPurify con una lista permitida de etiquetas de formato, y los enlaces solo aceptan `https`.

**Paso 3. Corregir el CSRF.** El cambio de dirección pasa de GET a POST, con un token anti-CSRF y comprobación de `Origin`. Las cookies de sesión pasan a `HttpOnly`, `Secure` y `SameSite=Lax`.

**Paso 4. Endurecer.** Se despliega una CSP con nonces, primero en modo `Report-Only` para detectar qué rompería, y después en modo bloqueante, junto con HSTS, `nosniff` y `frame-ancestors 'none'`.

**Paso 5. Prevenir.** Se añaden pruebas que intentan inyectar scripts en cada campo y una regla de revisión que exige justificar cada uso de `dangerouslySetInnerHTML`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| HTML de usuarios sin sanear | `dangerouslySetInnerHTML` con datos externos | Saneamiento con lista permitida |
| Listas negras de palabras | Filtros que buscan «script» | Codificación de salida y lista permitida |
| `href` sin validar | Enlaces `javascript:` | Solo `http` y `https` |
| GET que cambia datos | Acciones en enlaces | Métodos POST, PUT, PATCH o DELETE |
| Cookies sin atributos | Sesión legible desde JavaScript | `HttpOnly`, `Secure`, `SameSite` |
| CORS que refleja cualquier origen | Otras webs leen datos privados | Lista de orígenes permitidos |

## Criterio profesional

- **Confía en el framework, vigila sus salidas de emergencia.** La mayoría de XSS modernos están en el código que se salta la protección.
- **Defensa en profundidad.** Codificación, CSP y cookies seguras se refuerzan entre sí.
- **Despliega la CSP con datos.** El modo de solo informe muestra qué rompería antes de bloquear.
- **Revisa las cabeceras en cada entorno.** Una configuración olvidada en producción anula el trabajo.

## Checklist

- [ ] El texto de usuarios se muestra siempre escapado.
- [ ] El HTML de usuarios se sanea con una lista permitida.
- [ ] Los enlaces de usuarios solo aceptan `http` y `https`.
- [ ] Las cookies de sesión son `HttpOnly`, `Secure` y `SameSite`.
- [ ] Las acciones que cambian datos tienen protección CSRF y nunca usan GET.
- [ ] CSP, HSTS, `nosniff` y `frame-ancestors` están configurados.

:::callout[Idea clave]{type="key"}
XSS ejecuta código del atacante con los permisos de tu sitio y CSRF usa las cookies de la víctima a sus espaldas. Codificar la salida, sanear con listas permitidas, cookies seguras, tokens anti-CSRF y una CSP estricta forman capas que se refuerzan entre sí.
:::
