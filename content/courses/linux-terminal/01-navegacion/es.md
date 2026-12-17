---
title: Navegar y gestionar archivos
slug: navegar-y-gestionar-archivos
objective: Usar los comandos básicos de la terminal para moverte por el sistema de archivos y crear, copiar, mover y borrar con seguridad.
minutes: 35
---

## Por qué la terminal

Casi todos los servidores del mundo ejecutan Linux y no tienen interfaz gráfica. Los contenedores Docker, los pipelines de CI y los servidores en la nube se manejan escribiendo comandos. La terminal también es más rápida y, sobre todo, **repetible**: lo que escribes se puede guardar en un script.

## Rutas: dónde estás y adónde vas

El sistema de archivos es un árbol que empieza en `/` (la raíz). Tu carpeta personal es `~` (por ejemplo `/home/ana`).

- **Ruta absoluta:** empieza en `/`, por ejemplo `/var/log/nginx`.
- **Ruta relativa:** parte de donde estás. `.` es la carpeta actual y `..` la carpeta padre.

| Comando | Qué hace |
|---|---|
| `pwd` | Muestra la carpeta actual |
| `ls -la` | Lista todo, incluidos los archivos ocultos (que empiezan por `.`), con permisos y tamaños |
| `cd /var/log` · `cd ..` · `cd ~` · `cd -` | Cambia de carpeta (`cd -` vuelve a la anterior) |
| `mkdir -p proyectos/api/src` | Crea carpetas, incluidas las intermedias |
| `touch notas.txt` | Crea un archivo vacío (o actualiza su fecha) |
| `cp -r origen destino` | Copia; `-r` copia carpetas completas |
| `mv viejo.txt nuevo.txt` | Mueve o renombra |
| `rm archivo` · `rm -r carpeta` | Borra, **sin papelera** |
| `cat`, `less`, `head -n 20`, `tail -f` | Leen archivos; `tail -f` sigue un log en vivo |

La tecla **Tab** autocompleta nombres y **↑** recupera comandos anteriores. `man ls` o `ls --help` muestran la ayuda de cualquier comando.

:::callout[rm no perdona]{type="warning"}
En Linux no hay papelera en la terminal. Antes de un `rm -r`, ejecuta `ls` con la misma ruta para ver qué vas a borrar, y desconfía de comodines como `rm -r *` en una carpeta que no has comprobado con `pwd`. Con `rm -ri` el sistema pide confirmación archivo por archivo.
:::

En la práctica resolverás tareas reales de un servidor eligiendo el comando exacto.
