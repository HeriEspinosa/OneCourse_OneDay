---
title: Ramas, contexto y flujo de hotfix
slug: ramas
objective: Crear ramas independientes para desarrollar funciones y corregir fallos urgentes sin desestabilizar main.
minutes: 55
---

## Situación real

Son las 17:15 de un viernes. Trabajas en el equipo de producto de una tienda en línea y llevas tres horas avanzando en la rama `feature/cupones-corporativos`: tienes cuatro archivos modificados sin confirmar y una migración a medio escribir. De pronto salta una alerta crítica de monitoreo: la tasa de pago completado cayó un 34 % tras el despliegue `v4.12.0` de hace diez minutos. El equipo de soporte confirma que el botón de pago falla en móviles. Necesitas pausar tu función sin perder una línea, aislar el arreglo desde la versión exacta de producción, pasar una revisión rápida y no arrastrar el fallo de vuelta a tu rama cuando retomes tu tarea el lunes.

## El concepto

En Git, una **rama** (*branch*) no es una copia pesada de las carpetas del proyecto: es simplemente un **puntero liviano y móvil** hacia un commit concreto, acompañado de `HEAD`, que indica en qué rama estás situado ahora. Crear una rama toma milisegundos y casi cero espacio, lo que hace viable aislar cada cambio en su propia línea de historia.

La rama principal (`main`) representa el código desplegable o en producción. Sobre esa base operan dos flujos habituales en la industria actual:

- **Trunk-based development con ramas cortas:** cada tarea vive en una rama (`feature/...`, `fix/...`, `hotfix/...`) creada desde `main` actualizado y fusionada en 1 o 2 días tras pasar integración continua y revisión.
- **Ramas de hotfix:** ante un incidente en producción, la corrección nace siempre del commit exacto de producción (`main` actualizado o la etiqueta del release), nunca de una rama de función que contiene código sin terminar.

Cuando debes cambiar de rama con trabajo incompleto en el directorio de trabajo, Git protege tus cambios bloqueando el cambio si existe riesgo de sobrescritura. Tienes dos mecanismos limpios para resguardar tu contexto:

1. **Commit temporal (`WIP`) en tu rama de trabajo:** ideal si el cambio es grande o incluye archivos nuevos; luego lo ajustas o limpias antes de abrir el Pull Request.
2. **Almacén temporal (`git stash`):** guarda los cambios modificados en una pila local para dejar limpio el directorio. Recuerda que `git stash push -u -m "mensaje"` incluye archivos sin seguimiento (*untracked*) y etiqueta el stash para identificarlo después.

## Ejemplo trabajado

Veamos el flujo completo para atender un fallo urgente sin perder tu avance en `feature/cupones-corporativos`:

```bash
# 1. Verifica qué tienes abierto en tu rama actual
git status -sb
# ## feature/cupones-corporativos
#  M src/checkout/coupons.ts
# ?? migrations/202612_coupons.sql

# 2. Guarda tu trabajo incluyendo archivos nuevos con una descripción clara
git stash push -u -m "wip: validacion cupones corporativos"

# 3. Cambia a main, trae la versión real de producción y crea el hotfix
git switch main
git pull --ff-only origin main
git switch -c hotfix/pay-button-currency
```

Aplicas la corrección mínima en `src/checkout/pay-button.ts`, añades una prueba de regresión que reproduce el error y confirmas el commit atómico:

```bash
git add src/checkout/pay-button.ts src/checkout/pay-button.test.ts
git diff --staged
git commit -m "fix(checkout): guard undefined currency on mobile pay button"
git push -u origin hotfix/pay-button-currency
```

Una vez aprobado y fusionado el Pull Request del hotfix en `main`, vuelves a tu función, integras el nuevo `main` para no reintroducir el bug y recuperas tu trabajo guardado:

```bash
git switch main
git pull --ff-only origin main
git branch -d hotfix/pay-button-currency

git switch feature/cupones-corporativos
git merge main
git stash list
git stash pop
```

Usar `git branch -d` (minúscula) es una medida de seguridad adicional: solo borra la rama si sus commits ya fueron fusionados en `main`.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Arreglar un bug urgente dentro de una rama `feature/...` | El diff del PR de emergencia mezcla el arreglo con código incompleto de otra historia | Crea siempre la rama `hotfix/...` desde `main` actualizado para desplegar únicamente la corrección |
| Usar `git switch --discard-changes` o `git checkout -f` para «quitar el bloqueo» | Desaparecen las ediciones locales sin dejar rastro en commits ni en `git stash list` | Guarda primero con `git stash push -u -m "..."` o un commit WIP en tu rama local antes de cambiar |
| Ejecutar `git stash` sin `-u` cuando hay archivos nuevos | Al cambiar de rama, los archivos recién creados te siguen a `hotfix/` y contaminan el commit | Usa `git stash push -u` (o haz un commit WIP en tu rama) cuando existan archivos *untracked* |
| Crear el hotfix desde un `main` local desactualizado | Tu rama diverge de producción y arrastra conflictos evitables o código obsoleto | Ejecuta `git pull --ff-only origin main` antes de `git switch -c hotfix/...` |
| Olvidar actualizar tu rama `feature/...` tras fusionar un hotfix | Al abrir tu PR días después aparecen conflictos o regresiones sobre el mismo archivo | Integra `main` periódicamente en tu rama de trabajo (`git merge main` o `git rebase main`) |

## Criterio profesional

Elegir entre **commit WIP** y **`git stash`** depende de la duración de la interrupción. Si vas a volver en veinte minutos, `git stash push -u -m "..."` mantiene el historial limpio. Si la interrupción puede durar horas o días, un commit WIP en tu propia rama privada es más seguro: vive en el historial con nombre claro, sobrevive a limpiezas de stashes olvidados y puedes subirlo a tu rama remota como respaldo si cambias de máquina.

Además, procura mantener **ramas de vida corta** (idealmente 1 a 3 días). Las ramas que viven semanas acumulan divergencia contra `main`, disparan el coste de revisión y multiplican conflictos. Cuando una función grande requiera más tiempo, divídela en entregas pequeñas detrás de un *feature flag* para integrar a diario sin exponer código incompleto al cliente.

Por último, nunca hagas *commit* directo en `main` ni desactives las reglas de protección de rama «por la urgencia»: una revisión focalizada de cinco minutos en un hotfix detecta errores secundarios mucho más rápido que un segundo incidente en producción.

## Checklist

- [ ] Guardé mi trabajo en curso con `git stash push -u -m "..."` o un commit WIP antes de cambiar de rama.
- [ ] Actualicé `main` con `git pull --ff-only` antes de crear la rama de función o hotfix.
- [ ] Nombré la rama con prefijo y propósito claros (`feature/...`, `fix/...`, `hotfix/...`).
- [ ] Aislé el hotfix en un cambio mínimo con prueba de regresión y revisión antes de fusionar a `main`.
- [ ] Eliminé la rama fusionada con `git branch -d` y actualicé mi rama de función con el nuevo `main`.

:::callout[Idea clave]{type="key"}
Una rama es aislamiento barato y seguro: nunca mezcles código sin terminar con una corrección de producción y actualiza `main` antes de abrir cualquier rama nueva.
:::
