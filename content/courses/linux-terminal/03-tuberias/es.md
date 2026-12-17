---
title: Tuberías, redirecciones y grep
slug: tuberias-redirecciones-y-grep
objective: Combinar comandos con tuberías y redirecciones para filtrar, contar y resumir un archivo de log.
minutes: 45
---

## La filosofía Unix: piezas pequeñas que se encadenan

Cada comando hace **una cosa bien** y lee texto de su **entrada estándar** (stdin) y escribe en su **salida estándar** (stdout). Los errores van a un tercer canal, **stderr**. La tubería `|` conecta la salida de un comando con la entrada del siguiente:

```bash
grep " 500 " access.log | wc -l
```

Esto cuenta cuántas peticiones del log de acceso terminaron en error 500, sin abrir ningún editor.

## Redirecciones

| Operador | Efecto |
|---|---|
| `>` | Envía stdout a un archivo, **sobrescribiéndolo** |
| `>>` | Añade al final del archivo |
| `2>` | Envía stderr a un archivo |
| `> salida.log 2>&1` | Envía stdout al archivo y stderr al mismo sitio |
| `< datos.txt` | Usa el archivo como stdin |
| `cmd1 && cmd2` | Ejecuta `cmd2` solo si `cmd1` terminó bien (código de salida 0) |

## Las herramientas de filtrado

- `grep "texto" archivo`: líneas que contienen el texto. `-i` ignora mayúsculas, `-v` invierte, `-c` cuenta, `-r` busca en carpetas, `-E` usa expresiones regulares extendidas.
- `cut -d' ' -f1`: extrae el primer campo separado por espacios.
- `sort`: ordena; `sort -nr` ordena numéricamente de mayor a menor.
- `uniq -c`: cuenta líneas **consecutivas** iguales (por eso va después de `sort`).
- `head -n 5` / `tail -n 5`: primeras o últimas líneas.
- `wc -l`: cuenta líneas.

## Un análisis real en una línea

¿Qué cinco IP hacen más peticiones al servidor?

```bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -nr | head -n 5
```

Extraer la IP, ordenar para agrupar, contar, ordenar por cantidad y quedarte con las cinco primeras. Es la misma lógica que un `GROUP BY ... ORDER BY count DESC LIMIT 5` en SQL.

:::callout[> borra antes de escribir]{type="warning"}
`sort datos.txt > datos.txt` deja el archivo **vacío**: la shell lo trunca antes de que `sort` lo lea. Escribe en un archivo nuevo y renómbralo después.
:::
