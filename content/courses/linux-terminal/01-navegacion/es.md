---
title: Navegar y gestionar archivos
slug: navegar-y-gestionar-archivos
objective: Usar los comandos básicos de la terminal para moverte por el sistema de archivos y crear, copiar, mover y borrar con seguridad.
minutes: 50
---

## Situación real

Te acaban de dar acceso al servidor donde corre la API de la empresa. No hay escritorio ni explorador de archivos: solo una línea de comandos parpadeando. Tu primera tarea parece sencilla: localizar el archivo de configuración de nginx, hacer una copia de seguridad, cambiar una línea y limpiar los logs de más de un mes que están llenando el disco. Un compañero te advierte de que el año pasado alguien ejecutó un borrado con un comodín en la carpeta equivocada y hubo que restaurar el servidor desde una copia. Necesitas moverte con soltura y, sobre todo, sin romper nada.

## El concepto

**Por qué la terminal.** La inmensa mayoría de los servidores, contenedores y entornos de integración continua funcionan con Linux sin interfaz gráfica. La terminal es la forma de trabajar en ellos, y además permite repetir, automatizar y documentar cada paso. Hoy, distribuciones como Ubuntu 26.04 LTS usan incluso versiones reescritas en Rust de herramientas básicas, pero los comandos y sus opciones siguen siendo los mismos.

**El sistema de archivos es un árbol.** Todo cuelga de la raíz `/`. Las carpetas más importantes siguen una convención compartida por casi todas las distribuciones:

| Ruta | Contenido |
|---|---|
| `/etc` | Configuración del sistema y de los servicios (nginx, ssh) |
| `/var/log` | Logs del sistema y de las aplicaciones |
| `/home/usuario` | Archivos personales; `~` es un atajo a tu carpeta |
| `/tmp` | Archivos temporales, que se pueden borrar al reiniciar |
| `/usr/bin` | Programas instalados |

**Rutas absolutas y relativas.** Una ruta que empieza por `/` es **absoluta** y funciona desde cualquier sitio. Sin barra inicial es **relativa** a la carpeta en la que estás. El punto `.` es la carpeta actual y `..` la superior, así que desde `/home/ana/proyectos/api`, `cd ../..` te lleva a `/home/ana`. `pwd` te dice dónde estás, `cd` te mueve y `cd -` te devuelve a la carpeta anterior.

**Ver lo que hay.** `ls` lista; `ls -lah` muestra el formato largo con permisos, dueño y tamaño legible, e incluye los archivos ocultos, los que empiezan por punto, como `.env.example`. Para leer: `cat` vuelca un archivo pequeño, `less` pagina uno grande y permite buscar con `/`, `head -n 20` y `tail -n 20` muestran el principio o el final, y `tail -f` sigue en vivo las líneas nuevas de un log.

**Crear, copiar, mover y borrar.** `mkdir -p a/b/c` crea toda la cadena de carpetas aunque no existan. `touch` crea un archivo vacío. `cp origen destino` copia; con `-r` copia carpetas y con `-a` conserva además permisos y fechas. `mv` mueve y también renombra. `rm` borra **sin papelera**: lo borrado no se recupera desde la terminal. `rm -r` borra carpetas enteras.

**Buscar.** `find` localiza archivos por nombre, tipo, tamaño o fecha: `find /var/app -name "*.log" -mtime +30` lista los logs modificados hace más de 30 días. Añadir `-delete` al mismo comando los borra, por lo que conviene ejecutarlo primero sin esa opción.

**Comodines.** El shell expande `*`, `?` y `[...]` **antes** de ejecutar el comando: `rm *.log` se convierte en `rm a.log b.log`. Por eso, ante cualquier borrado, el hábito profesional es lanzar antes `ls` con el mismo patrón.

**Ayuda integrada.** `man comando` abre el manual, `comando --help` da un resumen y herramientas como `tldr` muestran ejemplos prácticos. El tabulador autocompleta rutas y nombres, y Ctrl+R busca en el historial de comandos.

## Ejemplo trabajado

La tarea del primer día, paso a paso:

1. `pwd` confirma que empiezas en `/home/ana`. `cd /etc/nginx` te lleva a la configuración y `ls -lah` muestra `nginx.conf`.
2. Copia de seguridad antes de tocar nada: `sudo cp -a nginx.conf nginx.conf.bak`. La opción `-a` conserva dueño, permisos y fecha.
3. Tras editar la línea, `sudo nginx -t` valida la sintaxis y solo si es correcta se aplica con `sudo systemctl reload nginx`. Si algo falla, la copia permite volver atrás en segundos.
4. Limpieza de logs: `cd /var/app/logs`, `pwd` para confirmar la carpeta y `find . -name "*.log" -mtime +30` para ver la lista exacta de lo que se borraría.
5. Revisada la lista, el mismo comando con `-delete` hace el borrado. Un último `ls -lah` y `df -h` confirman el resultado.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Hábito correcto |
|---|---|---|
| Borrar con comodines sin revisar | Se borran archivos de otra carpeta | `pwd` y `ls` con el mismo patrón antes de `rm` |
| Creer que `rm` usa papelera | Pérdida definitiva de datos | Copias de seguridad y revisión previa |
| Editar configuración sin copia | No hay forma rápida de volver atrás | `cp -a archivo archivo.bak` antes de editar |
| Abrir un log enorme con `cat` o un editor | Terminal bloqueada o memoria agotada | `less`, `head`, `tail` |
| Confundir rutas relativas y absolutas | El comando actúa en la carpeta equivocada | Usar rutas absolutas en operaciones delicadas |
| `cp` sin `-r` para carpetas | El comando falla o copia a medias | `cp -r` o `cp -a` |

## Criterio profesional

Antes de cualquier operación destructiva, comprueba dónde estás y qué vas a tocar. Dos segundos con `pwd` y `ls` evitan horas de restauración.

En scripts y operaciones delicadas, prefiere rutas absolutas: no dependen de la carpeta desde la que se ejecuten. Y nunca ejecutes como superusuario lo que puedes hacer con tu usuario: `sudo` amplifica también los errores.

Aprende a leer la documentación local. En un servidor sin internet, `man` y `--help` son tu única referencia, y entender las opciones de un comando antes de usarlo es más rápido que deshacer sus efectos.

## Checklist

- Sé en qué carpeta estoy (`pwd`) antes de crear, mover o borrar.
- Distingo rutas absolutas de relativas y uso `.`, `..` y `~`.
- Uso `ls -lah` para ver permisos, tamaños y archivos ocultos.
- Leo logs grandes con `less`, `head` o `tail -f`.
- Hago copia con `cp -a` antes de editar configuración.
- Pruebo cada comodín con `ls` antes de usarlo en `rm`.
- Ejecuto `find` sin `-delete` antes de borrar con él.
- Consulto `man` o `--help` ante un comando desconocido.

:::callout[Idea clave]{type="key"}
En la terminal no hay papelera ni botón de deshacer. Comprueba dónde estás, mira lo que vas a tocar, haz copia antes de editar y prueba cada patrón antes de borrar.
:::
