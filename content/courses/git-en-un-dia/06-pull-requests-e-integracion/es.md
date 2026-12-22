---
title: Pull Requests y estrategias de fusión
slug: pull-requests-e-integracion
objective: Integrar ramas mediante Pull Requests revisables eligiendo la estrategia de fusión adecuada al equipo.
minutes: 50
---

## Situación real

Trabajas en un equipo de ocho personas que mantiene una plataforma de facturación B2B con despliegues diarios desde `main`. Acabas de terminar una tarea de exportación de reembolsos multidivisa y abres el Pull Request `#482`. Tiene 840 líneas cambiadas repartidas en 26 archivos porque aprovechaste para actualizar una librería de fechas y reorganizar una carpeta entera; además, contiene nueve commits llamados `wip`, `fix lint` y `prueba 2`. Tres días después nadie ha terminado de revisarlo, `main` avanzó cuatro commits y el gerente de producto te escribe pidiendo «aprovechar el mismo PR» para cambiar las columnas de un reporte distinto. Saber acotar un Pull Request, gestionar la revisión y elegir cómo fusionarlo en `main` marca la diferencia entre entregar cada día o quedarse bloqueado toda la semana.

## El concepto

Un **Pull Request** (o *Merge Request* en GitLab) no es un mero trámite burocrático para apretar un botón verde: es el **contrato de integración** entre tu rama y `main`. Su función es doble: permitir que otra persona verifique la corrección del diseño antes de llegar a producción y dejar un historial en `main` que el equipo pueda auditar, revertir y desplegar con seguridad.

Una vez aprobado el Pull Request y con la integración continua (CI) en verde, Git y plataformas como GitHub/GitLab ofrecen **tres estrategias de fusión** con efectos distintos sobre el grafo de historia:

| Estrategia | Qué escribe en `main` | Cuándo conviene |
|---|---|---|
| **Merge commit (`--no-ff`)** | Conserva todos los commits originales de la rama y añade un commit de fusión con dos padres | Equipos que exigen commits atómicos ya pulidos y valoran preservar el contexto completo de la rama |
| **Squash and merge** | Condensa todos los commits del PR en **un único commit** nuevo sobre `main`, cuyo mensaje es el título/cuerpo del PR | Ramas con múltiples iteraciones de revisión (`wip`, `review fixes`) cuando se busca un historial lineal de «un PR = un cambio atómico» |
| **Rebase and merge** | Reaplica uno por uno los commits de la rama encima de `main` con nuevos hashes, sin *merge commit* | Equipos con disciplina estricta de commits atómicos individuales que además exigen un historial completamente lineal |

Ninguna estrategia es universalmente superior: la regla profesional es **alinear el formato de tu rama con la estrategia configurada por el equipo**.

## Ejemplo trabajado

Veamos cómo transformar el PR `#482` de 840 líneas en una integración rápida y limpia:

**Paso 1 — Separar responsabilidades antes de pedir revisión.** Extraes la actualización de la librería de fechas y el renombrado de carpeta a un PR previo y pequeño (`chore(deps): upgrade date helper`), dejando `#482` enfocado exclusivamente en los reembolsos multidivisa (280 líneas, pruebas incluidas).

**Paso 2 — Escribir una descripción revisable.** En el cuerpo del PR incluyes:
- **Contexto:** enlace al ticket y por qué se necesita el cambio.
- **Qué cambia:** tres viñetas directas sobre la lógica y los casos límite cubiertos.
- **Cómo probarlo:** comando exacto (`pnpm vitest run src/refunds/`) y evidencia del caso manual.

**Paso 3 — Responder a la revisión sin destruir el contexto del revisor.** Diego revisa `#482` y señala dos casos límite. En lugar de hacer `rebase -i` + `push --force` en medio de una revisión activa (lo que borra la comparación «desde la última revisión» en GitHub/GitLab), añades un commit hacia adelante claro:

