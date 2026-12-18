---
title: Remotos y conflictos
slug: remotos-y-conflictos
objective: Sincronizar tu rama con el remoto y resolver un conflicto de fusión sin perder el trabajo de nadie.
minutes: 40
---

## Tu repositorio y el remoto

Tu copia de Git vive en tu equipo. El **remoto** (normalmente llamado `origin`) es la copia compartida en GitHub, GitLab o Bitbucket. Nada viaja solo: tú decides cuándo enviar y cuándo recibir.

| Comando | Qué hace |
|---|---|
| `git clone <url>` | Descarga el repositorio completo y configura `origin` |
| `git fetch` | **Descarga** lo nuevo del remoto sin tocar tus archivos |
| `git pull` | `fetch` + **integra** lo descargado en tu rama actual |
| `git push -u origin mi-rama` | Sube tu rama la primera vez y la enlaza con el remoto; después basta `git push` |

`git fetch` es seguro siempre: te deja ver qué cambió (`git log main..origin/main`) antes de decidir.

## «Push rechazado»: alguien subió antes que tú

Si un compañero subió commits a la misma rama, tu `git push` falla con *rejected (non-fast-forward)*. Git te protege: si aceptara tu push, **borraría** el trabajo del otro. La solución es integrar primero:

```bash
git pull --rebase   # reaplica tus commits encima de los suyos
git push
```

:::callout[Nunca «arregles» un rechazo con --force]{type="warning"}
`git push --force` sobrescribe el remoto con tu versión y **elimina** los commits ajenos. Si alguna vez necesitas reescribir tu **propia** rama, usa `git push --force-with-lease`, que se niega si el remoto cambió desde la última vez que lo viste.
:::

## Conflictos: cuando dos personas tocan la misma línea

Git combina solo los cambios en partes distintas de un archivo. Si dos ramas modificaron **las mismas líneas**, se detiene y marca el conflicto:

```text
<<<<<<< HEAD
const IVA = 0.16;
=======
const IVA = 0.19;
>>>>>>> origin/main
```

Arriba está tu versión; abajo, la que llega. Para resolverlo:

1. Abre cada archivo en conflicto (`git status` los lista).
2. Decide el resultado correcto: a veces uno, a veces una **combinación** de ambos. Si no sabes cuál es el correcto, **pregunta** a quien hizo el otro cambio.
3. Borra los marcadores `<<<<<<<`, `=======` y `>>>>>>>`.
4. Ejecuta las pruebas, `git add` del archivo y completa con `git commit` (o `git rebase --continue`).

Si te pierdes, `git merge --abort` o `git rebase --abort` te devuelve al punto de partida.

## Lo que nunca sube: `.gitignore`

El archivo `.gitignore` lista lo que Git debe ignorar: dependencias (`node_modules/`), compilados (`dist/`) y, sobre todo, **secretos** (`.env`). Un secreto que llegó al remoto se considera **filtrado** aunque borres el archivo después: sigue en la historia. Lo correcto es **revocarlo y generar uno nuevo** de inmediato.

En la práctica vivirás un rechazo de push y un conflicto real en un equipo con prisa.
