---
title: Tuberías, redirecciones y grep
slug: tuberias-redirecciones-y-grep
objective: Combinar comandos con tuberías y redirecciones para filtrar, contar y resumir un archivo de log.
minutes: 50
---

## Situación real

La API devuelve errores intermitentes desde hace dos horas. No hay panel de observabilidad configurado en ese servidor: solo el log de acceso de nginx, con 3 millones de líneas, y la terminal. El jefe de producto pregunta qué porcentaje de peticiones falla, desde qué direcciones y en qué rutas. Abrir el archivo en un editor bloquearía la sesión. Necesitas respuestas en minutos combinando herramientas pequeñas que leen, filtran, cuentan y ordenan texto.

## El concepto

**La filosofía Unix.** Cada herramienta hace una sola cosa bien y lee texto de su entrada estándar. La **tubería** `|` conecta la salida de un comando con la entrada del siguiente, de modo que se pueden encadenar piezas simples para resolver problemas complejos sin escribir un programa. Los datos fluyen línea a línea, así que funciona igual con 100 líneas que con 3 millones.

**Los tres flujos.** Todo proceso tiene una entrada estándar (0), una salida estándar (1) y una salida de error (2). Las **redirecciones** los conectan con archivos:

| Operador | Efecto |
|---|---|
| `> archivo` | Escribe la salida en el archivo, **sobrescribiéndolo** |
| `>> archivo` | Añade la salida al final del archivo |
| `2> archivo` | Escribe solo los errores |
| `> archivo 2>&1` | Escribe salida y errores en el mismo archivo |
| `2>/dev/null` | Descarta los errores |
| `< archivo` | Usa el archivo como entrada |

Un detalle que causa pérdidas de datos: `sort nombres.txt > nombres.txt` deja el archivo **vacío**, porque el shell lo trunca antes de que `sort` lo lea. Se escribe en un archivo temporal y después se renombra.

**Las herramientas de filtrado.** `grep` selecciona líneas que contienen un patrón: `-i` ignora mayúsculas, `-v` invierte la búsqueda, `-c` cuenta coincidencias, `-n` muestra el número de línea, `-r` busca en carpetas y `-E` admite expresiones regulares extendidas. `awk '{print $1}'` extrae campos separados por espacios, y `cut -d',' -f2` hace lo mismo con un separador fijo. `sort` ordena (con `-n` numéricamente y con `-r` al revés), `uniq -c` cuenta líneas iguales **consecutivas** (por eso va siempre después de `sort`), `wc -l` cuenta líneas, `head` y `tail` recortan, `sed 's/viejo/nuevo/g'` sustituye texto y `tee` copia la salida a la pantalla y a un archivo a la vez.

**Encadenar con lógica.** `&&` ejecuta el siguiente comando solo si el anterior tuvo éxito (`pnpm test && pnpm deploy`), `||` solo si falló y `;` siempre. El código de salida de una tubería es el del **último** comando, así que un fallo en medio puede pasar desapercibido; en los scripts, `set -o pipefail` hace que la tubería falle si falla cualquiera de sus piezas.

## Ejemplo trabajado

El log de nginx tiene, en cada línea, la IP en el campo 1, la ruta en el 7 y el código de estado en el 9.

1. **¿Cuántas peticiones hay?** `wc -l access.log` devuelve 3 012 450.
2. **¿Cuántas fallan con 5xx?** `awk '$9 ~ /^5/' access.log | wc -l` devuelve 45 186, es decir, un 1,5 %.
3. **¿Qué códigos aparecen y cuántas veces?** `awk '{print $9}' access.log | sort | uniq -c | sort -nr` muestra los códigos ordenados por frecuencia: 200, 304, 502 y 404 a la cabeza.
4. **¿Qué rutas concentran los 502?** `awk '$9 == 502 {print $7}' access.log | sort | uniq -c | sort -nr | head -5` revela que el 90 % son de `/api/checkout`.
5. **¿Desde qué IP?** La misma tubería con `$1` en lugar de `$7` muestra que no hay una IP dominante: no es un ataque, es un fallo del servicio.
6. **Guardar el informe:** la última tubería termina en `| tee informe-502.txt` para verlo y adjuntarlo al incidente.

En seis comandos tienes el porcentaje, la ruta afectada y la confirmación de que no es tráfico malicioso.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| `uniq -c` sin `sort` antes | Cuenta mal, porque solo agrupa líneas consecutivas | `sort` antes de `uniq -c` |
| `sort` sin `-n` para números | «900» queda por delante de «1200» | `sort -n` o `sort -nr` |
| Redirigir a la misma entrada | El archivo queda vacío | Archivo temporal y `mv` |
| Usar `>` en lugar de `>>` | Se pierde el contenido anterior | `>>` para añadir |
| Errores que no llegan al log | Falta información para depurar | `> log 2>&1` |
| Tuberías sin `pipefail` en scripts | Un fallo intermedio pasa como éxito | `set -euo pipefail` |

## Criterio profesional

Construye las tuberías paso a paso: ejecuta la primera pieza con `head` al final para ver el formato, añade la siguiente y comprueba el resultado antes de seguir. Es más rápido que depurar una línea larga que no da lo esperado.

Cuando una tubería resuelve una pregunta recurrente, guárdala en un script con `set -euo pipefail` y un comentario que explique qué responde. Si el análisis se repite a diario o necesita cruzar datos complejos, es momento de pasar a un lenguaje de programación o a una herramienta de observabilidad.

Ten cuidado con los datos sensibles: los logs pueden contener direcciones IP, correos o tokens. Antes de compartir un resultado, recorta o anonimiza lo que no sea necesario.

## Checklist

- Sé qué hacen `|`, `>`, `>>`, `2>`, `2>&1` y `<`.
- Nunca redirijo la salida al mismo archivo que estoy leyendo.
- Uso `grep` con `-i`, `-v`, `-c`, `-n` y `-r` según la pregunta.
- Extraigo campos con `awk` o `cut`.
- Pongo `sort` antes de `uniq -c` y uso `sort -n` para números.
- Construyo cada tubería pieza a pieza, comprobando con `head`.
- Uso `tee` cuando quiero ver y guardar a la vez.
- En scripts, uso `set -euo pipefail` y `&&` para encadenar pasos dependientes.

:::callout[Idea clave]{type="key"}
Piezas pequeñas que se encadenan: extrae con `awk`, filtra con `grep`, agrupa con `sort | uniq -c` y ordena con `sort -nr`. Así respondes en minutos preguntas sobre millones de líneas sin abrir un editor.
:::
