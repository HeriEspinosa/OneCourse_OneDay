---
title: Permisos y chmod
slug: permisos-y-chmod
objective: Convertir permisos entre notación simbólica y octal, y asignarlos con chmod aplicando el mínimo privilegio.
minutes: 45
---

## Quién puede hacer qué

Cada archivo en Linux tiene un **dueño**, un **grupo** y permisos para tres clases de usuarios. `ls -l` los muestra así:

```text
-rwxr-x---  1 deploy  www-data  4096 dic 17 10:12 deploy.sh
```

El primer carácter es el tipo (`-` archivo, `d` directorio). Los nueve siguientes son tres bloques de `rwx`:

| Bloque | Para quién | En el ejemplo |
|---|---|---|
| 1.º | **u**ser, el dueño (`deploy`) | `rwx`: leer, escribir, ejecutar |
| 2.º | **g**roup, el grupo (`www-data`) | `r-x`: leer y ejecutar |
| 3.º | **o**thers, el resto | `---`: nada |

En un **directorio**, `r` permite listar su contenido, `w` crear o borrar archivos dentro y `x` entrar en él.

## Notación octal: sumar 4, 2 y 1

Cada permiso vale un número: **r = 4, w = 2, x = 1**, y `-` vale 0. Se suman por bloque:

- `rwx` = 4 + 2 + 1 = **7**
- `r-x` = 4 + 0 + 1 = **5**
- `r--` = **4**, `---` = **0**

Así, `rwxr-x---` es **750**. Los valores más habituales:

| Octal | Simbólico | Uso típico |
|---|---|---|
| `644` | `rw-r--r--` | Archivos normales: el dueño edita, el resto lee |
| `755` | `rwxr-xr-x` | Scripts y directorios públicos |
| `600` | `rw-------` | Claves privadas SSH, archivos `.env` |
| `700` | `rwx------` | Directorio `~/.ssh` |

## chmod y chown

```bash
chmod 600 ~/.ssh/id_ed25519      # octal: fija los tres bloques
chmod u+x deploy.sh              # simbólico: añade ejecución al dueño
chmod go-w config.yaml           # quita escritura a grupo y otros
sudo chown deploy:www-data app/  # cambia dueño y grupo
```

:::callout[777 nunca es la solución]{type="warning"}
`chmod 777` da escritura a **cualquier** usuario o proceso del sistema. Si algo falla por permisos, averigua qué usuario lo ejecuta y dale solo lo que necesita: el principio de **mínimo privilegio**. SSH, de hecho, rechaza una clave privada con permisos demasiado abiertos.
:::

## Diagnosticar un «Permission denied», paso a paso

Tu script de despliegue falla con `bash: ./deploy.sh: Permission denied`. En lugar de probar comandos al azar:

1. **¿Quién soy?** `whoami` y `id` muestran tu usuario y tus grupos.
2. **¿Qué permisos tiene?** `ls -l deploy.sh` → `-rw-r--r-- deploy deploy`: nadie tiene `x`.
3. **¿Qué falta exactamente?** Ejecutar un archivo exige `x`; como eres su dueño, basta con `chmod u+x deploy.sh`.
4. **¿Y la carpeta?** Para llegar a un archivo necesitas `x` en **cada directorio** de la ruta. `namei -l /srv/app/deploy.sh` muestra los permisos de cada tramo.

Si el archivo es de otro usuario, no lo «arregles» con `sudo` para todo: añade tu usuario al grupo adecuado (`sudo usermod -aG www-data $USER`, y vuelve a iniciar sesión) o pide que te den el permiso concreto.

En la práctica escribirás la función que convierte la salida de `ls -l` a octal.
