---
title: Deshacer cambios sin miedo
slug: deshacer-cambios
objective: Deshacer cambios con restore, revert y reset eligiendo la herramienta segura para cada situación.
minutes: 35
---

## Equivocarse es parte del trabajo

Todos cometemos errores: editas el archivo equivocado, haces commit de algo que no debías o subes un bug. Lo que distingue a un profesional es saber **deshacerlo sin causar un problema mayor**. Git te ofrece varias herramientas y la clave está en elegir la correcta según **dónde** está el error.

## Cambios que todavía no guardaste: `git restore`

Si modificaste un archivo y quieres volver a la última versión confirmada:

```bash
git restore app.js            # descarta los cambios del directorio de trabajo
git restore --staged app.js   # lo saca del área de preparación (conserva los cambios)
```

## Un commit que ya compartiste: `git revert`

Si el error ya está en `main` y tus compañeros lo descargaron, **no reescribas la historia**. `git revert` crea un commit nuevo que hace exactamente lo contrario del commit problemático:

```bash
git revert a1b2c3d
```

La historia queda intacta y todos pueden sincronizarse sin conflictos. Es la forma segura de deshacer en ramas compartidas.

## Commits locales que nadie ha visto: `git reset`

`git reset` mueve tu rama hacia atrás. Es útil para reorganizar commits que **solo existen en tu máquina**:

```bash
git reset --soft HEAD~1   # deshace el commit, conserva los cambios preparados
git reset --hard HEAD~1   # deshace el commit y BORRA los cambios
```

:::callout[Regla de seguridad]{type="warning"}
Nunca uses `reset --hard` seguido de `push --force` en una rama compartida: borrarías el trabajo de otras personas. Si el commit ya es público, usa `revert`.
:::

## El salvavidas: `git reflog`

¿Hiciste un `reset --hard` y perdiste un commit? Git guarda durante un tiempo un registro de todos los lugares por los que pasó tu rama. Con `git reflog` encuentras el hash del commit "perdido" y lo recuperas creando una rama en él: `git switch -c rescate <hash>`.

En la práctica decidirás qué herramienta usar en situaciones concretas. Recuerda la pregunta clave: ¿el error está solo en mi máquina o ya lo compartí?
