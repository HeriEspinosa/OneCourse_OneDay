---
title: Contraseñas y autenticación según NIST
slug: contrasenas-y-autenticacion
objective: Aplicar las reglas de NIST SP 800-63B-4 y OWASP para definir la política, el almacenamiento y la protección de contraseñas.
minutes: 50
---

## Situación real

Una aplicación financiera exige contraseñas de 8 caracteres con mayúscula, número y símbolo, obliga a cambiarlas cada 90 días y las guarda con SHA-256. Soporte recibe cientos de peticiones de desbloqueo al mes, los usuarios anotan las contraseñas en papeles y un análisis de riesgos concluye que una filtración de la base de datos expondría casi todas las cuentas en horas. Te piden una política moderna de autenticación que sea más segura y, a la vez, más cómoda.

## El concepto

**Las reglas cambiaron, y para bien.** Durante años se exigió «mínimo 8 caracteres, una mayúscula, un número, un símbolo y cambiarla cada 90 días». La evidencia demostró que eso produce contraseñas **predecibles**, como `Verano2025!`, y anotadas en papeles. La guía de referencia, **NIST SP 800-63B-4**, publicada en su versión final en 2025, establece lo contrario:

- **Longitud mínima de 15 caracteres** cuando la contraseña es el único factor, y de **8** cuando forma parte de una autenticación multifactor.
- Aceptar al menos **64 caracteres** y todos los caracteres imprimibles, incluidos espacios y Unicode: las **frases de contraseña** son bienvenidas.
- **No** imponer reglas de composición ni cambios periódicos; solo exigir el cambio cuando haya indicios de filtración.
- **Comparar** cada contraseña nueva con listas de contraseñas filtradas, comunes o relacionadas con el servicio, y rechazarlas.
- Permitir **pegar** y usar **gestores de contraseñas**.

**Cómo se guardan.** Una contraseña **nunca** se guarda en claro ni cifrada de forma reversible: se guarda su **hash**, calculado con una función **lenta y con sal** diseñada para contraseñas. La guía de OWASP recomienda **Argon2id** (por ejemplo, 19 MiB de memoria, 2 iteraciones y paralelismo 1); si no está disponible, **scrypt**, y para sistemas heredados, **bcrypt** con factor de trabajo 10 o más. La **sal** es un valor aleatorio distinto por usuario: impide usar tablas precalculadas y hace que dos personas con la misma contraseña tengan hashes distintos. SHA-256 o MD5 solos **no** sirven, porque son rápidos y una tarjeta gráfica prueba miles de millones por segundo. Para migrar de un algoritmo a otro, el hash se recalcula la próxima vez que cada persona inicia sesión.

**El espacio de búsqueda.** Un PIN de 4 dígitos tiene 10⁴ = 10 000 combinaciones. Cada carácter extra **multiplica** las posibilidades por el tamaño del alfabeto; por eso la longitud protege más que la complejidad forzada.

**Más allá de la contraseña:**

- **Passkeys.** Basadas en los estándares FIDO2 y WebAuthn, son resistentes al *phishing* porque la credencial está ligada al dominio real, y el servidor solo guarda una clave pública. Los códigos por SMS son el segundo factor más débil.
- **Limitar intentos** por cuenta y por IP frena la fuerza bruta y el relleno de credenciales (*credential stuffing*), que prueba contraseñas filtradas de otros servicios.
- **Mensajes genéricos**, como «correo o contraseña incorrectos», para no revelar qué cuentas existen.
- **Sesiones seguras:** generar un identificador nuevo tras el login y enviarlo en una cookie `HttpOnly`, `Secure` y `SameSite`.
- **Recuperación de cuenta:** tokens aleatorios de un solo uso, con caducidad corta y guardados como hash; al cambiar la contraseña, se cierran las demás sesiones.

## Ejemplo trabajado

**Paso 1. Política.** Mínimo 15 caracteres sin MFA y 8 con MFA, hasta 64 caracteres, sin reglas de composición ni caducidad, y comprobación contra una lista de contraseñas filtradas.

**Paso 2. Almacenamiento.** Los nuevos hashes usan Argon2id; los de SHA-256 se recalculan en el siguiente login y, a los seis meses, las cuentas pendientes reciben un restablecimiento obligatorio.

**Paso 3. Segundo factor.** Se ofrecen passkeys como opción principal y una aplicación de códigos como alternativa; el SMS queda solo para recuperación.

**Paso 4. Defensa activa.** Límite de intentos por cuenta y por IP, alertas ante relleno de credenciales y mensajes de error genéricos.

**Paso 5. Resultado.** Las peticiones de desbloqueo bajan un 70 % y una filtración de la base de datos ya no expone las contraseñas en horas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Reglas de composición obligatorias | Contraseñas como `Verano2025!` | Longitud y lista de bloqueo |
| Caducidad cada 90 días | Variaciones predecibles | Cambio solo ante indicios |
| Hash rápido sin sal | SHA-256 o MD5 en la tabla | Argon2id con sal |
| Mensajes que revelan cuentas | «Esa cuenta no existe» | Mensaje genérico |
| Sin límite de intentos | Miles de logins fallidos | Límites por cuenta y por IP |
| SMS como único segundo factor | Fraudes por duplicado de SIM | Passkeys o aplicaciones de códigos |

## Criterio profesional

- **Seguridad y usabilidad van juntas.** Las reglas incómodas empujan a malas prácticas.
- **Supón que la base de datos se filtrará.** El almacenamiento debe resistir ese escenario.
- **El futuro es sin contraseña.** Las passkeys eliminan el phishing y la reutilización.
- **Protege todo el ciclo.** Registro, login, sesión y recuperación tienen el mismo nivel de exigencia.

## Checklist

- [ ] La política sigue NIST SP 800-63B-4: longitud, sin composición, sin caducidad.
- [ ] Las contraseñas se comparan con listas de filtraciones.
- [ ] Se guardan con Argon2id y una sal por usuario.
- [ ] Hay límite de intentos y mensajes genéricos.
- [ ] Se ofrecen passkeys u otro segundo factor resistente.
- [ ] La sesión se regenera tras el login y la recuperación usa tokens de un solo uso.

:::callout[Idea clave]{type="key"}
Una política moderna prioriza la longitud y las listas de contraseñas filtradas sobre la complejidad forzada, guarda hashes lentos con sal y añade passkeys, límites de intentos y una recuperación segura. Más seguridad no tiene por qué significar más fricción.
:::
