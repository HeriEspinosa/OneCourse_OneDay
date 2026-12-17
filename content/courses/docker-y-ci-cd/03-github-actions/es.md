---
title: CI/CD seguro con GitHub Actions
slug: ci-cd-seguro-github-actions
objective: Diseñar un pipeline de GitHub Actions con permisos mínimos, acciones fijadas por SHA y despliegue protegido.
minutes: 50
---

## Integración y entrega continuas

- **CI (integración continua):** cada push o Pull Request ejecuta automáticamente lint, tipos, pruebas y build. Nadie fusiona código roto.
- **CD (entrega o despliegue continuo):** lo que llega a `main` y pasa todo se publica de forma automática y repetible.

En GitHub Actions, un **workflow** es un YAML en `.github/workflows/`. Tiene **disparadores** (`on`), **jobs** que corren en máquinas limpias (`runs-on`) y **steps** que ejecutan comandos o **acciones** reutilizables.

```yaml
name: ci
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<SHA-completo-de-40-caracteres> # vX.Y.Z
      - uses: pnpm/action-setup@<SHA> # vX.Y.Z
      - uses: actions/setup-node@<SHA> # vX.Y.Z
        with: { node-version: 24, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint && pnpm typecheck && pnpm test
```

## El pipeline también es superficie de ataque

Un workflow tiene acceso a tu código, a tus secretos y a tu entorno de producción. Las guías oficiales de uso seguro de GitHub insisten en:

1. **Fijar acciones de terceros por SHA completo.** Una etiqueta como `@v4` se puede mover a otro commit. En marzo de 2025, las etiquetas de la popular acción `tj-actions/changed-files` se repuntaron a código malicioso que volcaba secretos en los logs de miles de repositorios. El SHA es inmutable; **Dependabot** lo mantiene actualizado.
2. **Permisos mínimos para `GITHUB_TOKEN`.** Declara `permissions: contents: read` a nivel de workflow y concede escritura solo al job que la necesita.
3. **Cuidado con `pull_request_target`.** Se ejecuta con los secretos del repositorio base; si además hace checkout del código del PR de un fork, un desconocido ejecuta su código con tus secretos. Para pruebas usa `pull_request`, que en forks no recibe secretos.
4. **Despliegue protegido.** El job de despliegue usa un **environment** (`production`) con revisores obligatorios y, para la nube, **OIDC** en lugar de claves de larga duración.

:::callout[Los secretos no se imprimen]{type="warning"}
GitHub enmascara los secretos en los logs, pero una transformación (base64, partirlos) los revela. Nunca hagas `echo` de un secreto ni lo pases a scripts que no controlas.
:::
