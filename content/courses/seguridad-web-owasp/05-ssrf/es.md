---
title: SSRF y peticiones salientes seguras
slug: ssrf-y-peticiones-salientes
objective: Validar URLs salientes frente a SSRF con comprobaciones de esquema, credenciales, puerto, IP y lista de hosts permitidos.
minutes: 50
---

## Situación real

Una plataforma de facturación permite importar el logo de una empresa escribiendo su URL: el servidor la descarga y la guarda. En una prueba de intrusión, alguien escribió `http://169.254.169.254/latest/meta-data/` y la aplicación devolvió las credenciales temporales de la cuenta de la nube. Con ellas se podía leer el almacenamiento de todas las empresas. Te piden que el servidor solo pueda hacer peticiones a destinos seguros.

## El concepto

**Qué es SSRF.** En un ataque de **SSRF** (*Server-Side Request Forgery*), el atacante consigue que **tu servidor** haga una petición al destino que él elige. El servidor está dentro de tu red: puede alcanzar servicios internos, bases de datos sin contraseña, paneles de administración o el **servicio de metadatos de la nube**, que entrega credenciales a quien lo consulte desde la máquina. Desde 2025, el OWASP Top 10 incluye SSRF dentro de **A01, control de acceso roto**, porque el atacante accede a recursos a los que no debería llegar.

**Dónde aparece.** En cualquier función que descarga algo a partir de una URL del usuario: importar imágenes, generar vistas previas de enlaces, webhooks configurables, conversores de documentos o integraciones con servicios externos.

**Por qué las listas negras fallan.** Bloquear «127.0.0.1» o «localhost» no sirve, porque la misma dirección se puede escribir de muchas formas: `2130706433`, `0x7f.0.0.1`, `[::1]`, o un dominio que resuelve a una IP interna. Además, `https://api.example.com@evil.com/` parece apuntar al dominio permitido, pero el host real es `evil.com`: lo que va antes de la arroba es un usuario. La defensa sólida es la **lista permitida**, aplicada sobre la URL **ya analizada** con un parser estándar, nunca con expresiones regulares sobre el texto.

**Comprobaciones a nivel de URL**, que implementarás en la práctica:

1. Que se pueda analizar y el puerto sea válido.
2. Esquema `https` únicamente: nada de `file:`, `gopher:` o `http:`.
3. Que tenga host y no lleve usuario ni contraseña.
4. Solo el puerto por defecto.
5. Que el host no sea una IP, en ningún formato numérico.
6. Que el host coincida exactamente con un dominio de la lista permitida.

**Comprobaciones a nivel de red.** Validar la URL no basta, porque un dominio puede resolver a una IP interna, o cambiar de IP entre la validación y la petición, lo que se conoce como *DNS rebinding*. Por eso también:

- Se resuelve el nombre y se rechazan las IP privadas, de *loopback* o de metadatos, y la petición se hace **a esa IP ya comprobada**.
- No se siguen redirecciones automáticamente, o se valida cada salto.
- Se limitan el tiempo de espera y el tamaño de la respuesta.
- Las peticiones salen por un **proxy de salida** o desde una red sin acceso a servicios internos.
- En la nube se exige la versión del servicio de metadatos que requiere un token de sesión, como IMDSv2 en AWS, que bloquea las peticiones simples.

## Ejemplo trabajado

**Paso 1. Contener.** Se desactiva la importación por URL y se rotan las credenciales del rol de la nube que pudieron filtrarse.

**Paso 2. Lista permitida.** Los logos solo se importan desde dominios de almacenamiento conocidos; el resto de empresas sube el archivo directamente.

**Paso 3. Validar la URL.** Una función, como la de la práctica, rechaza esquemas, credenciales, puertos, IP y hosts fuera de la lista, y registra cada rechazo con su motivo.

**Paso 4. Validar la red.** Antes de conectar, se resuelve el nombre y se comprueba que la IP sea pública; no se siguen redirecciones y la descarga tiene límite de 2 MB y de 5 segundos.

**Paso 5. Endurecer la nube.** Se exige IMDSv2 en todas las máquinas y el rol de la aplicación pierde permisos que no necesita. La siguiente prueba de intrusión no consigue ninguna petición interna.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Lista negra de direcciones | Bypass con `2130706433` o `[::1]` | Lista permitida de hosts |
| Validar el texto con regex | Bypass con `@` o mayúsculas | Parser de URL estándar |
| Validar solo la URL | DNS que resuelve a IP interna | Resolver y comprobar la IP |
| Seguir redirecciones | Un 302 hacia la red interna | Desactivarlas o validar cada salto |
| Servicio de metadatos sin protección | Credenciales accesibles por GET | Metadatos con token de sesión |
| Respuestas sin límites | Descargas enormes o lentas | Tiempo y tamaño máximos |

## Criterio profesional

- **Cada URL del usuario es una petición del atacante.** Diseña asumiendo que intentará llegar a tu red interna.
- **Lista permitida antes que lista negra.** Es imposible enumerar todas las formas de escribir una dirección interna.
- **Valida en varias capas.** URL, resolución de nombre, red y permisos de la nube se complementan.
- **Evita la función si puedes.** Subir un archivo es más seguro que descargarlo desde una URL arbitraria.

## Checklist

- [ ] Las URLs se analizan con un parser estándar.
- [ ] Solo se permiten `https`, el puerto por defecto y hosts de una lista.
- [ ] Se rechazan credenciales en la URL y hosts numéricos.
- [ ] Se comprueba la IP resuelta antes de conectar.
- [ ] Las redirecciones, el tiempo y el tamaño están controlados.
- [ ] El servicio de metadatos exige token y el rol tiene mínimo privilegio.

:::callout[Idea clave]{type="key"}
En un SSRF, tu servidor hace la petición que elige el atacante, desde dentro de tu red. Se previene con listas permitidas sobre la URL analizada, comprobación de la IP resuelta, sin redirecciones automáticas y con servicios internos y de metadatos protegidos.
:::
