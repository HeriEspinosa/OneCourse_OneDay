---
title: Deshacer cambios y recuperar commits
slug: deshacer-cambios
objective: Deshacer cambios locales o compartidos eligiendo entre restore, revert, reset y reflog según su alcance.
minutes: 50
---

## Situación real

Son las 11:30 de un miércoles en una empresa SaaS B2B. Tu equipo acaba de fusionar en `main` el commit `a7d4c10` que optimiza una consulta de reportes, pero cinco minutos después Grafana muestra un pico de errores 500 en el panel de exportación. Ya cuatro compañeros descargaron ese commit en sus ramas locales. En tu misma mañana, además, hiciste dos commits locales en una rama privada que todavía no subiste y acabas de modificar por error `package.json`. Necesitas deshacer el cambio de producción sin romper el historial de tus compañeros y limpiar tus errores locales sin perder código valioso.

## El concepto

En Git casi todo error tiene solución, siempre que respondas una pregunta previa antes de teclear un comando: **¿el cambio sigue solo en mi máquina o ya fue compartido con el equipo?**

A partir de esa frontera, Git ofrece cuatro herramientas con alcances distintos:

1. **`git restore` (cambios sin confirmar):** actúa únicamente sobre el directorio de trabajo y el área de preparación, sin tocar el historial de commits.
   - `git restore --staged <archivo>` saca un cambio del *staging* pero conserva tus ediciones en disco.
   - `git restore <archivo>` descarta tus ediciones locales y devuelve el archivo al estado del último commit (irreversible para cambios nunca confirmados).
2. **`git revert` (commits ya compartidos):** crea un **commit nuevo** cuyo contenido es exactamente el inverso del commit problemático. No borra ni reescribe ningún hash anterior, por lo que cualquier compañero puede hacer `git pull` sin conflictos de historia. Si reviertes un *merge commit*, debes indicar qué rama padre conservar con `-m 1`.
3. **`git reset` (commits estrictamente locales):** retrocede el puntero de tu rama actual a un commit anterior. Sus tres modos definen qué pasa con las zonas locales:
   - `--soft`: mueve la rama y deja los cambios en el área de preparación (útil para rehacer o unir commits locales).
   - `--mixed` (por defecto): mueve la rama y deja los cambios en el directorio de trabajo sin preparar.
   - `--hard`: mueve la rama, limpia el *staging* y **borra** los cambios en archivos rastreados del directorio de trabajo.
4. **`git reflog` (red de seguridad local):** registro cronológico de todos los commits a los que apuntó `HEAD` en tu máquina (normalmente retenido 90 días para referencias alcanzables y 30 días para huérfanos). Permite rescatar commits «perdidos» tras un `reset --hard` o un `rebase` fallido siempre que hubieran llegado a ser confirmados.

## Ejemplo trabajado

Veamos los tres escenarios de esa mañana resueltos en orden:

**Escenario A — Deshacer un bug ya compartido en `main` sin reescribir historia:**

```bash
git switch main
git pull --ff-only origin main
git switch -c fix/revert-export-query
git revert a7d4c10
# Git abre el editor con: Revert "perf(reports): cache export query"
# Añades en el cuerpo el enlace al incidente y confirmas.
git push -u origin fix/revert-export-query
```

Cuando se fusiona el PR, `main` suma un nuevo commit limpio que devuelve el sistema al estado anterior y conserva la auditoría completa del incidente.

**Escenario B — Limpiar cambios locales antes de subir tu rama privada:**

```bash
# Sacas package.json del staging sin perder lo que editaste
git restore --staged package.json
# Confirmas que solo querías descartar ese cambio experimental en disco
git restore package.json

# Unes tus dos últimos commits locales (aún no subidos) en un solo commit limpio
git reset --soft HEAD~2
git diff --staged
git commit -m "feat(reports): add CSV column delimiter selector"
```

