---
title: Scripts de Bash y tareas programadas con cron
slug: scripts-de-bash-y-cron
objective: Escribir scripts de Bash robustos y programarlos con cron o temporizadores de systemd, validando las expresiones antes de desplegarlas.
minutes: 50
---

## Situación real

El lunes por la mañana, el equipo descubre que las copias de seguridad de la base de datos no se hicieron el sábado ni el domingo. El script existía y funcionaba al ejecutarlo a mano, pero la línea del `crontab` era `0 3 * * 1-5`: de lunes a viernes. Además, el jueves anterior el script había fallado a mitad sin que nadie se enterara, porque un comando intermedio devolvió error y el resto siguió ejecutándose como si nada. Te piden dejar las tareas programadas del servidor fiables, comprobables y documentadas.

## El concepto

**Un script de Bash es una lista de comandos con memoria.** Empieza con la línea `#!/usr/bin/env bash` (el *shebang*), que indica con qué intérprete se ejecuta, y necesita permiso de ejecución (`chmod 750 backup.sh`). Dentro se usan variables (`destino="/backups"`), argumentos (`$1`, `$2`), condiciones (`if [[ -f "$archivo" ]]; then ... fi`), bucles (`for db in ventas usuarios; do ... done`) y funciones.

**El modo estricto.** Por defecto, Bash sigue ejecutando aunque un comando falle. La línea `set -euo pipefail` al principio cambia eso: `-e` detiene el script ante el primer error, `-u` falla si se usa una variable no definida (evitando que `rm -rf "$DIR/"` se convierta en `rm -rf /`) y `-o pipefail` hace que una tubería falle si falla cualquiera de sus piezas.

**Comillas siempre.** Una variable sin comillas se divide por espacios y expande comodines: si un archivo se llama `informe final.csv`, `rm $archivo` intenta borrar dos archivos. Escribe `"$archivo"`. La herramienta **ShellCheck** detecta este y muchos otros errores comunes y conviene pasarla a todo script antes de desplegarlo.

**Códigos de salida.** Cada comando devuelve 0 si tuvo éxito y otro número si no; `$?` guarda el último. Un script debe terminar con un código que refleje el resultado, para que cron, systemd o la integración continua sepan si falló.

**cron.** El servicio cron ejecuta comandos según una expresión de cinco campos: **minuto** (0–59), **hora** (0–23), **día del mes** (1–31), **mes** (1–12) y **día de la semana** (0–7, donde 0 y 7 son domingo). Cada campo admite `*` (todos), números, listas (`1,15`), rangos (`1-5`) y pasos (`*/15`, `9-17/2`). Ejemplos: `*/15 * * * *` cada 15 minutos; `0 3 * * *` todos los días a las 3:00; `30 2 1 * *` el día 1 de cada mes a las 2:30. Las tareas de cada usuario se editan con `crontab -e` y se listan con `crontab -l`.

**Las trampas de cron.** La más conocida: si el día del mes **y** el día de la semana están restringidos (ninguno es `*`), la tarea se ejecuta cuando coincide **cualquiera** de los dos, no ambos. `30 2 1 * 0` se ejecuta el día 1 de cada mes **y** todos los domingos. Además, cron arranca con un entorno mínimo: `PATH` reducido, sin tus variables y en tu carpeta personal. Por eso los scripts deben usar rutas absolutas y redirigir su salida a un log (`>> /var/log/backup.log 2>&1`); si no, los errores se pierden.

**Temporizadores de systemd.** En distribuciones con systemd, un *timer* es una alternativa más observable: la expresión `OnCalendar=Mon..Fri 03:00` se valida con `systemd-analyze calendar`, la salida queda en `journalctl -u backup`, `Persistent=true` ejecuta las tareas perdidas si el servidor estaba apagado y `systemctl list-timers` muestra la próxima ejecución.

**Evitar solapes e idempotencia.** Si una ejecución tarda más que el intervalo, dos copias pueden pisarse. `flock -n /tmp/backup.lock script.sh` impide que se ejecute una segunda instancia. Y un buen script es idempotente: ejecutarlo dos veces deja el mismo resultado que una.

## Ejemplo trabajado

Reparación de las copias de seguridad:

1. **Script:** se añade `set -euo pipefail`, se ponen comillas en todas las variables, se usan rutas absolutas (`/usr/bin/pg_dump`) y el nombre del archivo lleva la fecha (`ventas-$(date +%F).sql.gz`). Al final, se borran las copias de más de 14 días con `find /backups -name "*.sql.gz" -mtime +14 -delete`.
2. **Revisión:** `shellcheck backup.sh` señala una variable sin comillas, que se corrige.
3. **Expresión:** se quiere una copia diaria a las 3:00, así que `0 3 * * 1-5` pasa a `0 3 * * *`. Antes de desplegarla, se comprueba que coincide con un sábado a las 3:00 y no con un sábado a las 4:00.
4. **Línea final del crontab:** `0 3 * * * flock -n /tmp/backup.lock /opt/scripts/backup.sh >> /var/log/backup.log 2>&1`.
5. **Vigilancia:** el script envía una señal a un servicio de monitorización al terminar con éxito; si no llega en 26 horas, salta una alerta. Así un fallo silencioso deja de ser silencioso.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| Script sin `set -euo pipefail` | Sigue ejecutándose tras un error | Modo estricto al principio |
| Variables sin comillas | Fallos con espacios y borrados inesperados | `"$variable"` y ShellCheck |
| Rutas relativas en tareas de cron | «command not found» por el `PATH` mínimo | Rutas absolutas |
| Salida sin redirigir | Errores invisibles | `>> log 2>&1` |
| Restringir día del mes y de la semana a la vez | Se ejecuta más veces de lo esperado | Restringir solo uno o usar un timer |
| Sin bloqueo en tareas largas | Ejecuciones solapadas | `flock` |
| Sin alerta de éxito | Nadie nota que dejó de ejecutarse | Señal de vida y alerta por ausencia |

## Criterio profesional

Trata los scripts de producción como código: en un repositorio, revisados, con ShellCheck en la integración continua y con un comentario que explique qué hacen y quién los mantiene.

Valida cada expresión de programación antes de desplegarla, con una herramienta o comprobando momentos concretos, y documenta en lenguaje natural cuándo se ejecuta («todos los días a las 3:00 UTC»). Indica siempre la zona horaria: un cambio de horario puede hacer que una tarea se salte o se repita.

Cuando un script crece más allá de unas decenas de líneas, maneja estructuras de datos o necesita pruebas, considera pasarlo a Python u otro lenguaje. Bash es excelente para encadenar comandos, no para lógica compleja.

## Checklist

- Los scripts empiezan con *shebang* y `set -euo pipefail`.
- Todas las variables van entre comillas y el script pasa ShellCheck.
- El script devuelve un código de salida que refleja el resultado.
- La expresión cron está validada y documentada en lenguaje natural, con su zona horaria.
- Las tareas usan rutas absolutas y redirigen su salida a un log.
- No se restringen a la vez el día del mes y el de la semana sin querer.
- Las tareas largas usan `flock` para no solaparse.
- Hay una alerta si la tarea deja de ejecutarse.

:::callout[Idea clave]{type="key"}
Una tarea programada fiable combina un script estricto (`set -euo pipefail`, comillas, rutas absolutas), una expresión validada antes de desplegarla y una alerta que avise cuando no se ejecuta. Lo que falla en silencio, falla dos veces.
:::
