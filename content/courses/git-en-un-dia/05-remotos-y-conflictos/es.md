---
title: Remotos, divergencia y conflictos
slug: remotos-y-conflictos
objective: Resolver rechazos de push y conflictos de fusión con el remoto preservando el trabajo del equipo.
minutes: 55
---

## Situación real

Son las 18:10 y mañana a las 09:00 tienes demo con un cliente minorista que opera en México y Colombia. Trabajas junto a Lucía en la rama compartida `feature/checkout-latam`. Acabas de completar la lógica de descuentos sobre el subtotal en `src/pricing/taxes.ts` y ejecutas `git push`, pero Git rechaza la subida con `rejected (non-fast-forward)`. Además, para probar el flujo de pagos dejaste en tu carpeta un archivo `.env.staging` con una clave activa de la pasarela que todavía no figura en `.gitignore`. Si fuerzas el push borrarás los commits de Lucía; si resuelves mal el conflicto romperás los impuestos de Colombia; y si ejecutas `git add .` sin mirar filtrarás un secreto al repositorio remoto.

## El concepto

Tu repositorio Git local es autónomo y completo; el **remoto** (convencionalmente llamado `origin` en GitHub, GitLab o Bitbucket) es otro repositorio con sus propias referencias de seguimiento (`origin/main`, `origin/feature/...`). La sincronización siempre ocurre en dos fases diferenciadas:

1. **Inspeccionar sin alterar tu trabajo (`git fetch`):** descarga los commits nuevos del remoto y actualiza las referencias `origin/*`, pero **nunca** modifica tus archivos ni tu rama actual. Es 100 % seguro ejecutarlo en cualquier momento para ver qué subió el equipo (`git log HEAD..origin/rama`).
2. **Integrar los cambios (`git merge` o `git rebase`):** `git pull` ejecuta `fetch` + integración en un solo paso (`git pull --rebase` reaplica tus commits locales encima de los remotos para mantener historia lineal; `git pull --no-rebase` crea un *merge commit*).

Cuando dos personas editan **líneas distintas**, Git integra ambos cambios automáticamente. Un **conflicto de fusión** ocurre únicamente cuando dos ramas modificaron las mismas líneas (o una editó un archivo que la otra eliminó) y Git no puede adivinar qué lógica de negocio es la correcta. En repositorios profesionales conviene activar el estilo de conflicto de tres vías (`git config --global merge.conflictStyle zdiff3`), que muestra además el **ancestro común** (`|||||||`) para entender qué cambió cada persona respecto a la base original.

Si un rechazo `non-fast-forward` ocurre en una rama donde **solo tú** trabajas tras un rebase legítimo, nunca uses `--force`: usa `git push --force-with-lease`, que aborta si alguien más subió commits desde tu último `fetch`.

## Ejemplo trabajado

Veamos el procedimiento completo cuando `git push` devuelve `non-fast-forward` en `feature/checkout-latam`:

```bash
# 1. Descarga el estado remoto sin tocar tu directorio de trabajo
git fetch origin

# 2. Inspecciona qué subió Lucía antes de integrar
git log --oneline --stat HEAD..origin/feature/checkout-latam
# 7b9d21a feat(pricing): support CO 19% VAT lookup table
#  src/pricing/taxes.ts | 14 ++++++++------
```

Sabes de antemano que Lucía modificó `src/pricing/taxes.ts`. Ahora integras sus cambios (en una rama compartida con varios commits comunes, `git merge origin/feature/checkout-latam` evita reescribir hashes compartidos; si tus commits son estrictamente locales y aún no subidos, `git rebase origin/feature/checkout-latam` los reaplica limpio encima):

```bash
git rebase origin/feature/checkout-latam
# CONFLICT (content): Merge conflict in src/pricing/taxes.ts
```

Al abrir `src/pricing/taxes.ts` con `zdiff3` activado ves las tres versiones:

```ts
<<<<<<< HEAD (cambio de Lucía en origin)
export const VAT_BY_COUNTRY: Record<string, number> = { MX: 0.16, CO: 0.19 };
||||||| base común
export const VAT = 0.16;
=======
export const VAT = 0.16;
export const MAX_DISCOUNT_PCT = 0.25;
>>>>>>> feat(pricing): add subtotal discount cap (tu commit local)
```

