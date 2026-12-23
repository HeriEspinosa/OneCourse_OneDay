---
title: SSH seguro y diagnóstico de incidentes en servidores
slug: ssh-seguro-y-diagnostico-de-servidores
objective: Configurar el acceso SSH con claves y diagnosticar un incidente de disco lleno o servicio caído con evidencias y sin pérdida de datos.
minutes: 50
---

## Situación real

Viernes, 18:40, en plena campaña: la tienda online devuelve errores 502 y estás de guardia. Para ganar tiempo, alguien pega en el chat la contraseña de root y otra persona propone abrir SSH con contraseña a todo internet para que el equipo entero pueda ayudar. Cuando consigues entrar, el disco está al 100 % por un log de depuración de 38 GB, y al borrarlo el espacio no se libera. En una hora tienes que restablecer el servicio, sin abrir agujeros de seguridad ni perder los registros que explicarán lo ocurrido.

## El concepto

**SSH con claves, no con contraseñas.** SSH cifra la conexión con el servidor y permite autenticarse con un par de claves: la privada se queda en tu equipo y la pública se copia al servidor en `~/.ssh/authorized_keys`. El algoritmo recomendado hoy es **Ed25519**: `ssh-keygen -t ed25519 -C "ana@portatil"` genera el par, con una frase de paso que protege la clave privada, y `ssh-copy-id usuario@servidor` instala la pública. Las versiones actuales de OpenSSH (10 y posteriores) han eliminado las claves DSA y usan por defecto un intercambio de claves híbrido con criptografía poscuántica (`mlkem768x25519-sha256`), así que mantener el cliente y el servidor actualizados es parte de la seguridad.

**Configuración del cliente.** El archivo `~/.ssh/config` guarda alias, usuario, clave y puerto de cada servidor, y `ProxyJump` permite pasar por un servidor bastión. `ssh-agent` guarda la clave desbloqueada durante la sesión para no repetir la frase de paso.

**Endurecer el servidor.** En `/etc/ssh/sshd_config`: `PasswordAuthentication no` (solo claves), `PermitRootLogin no` (cada persona entra con su usuario y usa `sudo`, de modo que queda registro de quién hizo qué) y, si se puede, acceso restringido a una VPN o a direcciones conocidas con el cortafuegos. Un SSH con contraseña abierto a internet recibe miles de intentos de fuerza bruta en minutos.

**Cambiar la configuración sin quedarte fuera.** Antes de recargar SSH, valida con `sudo sshd -t`: un error de sintaxis puede impedir que el servicio arranque. Mantén abierta la sesión actual y prueba el acceso desde una segunda terminal antes de cerrarla. Si te quedas fuera, la consola de emergencia del proveedor es la última vía.

**Copiar archivos.** `scp archivo usuario@servidor:/ruta` copia archivos sueltos y `rsync -avz origen/ destino/` sincroniza carpetas transfiriendo solo las diferencias.

**Diagnóstico con evidencias.** Ante un servicio caído, el orden es siempre el mismo: `systemctl status servicio`, `journalctl -u servicio --since "30 min ago"`, `uptime`, `free -h` y `df -h`. Un mensaje «No space left on device» lleva a buscar qué ocupa el espacio con `sudo du -sh /var/log/* | sort -h`.

**El espacio fantasma.** En Linux, un archivo borrado que un proceso mantiene abierto **sigue ocupando espacio** hasta que el proceso lo cierra. `sudo lsof +L1` lista esos archivos. Por eso, para liberar un log en uso es mejor vaciarlo con `sudo truncate -s 0 archivo.log`, o reiniciar ordenadamente el servicio después de borrarlo.

**Prevenir.** `logrotate` rota, comprime y elimina logs antiguos según una política (por ejemplo, diaria con 7 copias). `SystemMaxUse` en la configuración de journald limita el tamaño del journal. Una alerta al 80 % de disco convierte una caída en un aviso. Y los secretos, como el archivo `.env`, deben tener permisos `600` y pertenecer al usuario del servicio.

