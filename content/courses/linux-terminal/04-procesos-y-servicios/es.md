---
title: Procesos, servicios y recursos del sistema
slug: procesos-servicios-y-recursos
objective: Diagnosticar procesos y recursos con top, ps, ss y journalctl, y gestionar servicios y señales con systemctl y kill de forma segura.
minutes: 50
---

## Situación real

Son las 9:00 del lunes y la API tarda 8 segundos en responder. El canal de incidencias se llena de mensajes y alguien propone reiniciar el servidor «por si acaso». Un reinicio a ciegas borraría las pistas y, si la causa es un proceso que vuelve a arrancar o un disco lleno, el problema volvería en minutos. Además, la semana pasada el servicio no volvió a arrancar tras un reinicio programado porque nadie lo había habilitado. Te piden encontrar la causa con datos y gestionar los servicios correctamente.

## El concepto

**Procesos y PID.** Cada programa en ejecución es un proceso con un identificador numérico (PID), un usuario dueño y un consumo de CPU y memoria. `ps aux` muestra una foto de todos los procesos; `pgrep -a nombre` busca por nombre; `top` (o `htop`) muestra en tiempo real los que más consumen, ordenados por CPU (`P`) o memoria (`M`).

**Carga y recursos.** `uptime` muestra la **carga media** de 1, 5 y 15 minutos: el número de procesos ejecutándose o esperando CPU o disco. Se interpreta en relación con los núcleos (`nproc`): una carga de 12 en 4 núcleos significa que hay unas tres veces más trabajo del que se puede atender. `free -h` muestra la memoria (la columna «available» es la que importa), `df -h` el espacio de cada sistema de archivos y `du -sh carpeta` lo que ocupa una carpeta. Cuando la memoria se agota, el **OOM killer** del kernel mata procesos y lo registra en `journalctl -k`.

**Señales.** `kill` envía señales a un proceso. Sin opciones envía **SIGTERM (15)**, que le pide terminar y le permite cerrar conexiones y guardar estado. **SIGKILL (9)**, con `kill -9`, lo mata sin posibilidad de limpiar y es el último recurso, porque puede dejar archivos corruptos o bloqueos. Ctrl+C envía **SIGINT (2)** al proceso en primer plano y Ctrl+Z lo **suspende**; `fg` y `bg` lo reanudan en primer o segundo plano.

**Trabajos que sobreviven a la sesión.** Un proceso lanzado desde SSH muere al cerrarse la conexión. Para tareas largas se usa `tmux` o `screen`, que mantienen la sesión y permiten volver a ella, o se convierte la tarea en un servicio de systemd.

**systemd y systemctl.** En la mayoría de distribuciones actuales, systemd arranca y supervisa los servicios. `systemctl status api` muestra si está activo, desde cuándo, su PID y sus últimas líneas de log. `start`, `stop` y `restart` actúan ahora; `reload` recarga la configuración sin cortar conexiones si el servicio lo admite. `enable` hace que arranque al iniciar el sistema, y `enable --now` arranca y habilita a la vez. Arrancar y habilitar son cosas distintas: olvidar `enable` es la causa clásica de un servicio que no vuelve tras un reinicio.

**journalctl.** Los logs de los servicios se consultan con `journalctl -u api`; `--since "1 hour ago"` acota el tiempo, `-p err` filtra por prioridad y `-f` sigue los mensajes nuevos. `journalctl --disk-usage` muestra cuánto ocupa el journal.

**Puertos.** `ss -tlnp` lista los puertos TCP en escucha con el proceso dueño (sustituye al antiguo `netstat`). Es la forma de resolver un «Address already in use».

## Ejemplo trabajado

Diagnóstico de la API lenta:

1. `uptime` muestra una carga de 11,8 en un servidor de 4 núcleos: está saturado.
2. `top`, ordenado por CPU, muestra un proceso `python report.py` al 390 % de CPU, lanzado por un usuario de analítica: un informe pesado ejecutándose en el servidor de producción.
3. `free -h` y `df -h` descartan falta de memoria y de disco. `journalctl -u api --since "1 hour ago" -p warning` muestra timeouts a partir de las 8:52, justo cuando empezó el informe.
4. Se avisa a la persona responsable del informe y se detiene con `kill 28311` (SIGTERM). Tras unos segundos, `pgrep -a report` confirma que ha terminado; no hace falta `kill -9`.
5. La carga baja a 1,2 en dos minutos y las respuestas vuelven a 120 ms.
6. Para la semana anterior: `systemctl is-enabled api` devuelve `disabled`; `sudo systemctl enable api` lo corrige y el siguiente reinicio programado se prueba en preproducción.

Acción de seguimiento: los informes pesados se moverán a un servidor de analítica o se programarán fuera del horario de mayor uso.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| Reiniciar sin mirar | Se pierden las pistas y la causa vuelve | `uptime`, `top`, `free`, `df` y `journalctl` antes |
| Empezar con `kill -9` | Datos corruptos o bloqueos | SIGTERM, esperar y solo después SIGKILL |
| `start` sin `enable` | El servicio no vuelve tras reiniciar | `enable --now` |
| Tareas largas lanzadas en la sesión SSH | Mueren si se corta la conexión | `tmux`, `screen` o un servicio |
| Leer la carga sin mirar los núcleos | Conclusiones erróneas | Comparar con `nproc` |
| Confundir memoria «free» y «available» | Falsas alarmas de memoria | Mirar «available» |

## Criterio profesional

Ante un servidor lento, ve de lo general a lo particular: carga, procesos, memoria, disco y logs. Cada paso descarta hipótesis y te da evidencias que podrás poner en el informe del incidente.

Actúa con la herramienta menos destructiva que resuelva el problema: `reload` antes que `restart`, `restart` de un servicio antes que reiniciar la máquina, SIGTERM antes que SIGKILL. Cada escalón tiene más riesgo y menos información.

Convierte lo que encuentres en prevención: alertas de carga, memoria y disco, límites de recursos para los servicios y una política sobre qué se puede ejecutar en producción.

## Checklist

- Encuentro procesos con `ps aux`, `pgrep -a` y `top`.
- Interpreto la carga media comparándola con el número de núcleos.
- Reviso memoria con `free -h` y disco con `df -h` y `du -sh`.
- Detengo procesos con SIGTERM y solo uso SIGKILL como último recurso.
- Sé la diferencia entre `start`, `restart`, `reload` y `enable`.
- Consulto logs con `journalctl -u`, `--since`, `-p` y `-f`.
- Encuentro qué proceso ocupa un puerto con `ss -tlnp`.
- Lanzo tareas largas dentro de `tmux` o como servicio.

:::callout[Idea clave]{type="key"}
Primero evidencias, después acción: carga, procesos, memoria, disco y logs. Detén con SIGTERM antes que con SIGKILL, recarga antes de reiniciar y recuerda que arrancar un servicio no es lo mismo que habilitarlo.
:::