**Escenario C — Rescatar un commit local borrado por un `reset --hard` accidental:**

```bash
git reflog -n 6
# 91e4a02 HEAD@{0}: reset: moving to HEAD~1
# 4f8c210 HEAD@{1}: commit: feat(reports): add delimiter parser
# 91e4a02 HEAD@{2}: commit: feat(reports): add selector UI

# Creas una rama de rescate apuntando al commit «perdido» 4f8c210
git switch -c rescate/delimiter-parser 4f8c210
```

Con `git switch -c` recuperas intacto todo el trabajo confirmado sin arriesgar tu rama actual.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Usar `git reset --hard` + `git push --force` en `main` o ramas compartidas | Tus compañeros reciben historiales divergentes y sus próximos `git pull` reintroducen el bug o generan conflictos masivos | Usa siempre `git revert <hash>` para commits que ya existen en ramas compartidas |
| Ejecutar `git commit --amend` sobre un commit que ya subiste a una rama compartida | El hash cambia y `git push` se rechaza por *non-fast-forward* | Reserva `--amend` para commits locales; si ya fue compartido con otros, crea un commit nuevo |
| Creer que `git reflog` recupera archivos nunca confirmados | Tras `git restore archivo.ts` o `git reset --hard` con trabajo sin commit, el cambio no aparece en `reflog` | Haz commits WIP o `git stash` antes de ejecutar comandos destructivos; el reflog solo registra commits |
| Ejecutar `git revert` sobre un *merge commit* sin `-m` | Git aborta con `error: commit ... is a merge but no -m option was given` | Revisa los padres con `git show <hash>` y ejecuta `git revert -m 1 <hash>` para conservar la línea principal |
| Usar `git reset --hard HEAD~1` cuando solo querías corregir el mensaje o añadir un archivo | Pierdes el código del último commit de tu disco y debes acudir a `reflog` | Usa `git reset --soft HEAD~1` o `git commit --amend` (solo si el commit sigue siendo estrictamente local) |

## Criterio profesional

La regla profesional de oro es la **regla de la historia pública**: una vez que un commit está en `main` o en cualquier rama donde colabora otra persona, su historia es **inmutable**; corrige hacia adelante con `git revert` o un nuevo commit `fix:`. Reescribir historia (`reset`, `--amend`, `rebase`) se reserva exclusivamente a commits locales o a una rama personal de trabajo que nadie más ha tomado como base.

Si necesitas revertir varios commits consecutivos en una rama compartida sin generar cinco commits separados en el log, utiliza `git revert --no-commit <antiguo>^..<reciente>` y registra todo el rollback en un único commit atómico explicando la causa del incidente.

Un matiz importante para seniors: si reviertes un PR fusionado con `git revert -m 1 <merge-hash>` y días después corriges la rama original e intentas volver a fusionarla, Git creerá que aquellos commits ya estaban integrados y omitirá sus cambios. En ese caso se crea una rama nueva a partir de revertir el revert (`git revert <revert-hash>`) y se aplica el arreglo encima.

## Checklist

- [ ] Verifiqué si el commit defectuoso existe solo en mi máquina o si ya fue subido a una rama compartida.
- [ ] Utilicé `git restore --staged` o `git restore` únicamente para cambios sin confirmar, sabiendo que el segundo descarta ediciones en disco.
- [ ] Utilicé `git revert` (y `-m 1` si era un *merge commit*) para deshacer commits ya compartidos en `main`.
- [ ] Utilicé `git reset --soft` cuando quise reorganizar commits locales conservando el código preparado.
- [ ] Confirmé que ante un `reset --hard` accidental sobre commits guardados puedo recuperarlos mediante `git reflog`.

:::callout[Idea clave]{type="key"}
La frontera entre `reset` y `revert` no es técnica sino colaborativa: reescribe solo tu historia privada, y en ramas compartidas deshaz siempre hacia adelante con `git revert`.
:::
