---
title: Permisos y chmod
slug: permisos-y-chmod
objective: Convertir permisos entre notación simbólica y octal, y asignarlos con chmod aplicando el mínimo privilegio.
minutes: 50
---

## Situación real

El script de despliegue falla con `Permission denied` y un compañero propone la solución rápida de siempre: `chmod -R 777` sobre toda la carpeta de la aplicación. Unas semanas antes, una auditoría de seguridad encontró que el archivo `.env` con las claves de la base de datos se podía leer desde cualquier usuario del servidor, y que una clave privada SSH tenía permisos tan abiertos que el propio cliente SSH se negaba a usarla. Te piden entender el modelo de permisos, resolver el fallo sin abrir agujeros y dejar una política clara para el equipo.

## El concepto

**Dueño, grupo y otros.** Cada archivo en Linux tiene un **dueño**, un **grupo** y permisos para tres clases de usuarios. `ls -l` los muestra al principio de cada línea, por ejemplo `-rwxr-x---  deploy  www-data  deploy.sh`. El primer carácter es el tipo: `-` para archivo, `d` para directorio y `l` para enlace simbólico. Los nueve siguientes son tres bloques de `rwx`: el primero para el dueño (**u**ser), el segundo para el grupo (**g**roup) y el tercero para el resto (**o**thers). En el ejemplo, el dueño `deploy` puede leer, escribir y ejecutar; el grupo `www-data` puede leer y ejecutar; y nadie más puede hacer nada.

**Qué significa cada letra.** En un archivo, `r` permite leer, `w` modificar y `x` ejecutarlo como programa. En un **directorio** cambian de sentido: `r` permite listar su contenido, `w` crear, renombrar o borrar archivos dentro y `x` entrar en él y acceder a sus archivos. Por eso un directorio sin `x` no se puede atravesar aunque se vea su nombre.

**Notación octal.** Cada permiso vale un número: **r = 4**, **w = 2** y **x = 1**; un guion vale 0. Se suman por bloque: `rwx` = 7, `r-x` = 5, `r--` = 4 y `---` = 0. Así, `rwxr-x---` es **750**. Los valores que más se usan:

| Octal | Simbólico | Uso típico |
|---|---|---|
| `644` | `rw-r--r--` | Archivos normales: el dueño edita, el resto lee |
| `640` | `rw-r-----` | Configuración que lee un grupo de servicio |
| `600` | `rw-------` | Claves privadas SSH y archivos `.env` |
| `755` | `rwxr-xr-x` | Scripts y directorios públicos |
| `700` | `rwx------` | El directorio `~/.ssh` |

**chmod y chown.** `chmod` cambia permisos de dos formas. En octal fija los tres bloques a la vez: `chmod 600 ~/.ssh/id_ed25519`. En simbólico añade o quita permisos concretos: `chmod u+x deploy.sh` añade ejecución al dueño y `chmod go-w config.yaml` quita escritura al grupo y a otros. `chown` cambia dueño y grupo, y necesita `sudo`: `sudo chown deploy:www-data app/`. Con `-R`, ambos actúan de forma recursiva, algo que conviene usar con cuidado porque aplica lo mismo a archivos y directorios.

**Mínimo privilegio.** Cada usuario o proceso debe tener solo los permisos que necesita. `chmod 777` da escritura a **cualquier** usuario o proceso del sistema: si un servicio es comprometido, puede modificar tus scripts o leer tus secretos. SSH aplica esta regla por sí mismo: rechaza una clave privada que puedan leer otros usuarios.

**sudo.** Ejecuta un comando con privilegios de administración y deja registro de quién lo hizo. En Ubuntu 26.04 LTS, `sudo` es por defecto sudo-rs, una reimplementación en Rust con el mismo uso. La regla no cambia: úsalo solo para lo que de verdad lo requiere.

## Ejemplo trabajado

El fallo: `bash: ./deploy.sh: Permission denied`. En lugar de probar comandos al azar:

1. **¿Quién soy?** `whoami` devuelve `ana`; `id` muestra que pertenece al grupo `deploy`.
2. **¿Qué permisos tiene?** `ls -l deploy.sh` muestra `-rw-r--r-- deploy deploy`: nadie tiene `x`. El archivo es legible, pero no ejecutable.
3. **¿Qué necesita?** Que el dueño y el grupo puedan ejecutarlo, y que el resto no pueda modificarlo. Eso es `rwxr-x---`, es decir, 750: `chmod 750 deploy.sh`.
4. **¿Y la carpeta?** Si el fallo persistiera, se revisa con `ls -ld` que los directorios de la ruta tengan `x` para el grupo, porque sin ella no se puede llegar al archivo.
5. **El `.env`:** `sudo chown app:app .env` y `chmod 600 .env`, para que solo el usuario con el que corre la aplicación pueda leer los secretos.
6. **La clave SSH:** `chmod 700 ~/.ssh` y `chmod 600 ~/.ssh/id_ed25519`.

## Errores frecuentes y antipatrones

| Error | Riesgo | Corrección |
|---|---|---|
| `chmod -R 777` para «arreglar» un fallo | Cualquier proceso puede modificar o leer todo | Averiguar qué usuario lo necesita y dar solo eso |
| `.env` o claves con `644` | Cualquier usuario del servidor lee los secretos | `600` y dueño correcto |
| Olvidar la `x` en directorios | `Permission denied` aunque el archivo esté bien | Revisar la ruta con `ls -ld` |
| `chmod -R` sin distinguir archivos y carpetas | Archivos de datos marcados como ejecutables | Aplicar permisos por tipo con `find -type f` y `-type d` |
| Trabajar siempre con `sudo` | Los errores afectan a todo el sistema | Usar `sudo` solo cuando haga falta |

## Criterio profesional

Ante un `Permission denied`, haz siempre las mismas preguntas: ¿quién ejecuta el proceso?, ¿qué permisos tiene el archivo?, ¿y los directorios de la ruta? La respuesta casi nunca es dar más permisos a todo el mundo, sino ajustar el dueño, el grupo o un permiso concreto.

Define una política escrita: qué valor octal corresponde a cada tipo de archivo (claves, configuración, scripts, datos) y con qué usuario corre cada servicio. Así las revisiones se vuelven mecánicas y se pueden automatizar.

Trata los permisos como parte de la seguridad, no como un trámite: un archivo de secretos legible por todos es una fuga esperando a ocurrir.

## Checklist

- Leo el tipo, el dueño, el grupo y los tres bloques en la salida de `ls -l`.
- Convierto entre simbólico y octal sumando 4, 2 y 1.
- Sé qué significan `r`, `w` y `x` en archivos y en directorios.
- Las claves privadas y los `.env` tienen `600` y el dueño correcto.
- `~/.ssh` tiene `700`.
- Nunca uso `777` como solución.
- Diagnostico con `whoami`, `id`, `ls -l` y `ls -ld` antes de cambiar nada.
- Uso `sudo` solo para lo que lo requiere.

:::callout[Idea clave]{type="key"}
Cada permiso es una puerta abierta. Lee quién es el dueño y qué necesita cada usuario, convierte con 4, 2 y 1, y da el mínimo imprescindible: 600 para secretos, 750 o 755 para scripts y nunca 777.
:::
