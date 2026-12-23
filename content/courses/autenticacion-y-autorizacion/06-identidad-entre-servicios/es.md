---
title: Identidad entre servicios y tokens delegados
slug: identidad-entre-servicios
objective: Configurar identidad de cargas de trabajo, client credentials, token exchange y tokens ligados al emisor con mTLS o DPoP entre servicios.
minutes: 50
---

## Situación real

Marcos es arquitecto en una plataforma de seguros con 25 microservicios. Para llamarse entre sí, todos usan la misma clave de API, guardada en una variable de entorno de cada despliegue. Además, la pasarela reenvía el token del usuario a cualquier servicio interno que lo necesite: el mismo token sirve para pólizas, pagos, documentos y notificaciones.

Una vulnerabilidad en el servicio de generación de documentos permite a un atacante leer sus variables de entorno. Con la clave compartida llama directamente al servicio de pagos y consulta cuentas bancarias de clientes. Al revisar los logs, el equipo descubre también que el servicio de notificaciones registraba los tokens de usuario completos, y que esos tokens podían reutilizarse desde cualquier máquina durante su hora de validez. Marcos necesita que cada servicio tenga su propia identidad y que un token robado sirva para lo mínimo.

## El concepto

**Identidad de cargas de trabajo.** Cada servicio debe tener una identidad propia, emitida y rotada automáticamente por la plataforma, en lugar de secretos compartidos. Ejemplos: los *service accounts* de Kubernetes con tokens proyectados de vida corta y audiencia concreta, la identidad de cargas de trabajo de los proveedores cloud o **SPIFFE/SPIRE**, el estándar de la CNCF que asigna a cada carga de trabajo un identificador verificable como `spiffe://seguros/ns/pagos/sa/api`.

**mTLS entre servicios.** Con TLS mutuo, ambos extremos presentan un certificado: el servidor sabe qué servicio le llama, no solo que la conexión está cifrada. Las mallas de servicios automatizan la emisión y la rotación de esos certificados, y permiten una política del tipo «solo `pasarela` y `polizas` pueden llamar a `pagos`».

**Tokens para máquinas.** Cuando un servicio llama a una API por su cuenta, sin usuario detrás, usa el flujo **client credentials** de OAuth: se autentica ante el servidor de autorización y recibe un token con la **audiencia** (`aud`) y los **permisos** (`scope`) justos para esa API.

**Token exchange para propagar al usuario.** Cuando la llamada se hace en nombre de un usuario, reenviar su token original amplía el riesgo: vale para todo. Con el **intercambio de tokens** (RFC 8693), el servicio entrega el token del usuario y recibe otro nuevo, más limitado: otra audiencia, menos permisos, vida más corta y un *claim* `act` que indica qué servicio actúa en nombre del usuario.

| Patrón | Cuándo usarlo | Riesgo si se roba el token |
|---|---|---|
| Clave de API compartida | Nunca entre servicios internos | Acceso a todo lo que la acepte |
| Reenviar el token del usuario | Solo si el destino es la audiencia prevista | Vale para todos los servicios que lo acepten |
| Token intercambiado | Llamadas en nombre del usuario | Limitado a un servicio, unos permisos y minutos |
| Client credentials | Llamadas propias del servicio | Limitado a la audiencia y los permisos concedidos |

**Tokens ligados al emisor.** Un token *bearer* lo puede usar cualquiera que lo tenga. Los tokens **ligados** solo funcionan si quien los presenta demuestra poseer una clave: con **mTLS** (RFC 8705), el token se asocia al certificado del cliente; con **DPoP** (RFC 9449), el cliente firma una prueba en cada petición con su clave privada. Un token copiado de un log no sirve sin esa clave.

## Ejemplo trabajado

Marcos plantea la migración en tres pasos.

**Identidades y mTLS.** Despliega una malla de servicios que da a cada uno de los 25 servicios una identidad SPIFFE con certificados que rotan cada pocas horas. Sustituye la clave compartida por una política de autorización que enumera las 41 llamadas permitidas entre servicios; cualquier otra se rechaza. Si el servicio de documentos vuelve a verse comprometido, ya no puede llamar a pagos: no está en la lista.

**Tokens delegados.** La pasarela deja de reenviar el token del usuario. Para cada llamada interna, lo intercambia por uno con `aud` del servicio destino, solo los `scope` necesarios (por ejemplo, `policies:read`) y 5 minutos de vida, con el *claim* `act` identificando a la pasarela. El servicio de pagos solo acepta tokens cuya audiencia sea él mismo.

**Integración con el banco socio.** Para la API de pagos externa, que acepta tokens de acceso, Marcos usa client credentials con DPoP: cada petición lleva una prueba firmada, de modo que un token filtrado no puede usarse desde otra máquina.

Por último, el equipo corrige el registro: los logs guardan solo el identificador del token, nunca el token completo. Tras la migración, una prueba de intrusión interna confirma que comprometer un servicio ya no da acceso a los demás.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Una clave de API compartida por todos | Un servicio comprometido los compromete todos | Identidad propia por servicio |
| Reenviar el token del usuario a todo | Un token vale para todos los servicios | Token exchange con audiencia y permisos reducidos |
| No validar la audiencia | Se aceptan tokens emitidos para otros | Comprobar `aud` en cada servicio |
| Tokens *bearer* de larga vida | Reutilizables desde cualquier sitio | Vida corta y tokens ligados con mTLS o DPoP |
| Registrar tokens completos | Robo de credenciales desde los logs | Registrar solo identificadores |

## Criterio profesional

Aplica dentro de tu red la misma desconfianza que fuera. Estar en la red interna no prueba nada: cada llamada debe autenticar al servicio que la hace y autorizar lo que pide.

Diseña los tokens para que valgan lo menos posible: una audiencia, pocos permisos, pocos minutos y, cuando el riesgo lo justifique, ligados a una clave. Así, el día que uno se filtre, el daño se limita a un servicio, un conjunto de permisos y una ventana corta.

Automatiza la identidad. Los secretos que alguien tiene que crear, copiar y rotar a mano acaban compartidos y caducados. Las identidades emitidas por la plataforma rotan solas y desaparecen con el servicio.

## Checklist

- [ ] Cada servicio tiene su propia identidad emitida y rotada por la plataforma.
- [ ] Las llamadas entre servicios usan mTLS y una lista de llamadas permitidas.
- [ ] Las llamadas en nombre del usuario usan token exchange con audiencia y permisos reducidos.
- [ ] Todos los servicios validan `aud`, `scope` y caducidad.
- [ ] Los tokens sensibles están ligados al emisor y los logs no guardan tokens completos.

:::callout[Idea clave]{type="key"}
Da a cada servicio su propia identidad con mTLS, sustituye las claves compartidas por permisos explícitos entre servicios, intercambia el token del usuario por uno limitado a un destino y unos minutos, y liga los tokens sensibles a una clave para que copiarlos no baste.
:::