Ver la base común aclara de inmediato ambas intenciones: Lucía migró la tasa fija a un mapa por país y tú añadiste el tope de descuento. Combinas **ambas** intenciones, adaptas las llamadas de tu descuento al nuevo mapa `VAT_BY_COUNTRY[country]`, borras todos los marcadores `<<<<<<<`, `|||||||`, `=======`, `>>>>>>>` y verificas con pruebas:

```bash
pnpm vitest run src/pricing/taxes.test.ts
git status -sb
# Confirmas que solo src/pricing/taxes.ts está modificado y que .env.staging no se añade
git add src/pricing/taxes.ts
git rebase --continue
git push
```

Si durante un conflicto pierdes el hilo o ves cambios inesperados, `git rebase --abort` (o `git merge --abort`) devuelve tu rama exactamente al estado previo sin perder nada.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Resolver un push rechazado con `git push --force` | Los commits de tus compañeros desaparecen del remoto y del PR abierto | Integra siempre con `git fetch` + `merge` o `rebase`; usa `--force-with-lease` solo en tu propia rama privada |
| Elegir «Aceptar mío» o «Aceptar entrante» sin leer ambos lados | Desaparecen funciones ajenas o falla el tipado porque las llamadas no coinciden con la firma nueva | Activa `merge.conflictStyle zdiff3`, conversa con el otro autor cuando haya duda de negocio y combina ambas intenciones |
| Dejar marcadores `<<<<<<<` olvidados o no correr pruebas tras resolver | El proyecto falla al compilar o rompe tests en CI justo después del push | Busca `<<<<<<<` en el diff, ejecuta las pruebas locales completas del módulo y revisa `git diff --staged` antes de continuar |
| Usar `git add .` al cerrar un conflicto con archivos `.env` en disco | Un archivo con credenciales locales se cuela en el commit de resolución y llega al remoto | Añade explícitamente solo los archivos resueltos (`git add src/pricing/taxes.ts`) y mantén `.env*` en `.gitignore` |
| Borrar un secreto filtrado en un commit posterior creyendo que ya está a salvo | El escáner de secretos de GitHub/GitLab sigue detectando la clave en el commit anterior del historial | Revoca y rota la credencial de inmediato en el proveedor; eliminar el archivo del último commit no borra el historial |

## Criterio profesional

¿Cuándo integrar con **`merge`** y cuándo con **`rebase`**? Si tus commits son locales y nunca se subieron al remoto, `git pull --rebase` (o `git rebase origin/<rama>`) produce una historia limpia y lineal sin commits vacíos de «Merge branch into branch». Si en cambio dos personas ya subieron commits a la misma rama compartida y alguien más depende de esos hashes, **`git merge`** es la opción segura porque no reescribe commits existentes ni obliga a nadie a usar `--force-with-lease`.

Respecto a seguridad en remotos, asume siempre una regla sin excepciones: **cualquier secreto que tocó un remoto está comprometido**. Incluso si reescribes el historial local y fuerzas el push, un webhook, un clon de CI o la caché del proveedor puede haberlo leído en segundos. La primera acción no es limpiar Git, sino **revocar y emitir una nueva credencial**, y solo después corregir `.gitignore` y depurar el historial si la política de seguridad lo exige.

## Checklist

- [ ] Ejecuté `git fetch` y revisé `git log HEAD..origin/<rama>` antes de integrar cambios ajenos.
- [ ] Evité `git push --force` sobre trabajo compartido (y usé `--force-with-lease` únicamente en mi rama privada tras un rebase).
- [ ] Resolví el conflicto combinando ambas intenciones de negocio, consultando al otro autor ante cualquier ambigüedad.
- [ ] Eliminé todos los marcadores de conflicto y ejecuté las pruebas locales antes de continuar y subir.
- [ ] Añadí los archivos resueltos por nombre explícito y confirmé en `git status` que ningún archivo `.env` ni secreto entró al commit.

:::callout[Idea clave]{type="key"}
Un push rechazado es una protección de Git, no un obstáculo: inspecciona lo que subió tu equipo, combina ambas intenciones al resolver conflictos y valida con pruebas antes de subir.
:::
