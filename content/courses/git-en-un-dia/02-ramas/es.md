---
title: Ramas para trabajar sin miedo
slug: ramas
objective: Crear ramas para desarrollar y arreglar bugs urgentes sin romper la rama principal.
minutes: 40
---

## Una rama es una línea de trabajo independiente

Una **rama** es un puntero a un commit que avanza cada vez que guardas trabajo nuevo. La rama principal (normalmente `main`) contiene la versión estable, la que está en producción. Las ramas te permiten experimentar, desarrollar una función nueva o arreglar un bug **sin tocar `main`** hasta que el cambio esté listo y revisado.

```bash
git switch -c feature/carrito   # crea una rama y cámbiate a ella
git switch main                 # vuelve a main
git branch                      # lista las ramas
```

## El flujo profesional

En la mayoría de los equipos el flujo es el mismo:

1. Actualizas `main` (`git pull`).
2. Creas una rama con un nombre descriptivo: `feature/...` para funciones nuevas o `hotfix/...` para arreglos urgentes.
3. Haces commits pequeños en esa rama.
4. Abres un **Pull Request** para que alguien revise el cambio.
5. Fusionas a `main` y borras la rama.

## Cambiar de rama con trabajo a medias

Git no te deja cambiar de rama si eso haría perder cambios sin guardar. Tienes dos opciones seguras:

- **Hacer un commit** en tu rama (aunque sea provisional, con un mensaje como "WIP").
- **Guardarlo temporalmente** con `git stash` y recuperarlo después con `git stash pop`.

:::callout[Lo que nunca debes hacer]{type="warning"}
`git checkout -f` o `git switch --discard-changes` descartan tus cambios locales sin preguntar. Úsalos solo si de verdad quieres perder ese trabajo.
:::

## Mantener tu rama al día

Mientras trabajas, `main` sigue avanzando: tus compañeros fusionan cambios y se publican arreglos. Integra `main` en tu rama con frecuencia (`git merge main` o `git rebase main`) para que, al final, la fusión sea pequeña y sin sorpresas. Si se publicó un arreglo urgente, actualizar tu rama evita que lo "deshagas" sin querer.

En la práctica vivirás una situación real: estás a mitad de una función y llega un bug urgente en producción. Cada decisión tiene consecuencias, igual que en un equipo de verdad.
