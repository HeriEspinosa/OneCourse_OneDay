---
title: Cadena de suministro npm y modelo de permisos de Node.js
slug: cadena-de-suministro-y-permisos
objective: Evaluar el riesgo de las dependencias npm y aplicar lockfiles, cuarentenas de versiones y el modelo de permisos de Node.js.
minutes: 50
---

## Situación real

Sofía es responsable técnica de una fintech con doce servicios en Node.js. Un martes a las 9:00 recibe una alerta de su proveedor de seguridad: una versión de parche de una dependencia transitiva, publicada seis horas antes, contiene un script `postinstall` que lee `~/.npmrc`, las variables de entorno y los archivos de credenciales de la nube, los envía a un servidor externo y, con los tokens robados, publica versiones infectadas de otros paquetes. Es el mismo patrón de gusano que el ecosistema sufrió con Shai-Hulud en 2025 y con la campaña Mini Shai-Hulud, que en mayo de 2026 comprometió paquetes de TanStack.

Ninguno de sus servicios depende directamente de ese paquete, pero tres lo incluyen a través de otras librerías. Sofía necesita responder rápido a tres preguntas: ¿qué servicios instalaron esa versión?, ¿llegó a ejecutarse el script en CI o en producción?, ¿qué credenciales pudo leer? Y, sobre todo, ¿qué debe cambiar para que la próxima vez la respuesta sea «ninguno» en lugar de «no lo sabemos»?

## El concepto

Un servicio Node.js típico ejecuta más código de terceros que propio: cientos de paquetes transitivos, cada uno con mantenedores, tokens de publicación y scripts de instalación. La **cadena de suministro** es todo ese camino, desde el repositorio del mantenedor hasta el contenedor en producción, y cada eslabón es una superficie de ataque. La defensa se organiza en capas:

| Capa | Control | Qué evita |
|---|---|---|
| Resolución reproducible | Lockfile versionado e instalación congelada (`pnpm install --frozen-lockfile`, `npm ci`) | Que CI instale versiones distintas a las revisadas |
| Cuarentena de versiones | `minimumReleaseAge` en pnpm (en minutos; pnpm 11 activa 1 día por defecto) o `min-release-age` en npm (en días) | Instalar una versión maliciosa antes de que se detecte |
| Scripts de instalación | Desde pnpm 10, las dependencias no ejecutan scripts de ciclo de vida salvo las autorizadas explícitamente | Que un `postinstall` robe credenciales |
| Publicación confiable | *Trusted publishing* con OIDC, procedencia firmada y publicación escalonada con 2FA | Que un token robado publique versiones falsas |
| Análisis continuo | `pnpm audit`, SBOM con `npm sbom`, alertas de Socket o Snyk | Vulnerabilidades conocidas sin parchear |
| Ejecución con mínimo privilegio | Modelo de permisos de Node.js y contenedores sin root | Que código comprometido lea o envíe lo que quiera |

El **modelo de permisos** de Node.js se activa con `--permission` y, a partir de ahí, el proceso no puede leer ni escribir el sistema de archivos, crear procesos hijos, lanzar workers, cargar addons nativos ni abrir red salvo lo que concedas: `--allow-fs-read`, `--allow-fs-write`, `--allow-child-process`, `--allow-worker`, `--allow-addons` y, desde Node.js 25, `--allow-net`. En tiempo de ejecución puedes consultar `process.permission.has('fs.read', '/app')`. La documentación oficial insiste en un matiz importante: no es una frontera de seguridad frente a código malicioso, sino una capa de defensa en profundidad que reduce el daño de un error o de una dependencia comprometida.

La cuarentena de versiones funciona porque la mayoría de los paquetes maliciosos se detectan y retiran en horas o pocos días. Una ventana de 7 días (`minimumReleaseAge: 10080`) es la recomendación más extendida; a cambio, cuando un parche de seguridad urgente sale, lo excluyes de la cuarentena de forma explícita y documentada.

## Ejemplo trabajado