**Cerrar el incidente.** Un **postmortem sin culpables** recoge la cronología, la causa raíz, los comandos usados y acciones con responsable y fecha. El objetivo es mejorar el sistema, no señalar personas.

## Ejemplo trabajado

La guardia del viernes, bien resuelta:

1. **Acceso:** entras con tu usuario y tu clave Ed25519 (`ssh tienda-prod`, definido en `~/.ssh/config`) y pides que se cambie la contraseña de root que circuló por el chat.
2. **Evidencias:** `systemctl status tienda` muestra reinicios continuos; `journalctl -u tienda` repite «No space left on device»; `df -h` muestra `/` al 100 %.
3. **Causa:** `sudo du -sh /var/log/* | sort -h` señala `/var/log/tienda`, y dentro, `debug.log` con 38 GB: alguien dejó activado el nivel DEBUG.
4. **Liberar espacio:** `sudo truncate -s 0 /var/log/tienda/debug.log` libera los 38 GB al instante aunque el proceso tenga el archivo abierto. `df -h` lo confirma. Se baja el nivel a INFO y se reinicia el servicio con `systemctl restart tienda`.
5. **Prevenir:** regla de `logrotate` para `/var/log/tienda/*.log`, límite del journal y alerta de disco al 80 %. De paso, `.env` pasa de `777` a `600` con dueño `tienda`.
6. **Cerrar:** postmortem con los 35 minutos de caída, la causa raíz (log sin rotación con DEBUG activo) y cuatro acciones con responsable.

## Errores frecuentes y antipatrones

| Error | Riesgo | Corrección |
|---|---|---|
| Compartir la contraseña de root | Sin trazabilidad y credencial expuesta | Claves personales y `sudo` |
| SSH con contraseña abierto a internet | Fuerza bruta en minutos | `PasswordAuthentication no` y acceso restringido |
| Recargar `sshd` sin validar | Quedarse fuera del servidor | `sshd -t` y una sesión abierta |
| Reiniciar sin diagnosticar | La causa vuelve y se pierden pistas | `status`, `journalctl` y `df` primero |
| `rm` de un log abierto | El espacio no se libera | `truncate -s 0` o reinicio tras `lsof +L1` |
| `rm -rf /var/log/*` | Se pierden los registros de auditoría | Vaciar solo el archivo causante |
| Buscar culpables | El equipo oculta errores | Postmortem sin culpables |

## Criterio profesional

En un incidente, la presión empuja a actuar rápido; la experiencia enseña a mirar primero. Dos minutos de diagnóstico ahorran una hora de reinicios inútiles y te dan la evidencia para explicar lo ocurrido.

No sacrifiques la seguridad por la urgencia: una puerta abierta durante un incidente suele seguir abierta semanas después. Si tienes que hacer una excepción, déjala anotada y revísala al cerrar.

Cada incidente debe dejar el sistema mejor: rotación de logs en la imagen base, alertas antes del fallo y una guía de actuación escrita que permita a la siguiente persona de guardia resolverlo en diez minutos.

## Checklist

- Entro con mi usuario y una clave Ed25519 protegida con frase de paso.
- El servidor tiene `PasswordAuthentication no` y `PermitRootLogin no`.
- Valido con `sshd -t` y mantengo una sesión abierta antes de recargar SSH.
- Diagnostico con `systemctl status`, `journalctl`, `uptime`, `free` y `df` antes de actuar.
- Libero logs en uso con `truncate -s 0` y compruebo con `df -h`.
- Uso `lsof +L1` cuando el espacio no se libera tras borrar.
- Configuro `logrotate`, el límite del journal y una alerta de disco.
- Los secretos tienen permisos `600` y el dueño correcto.
- Cierro con un postmortem sin culpables y acciones con responsable.

:::callout[Idea clave]{type="key"}
Entra con tu clave, nunca con una contraseña compartida; mira antes de tocar; libera espacio sin destruir evidencias; y cierra cada incidente con prevención y un postmortem sin culpables.
:::