```bash
git add src/refunds/export.ts src/refunds/export.test.ts
git commit -m "fix(refunds): handle zero-decimal currencies like JPY"
git push
```

**Paso 4 — Sincronizar con `main` y fusionar con la estrategia acordada.** `main` avanzó mientras revisaban y el equipo usa **Squash and merge** con Conventional Commits para generar notas de versión automáticas:

```bash
git fetch origin
git merge origin/main
# Resuelves si hubiera conflicto, corres pruebas y haces git push
```

En la interfaz del PR verificas que CI pase sobre el estado actualizado, editas el título final del squash para que siga el estándar (`feat(refunds): export multi-currency refund reports (#482)`), fusionas y borras la rama remota.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Abrir PRs gigantes (> 500–800 líneas) mezclando refactor y función nueva | El PR permanece días sin revisión o recibe aprobaciones superficiales («LGTM») sin detectar bugs | Divide en PRs pequeños y enfocados (idealmente ≤ 300–400 líneas de lógica) con una sola intención |
| Aceptar cambios fuera de alcance (*scope creep*) dentro de un PR abierto | El PR crece con tickets ajenos y vuelve a fallar pruebas o requiere nuevos revisores | Crea un ticket y un PR separado para la petición nueva y cierra limpio el PR actual |
| Reescribir commits con `rebase` + `--force` en mitad de una revisión activa | El revisor pierde el botón «cambios desde tu última revisión» y debe releer todo el PR desde cero | Añade commits nuevos al responder feedback; si el equipo usa Squash and merge, el historial final igual quedará en un solo commit limpio |
| Fusionar con Squash and merge dejando un título genérico como `feature/refunds` | `git log main` pierde significado y las herramientas de *changelog* ignoran el cambio | Edita siempre el título y cuerpo del commit de squash antes de pulsar «Confirmar fusión» |
| Fusionar un PR con la rama desactualizada sin volver a correr CI | Las pruebas pasaban en tu rama, pero al combinarse con cambios nuevos de `main` se rompe el build | Activa la regla *Require branches to be up to date* (o *merge queue*) y actualiza contra `origin/main` antes de fusionar |

## Criterio profesional

Para elegir qué estrategia recomendar en tu equipo, evalúa dos ejes: **tamaño del equipo** y **disciplina de commits**. En equipos ágiles con despliegues frecuentes donde los PRs son pequeños (1–2 días), **Squash and merge** suele ser el valor por defecto más pragmático: garantiza un historial lineal en `main`, facilita `git revert` de toda una entrega en un solo hash y permite añadir commits de respuesta durante la revisión sin ensuciar el log final.

En cambio, si un PR contiene varios commits grandes e independientes que realmente conviene auditar o revertir por separado, **Merge commit** o **Rebase and merge** conservan esa granularidad, siempre que el autor haya limpiado previamente sus commits locales antes de abrir el PR (y en el caso de *merge commit*, asumiendo que un rollback futuro requerirá `git revert -m 1`).

Una regla clave para la productividad del equipo: **revisa primero tu propio diff en la plataforma antes de asignar revisores**. Corregir ahí un archivo colado, un `console.log` o una descripción incompleta reduce a la mitad las idas y vueltas de revisión.

## Checklist

- [ ] Acoté el Pull Request a una sola intención revisable, separando refactors o tickets ajenos en PRs distintos.
- [ ] Revisé mi propio diff completo y redacté contexto, resumen de cambios y pasos verificables de prueba.
- [ ] Respondí a los comentarios de revisión con commits nuevos hacia adelante sin romper el rastro del revisor.
- [ ] Actualicé la rama contra `origin/main` y confirmé CI verde sobre la versión final antes de fusionar.
- [ ] Apliqué la estrategia de fusión del equipo con un mensaje de commit limpio y eliminé la rama fusionada.

:::callout[Idea clave]{type="key"}
Un Pull Request pequeño, bien documentado e integrado con la estrategia acordada acelera las revisiones y convierte `main` en un historial lineal, auditable y fácil de revertir.
:::