Sofía empieza por el inventario. Como los doce repositorios tienen lockfile versionado, una búsqueda de la versión afectada en todos los `pnpm-lock.yaml` responde la primera pregunta en diez minutos: tres servicios la referencian, pero solo uno la instaló, el único que en CI usaba `pnpm install` sin `--frozen-lockfile` y había resuelto una versión nueva esa mañana. Los otros dos tenían `minimumReleaseAge: 10080` y jamás habrían aceptado una versión de seis horas.

En el servicio afectado, el script no llegó a ejecutarse: pnpm bloqueó el `postinstall` porque el paquete no estaba en la lista de dependencias autorizadas a ejecutar scripts. Aun así, Sofía aplica el protocolo completo: rota los secretos que el job de CI tenía en el entorno, comprueba que la publicación de sus propios paquetes usa *trusted publishing* con OIDC (sin tokens de larga duración que robar) y fija el lockfile a la versión anterior.

Después endurece la ejecución. El servicio de pagos arranca ahora así:

```bash
node --permission \
  --allow-fs-read=/app \
  --allow-fs-write=/tmp \
  --allow-net=api.payments.internal,db.internal \
  dist/server.js
```

Si una dependencia comprometida intentara leer `/root/.aws` o conectarse a un dominio desconocido, el proceso lanzaría un error `ERR_ACCESS_DENIED` que la telemetría convierte en alerta. Por último, añade al pipeline la generación de un SBOM por build y una regla que rompe el pipeline ante vulnerabilidades altas o críticas.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| Ignorar o no versionar el lockfile | Cada build instala un árbol de dependencias distinto | Lockfile en el repositorio e instalación congelada en CI |
| Permitir scripts de instalación a cualquier dependencia | Un `postinstall` malicioso roba credenciales | Lista explícita de paquetes autorizados a ejecutar scripts |
| Actualizar al instante a cada versión nueva | Mayor exposición a versiones maliciosas recién publicadas | Cuarentena de 1 a 7 días con excepciones documentadas |
| Publicar paquetes con tokens de larga duración | Un token robado publica versiones infectadas | *Trusted publishing* con OIDC y procedencia |
| Tratar `--permission` como un sandbox | Falsa sensación de seguridad ante código malicioso | Usarlo como defensa en profundidad junto a contenedores sin root |
| Secretos de producción disponibles durante `install` | Cualquier script los puede leer | Instalar sin secretos y montarlos solo en tiempo de ejecución |

## Criterio profesional

Cada dependencia es una decisión de confianza que tomas en nombre de tus usuarios. Antes de añadir un paquete, pregúntate si el problema que resuelve justifica su árbol transitivo, quién lo mantiene y con qué frecuencia publica. Muchas utilidades pequeñas se sustituyen hoy por APIs nativas de Node.js: `fetch`, `node:test`, `util.parseArgs`, `Temporal` o el *type stripping* integrado.

Diseña asumiendo que alguna dependencia se verá comprometida. La pregunta profesional no es «¿cómo evito todos los ataques?», sino «¿cuánto daño puede hacer un paquete malicioso aquí y cuánto tardo en saberlo?». Lockfiles, cuarentenas, scripts bloqueados y permisos mínimos reducen ese daño; el SBOM y las alertas reducen el tiempo de respuesta.

Equilibra seguridad y velocidad con reglas explícitas: una cuarentena por defecto, un procedimiento documentado para parches urgentes y revisiones periódicas de dependencias que nadie usa. La seguridad que depende de la memoria de una persona falla el día que esa persona está de vacaciones.

## Checklist

- [ ] Todos los repositorios versionan el lockfile y CI instala en modo congelado.
- [ ] Tengo configurada una cuarentena de versiones con excepciones documentadas.
- [ ] Solo las dependencias autorizadas pueden ejecutar scripts de instalación.
- [ ] Mis paquetes se publican con *trusted publishing* y sin tokens de larga duración.
- [ ] Los servicios críticos arrancan con `--permission` y permisos mínimos.

:::callout[Idea clave]{type="key"}
Asume que alguna dependencia se verá comprometida y limita el daño por capas: lockfile congelado, cuarentena de versiones, scripts bloqueados, publicación con OIDC y un proceso que solo puede tocar lo que necesita.
:::
