---
title: Ataques a cuentas, límites de intentos y recuperación segura
slug: ataques-a-cuentas-y-recuperacion
objective: Diseñar defensas frente a credential stuffing y robo de cuentas con límites progresivos, desafíos y una recuperación de cuenta sin puertas traseras.
minutes: 50
---

## Situación real

Clara es responsable de seguridad en un marketplace con dos millones de clientes. Una noche de domingo, el sistema recibe 2,1 millones de intentos de inicio de sesión desde unas 40 000 IP residenciales. Son combinaciones de usuario y contraseña filtradas en otros sitios: los atacantes prueban si los clientes reutilizan contraseñas. El 0,06 % acierta, y 1 260 cuentas quedan en manos de los atacantes, que cambian la dirección de envío y compran tarjetas regalo con los saldos guardados.

La política vigente bloqueaba una cuenta tras cinco fallos, y eso empeoró las cosas: miles de clientes legítimos amanecieron con la cuenta bloqueada. Además, en varias cuentas los atacantes usaron la recuperación por correo para cambiar el email y después la contraseña, sin que el titular recibiera ningún aviso. Clara necesita frenar estos ataques sin castigar a los usuarios.

## El concepto

**Tipos de ataque a cuentas.**

| Ataque | Cómo funciona | Señal típica |
|---|---|---|
| ***Credential stuffing*** | Prueba credenciales filtradas en otros servicios | Muchas cuentas distintas, tasa de éxito global anómala |
| ***Password spraying*** | Prueba pocas contraseñas comunes contra muchas cuentas | Mismo intento repetido en cuentas distintas |
| **Fuerza bruta** | Muchas contraseñas contra una cuenta | Fallos concentrados en un usuario |
| **Fatiga de MFA** | Envía notificaciones *push* hasta que el usuario acepta | Ráfagas de solicitudes de aprobación |
| **Abuso de la recuperación** | Usa el flujo de «olvidé mi contraseña» o el soporte | Cambios de email o teléfono seguidos de acceso |

**Por qué el bloqueo duro es mala idea.** Bloquear una cuenta tras N fallos parece seguro, pero permite a cualquiera dejar sin acceso a una víctima, y no frena el *credential stuffing*, que prueba una o dos veces cada cuenta. Funciona mejor una defensa por capas:

- **Retrasos progresivos** por cuenta: cada fallo reciente duplica la espera.
- **Desafíos adicionales** al superar un umbral: un CAPTCHA, una *passkey* o un código, en lugar de un bloqueo.
- **Límites por IP** y detección de una IP que falla en muchas cuentas distintas.
- **Señales de riesgo**: dispositivo nuevo, país inusual o una caída brusca de la tasa de éxito global.
- **Contraseñas filtradas**: rechazar al registrarse o al cambiarla cualquier contraseña que aparezca en filtraciones conocidas, y forzar el cambio si se detecta después.

Los atacantes reparten los intentos entre miles de IP, así que los límites por IP son solo una capa. La defensa de fondo son las *passkeys* o el MFA, que hacen inútiles las contraseñas robadas.

**Fatiga de MFA.** Las notificaciones *push* de «¿eres tú?» se aceptan por cansancio. La comparación de números (el usuario escribe el número que ve en pantalla) y el límite de solicitudes la mitigan; las *passkeys* la eliminan.

**Recuperación segura.** Es el camino más atacado, porque suele ser el más débil:

- Mensajes genéricos («si la cuenta existe, te enviaremos un enlace») para no revelar qué cuentas existen.
- Enlaces de un solo uso con caducidad corta, por ejemplo 15 minutos.
- Aviso al email y al teléfono **anteriores** cuando cambian.
- Periodo de espera antes de operaciones sensibles tras un cambio de credenciales o de contacto.
- Reautenticación para acciones críticas como cambiar el email o retirar saldo.

## Ejemplo trabajado

Clara rediseña el inicio de sesión. Sustituye el bloqueo de cuenta por retrasos exponenciales (1, 2, 4, 8 segundos, hasta 30) y, a partir de cinco fallos recientes, exige un desafío. Bloquea temporalmente las IP que fallan en diez cuentas distintas en quince minutos. Añade una alerta cuando la tasa de éxito global de inicios de sesión cae por debajo del 50 %: en un día normal ronda el 85 %, y durante el ataque bajó al 4 %.

Las 1 260 cuentas afectadas se fuerzan a cambiar la contraseña, se cierran todas sus sesiones y se revisan sus cambios de dirección. Desde entonces, cada contraseña nueva se compara con una base de contraseñas filtradas mediante una consulta por prefijo de hash, de modo que la contraseña completa nunca sale del servidor.

En la recuperación, cualquier cambio de email envía un aviso a la dirección anterior con un enlace para revertirlo, y bloquea durante 24 horas el uso de saldos y tarjetas regalo. Las acciones sensibles piden de nuevo la contraseña o la *passkey*.

Tres semanas después llega otra oleada de 1,8 millones de intentos. El 92 % se corta en el nivel de IP, el resto encuentra retrasos y desafíos y solo tres cuentas sin MFA quedan comprometidas; ninguna puede usar el saldo gracias al periodo de espera.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Bloquear la cuenta tras N fallos | Denegación de servicio a víctimas | Retrasos progresivos y desafíos |
| Mensajes que revelan si el usuario existe | Enumeración de cuentas | Respuestas genéricas e idénticas |
| Solo límites por IP | Inútiles frente a miles de IP | Capas por cuenta, IP y señales globales |
| Cambiar el email sin avisar al anterior | Robo silencioso de la cuenta | Aviso y reversión desde el contacto anterior |
| MFA *push* sin comparación de números | Aprobación por cansancio | Comparación de números o *passkeys* |

## Criterio profesional

Piensa como un atacante con millones de credenciales y miles de IP: no probará muchas veces una cuenta, sino una vez muchas cuentas. Por eso la señal más valiosa suele ser global, como la tasa de éxito del sistema, y la defensa más eficaz es que las contraseñas filtradas no basten para entrar.

Elige respuestas que no castiguen al usuario legítimo. Un retraso o un desafío molestan poco al titular y mucho a un *bot*; un bloqueo de cuenta hace justo lo contrario.

Revisa la recuperación con la misma exigencia que el inicio de sesión. Si cambiar el email es más fácil que entrar, los atacantes entrarán por ahí. Avisos al contacto anterior, periodos de espera y reautenticación cierran la puerta trasera.

## Checklist

- [ ] No hay bloqueo duro de cuentas: se usan retrasos progresivos y desafíos.
- [ ] Se detectan IP que fallan en muchas cuentas y caídas de la tasa de éxito global.
- [ ] Las contraseñas nuevas se comparan con listas de filtradas.
- [ ] Los mensajes de inicio de sesión y recuperación no revelan si una cuenta existe.
- [ ] Los cambios de contacto avisan al anterior y activan un periodo de espera.

:::callout[Idea clave]{type="key"}
Frena el robo de cuentas por capas: retrasos y desafíos en lugar de bloqueos, detección de IP que prueban muchas cuentas y de caídas de la tasa de éxito, rechazo de contraseñas filtradas y una recuperación que avisa, espera y reautentica.
:::
