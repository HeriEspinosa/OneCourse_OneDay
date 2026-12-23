---
title: CI/CD seguro con GitHub Actions
slug: ci-cd-seguro-github-actions
objective: Diseñar un pipeline de GitHub Actions con permisos mínimos, acciones fijadas por SHA y despliegue protegido.
minutes: 50
---

## Situación real

Un proyecto de código abierto de una fintech recibe Pull Requests de desconocidos y despliega a producción desde `main`. Su pipeline referencia acciones de terceros por etiqueta, el token del workflow tiene permisos de escritura en todos los jobs y la nube se alcanza con una clave de acceso guardada desde hace dos años. Tras leer sobre varios ataques a la cadena de suministro de GitHub Actions, la dirección te pide endurecer el pipeline sin frenar la entrega.

## El concepto

**Integración y entrega continuas.** La **CI** ejecuta automáticamente lint, tipos, pruebas y build en cada push o Pull Request, para que nadie fusione código roto. La **CD** publica de forma automática y repetible lo que llega a `main` y lo pasa todo.

En GitHub Actions, un **workflow** es un YAML en `.github/workflows/`. Tiene **disparadores** (`on`), **jobs** que corren en máquinas limpias (`runs-on`) y **steps** que ejecutan comandos o **acciones** reutilizables:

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
      - uses: actions/checkout@<SHA-de-40-caracteres> # vX.Y.Z
      - uses: actions/setup-node@<SHA> # vX.Y.Z
        with: { node-version: 24 }
      - run: npm ci
      - run: npm run lint && npm run typecheck && npm test
```

**El pipeline también es superficie de ataque.** Un workflow tiene acceso a tu código, a tus secretos y a producción. Las guías de uso seguro de GitHub insisten en cinco medidas:

1. **Fijar acciones de terceros por SHA completo.** Una etiqueta como `@v4` se puede mover a otro commit. En marzo de 2025, las etiquetas de la acción `tj-actions/changed-files` se repuntaron a código malicioso que volcaba secretos en los registros de miles de repositorios. El SHA es inmutable y Dependabot lo mantiene actualizado. Las organizaciones pueden **exigir** el fijado por SHA mediante su política de acciones permitidas.
2. **Bloquear también las dependencias transitivas.** Una acción compuesta puede llamar a otras por etiqueta. Desde octubre de 2026, el lockfile `.github/workflows/actions.lock`, generado con la extensión `gh actions-lock`, fija por commit las dependencias directas y transitivas, y Dependabot lo actualiza. El lockfile garantiza qué se ejecuta, no que sea seguro: cada cambio se revisa.
3. **Permisos mínimos para `GITHUB_TOKEN`.** Declara `permissions: contents: read` a nivel de workflow y concede escritura solo al job que la necesita.
4. **Cuidado con `pull_request_target`.** Se ejecuta con los secretos del repositorio base. Si además hace checkout del código del PR de un fork, un desconocido ejecuta su código con tus secretos. Para pruebas se usa `pull_request`, que en forks no recibe secretos.
5. **Despliegue protegido.** El job de despliegue usa un **environment** (`production`) con revisores obligatorios y, para la nube, **OIDC** (`id-token: write`) en lugar de claves de larga duración: el proveedor emite credenciales de minutos, limitadas a ese repositorio, rama y entorno. Una **atestación de procedencia** (`actions/attest-build-provenance`) permite verificar qué commit y qué workflow produjeron cada imagen.

## Ejemplo trabajado

**Paso 1. Inventario.** Se listan las acciones usadas: 14 de terceros, 9 referenciadas por etiqueta y 2 por rama.

**Paso 2. Fijar y bloquear.** Todas pasan a SHA con un comentario de versión. Se genera `actions.lock`, se añade su verificación como paso de CI y se activa Dependabot para github-actions.

**Paso 3. Permisos.** El workflow declara `contents: read` y solo el job de release recibe `contents: write`.

**Paso 4. Forks.** Las pruebas usan `pull_request` con servicios simulados. `pull_request_target` desaparece del repositorio.

**Paso 5. Despliegue.** La clave de dos años se revoca. El job de despliegue usa OIDC con un rol limitado a `main` y al environment `production`, que exige la aprobación de dos personas, y cada imagen se publica con su atestación.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Acciones por etiqueta o rama | `uses: org/accion@v3` o `@main` | SHA completo, lockfile y Dependabot |
| Token con permisos de escritura global | Sin bloque `permissions` | `contents: read` y ampliar por job |
| `pull_request_target` con checkout del PR | Secretos al alcance de forks | `pull_request` para pruebas |
| Claves de nube de larga duración | Secretos sin caducidad | OIDC con roles limitados |
| `echo` de secretos o transformaciones | Secretos revelados en registros | Nunca imprimirlos ni transformarlos |
| Despliegue sin aprobación | Cualquier push llega a producción | Environment con revisores |

## Criterio profesional

- **Trata el pipeline como producción.** Tiene las mismas credenciales y merece el mismo cuidado.
- **Inmutable y actualizado.** Fijar sin actualizar congela vulnerabilidades; actualizar sin fijar abre la puerta a ataques.
- **Credenciales efímeras.** Lo que no existe no se puede robar.
- **Trazabilidad.** Debes poder responder qué commit y qué workflow produjeron lo que corre en producción.

## Checklist

- [ ] Las acciones de terceros están fijadas por SHA y existe el lockfile.
- [ ] Dependabot actualiza las acciones y el lockfile.
- [ ] El workflow declara permisos mínimos.
- [ ] Los PRs de forks se prueban con `pull_request`, sin secretos.
- [ ] El despliegue usa un environment con revisores y OIDC.
- [ ] Las imágenes publicadas tienen atestación de procedencia.

:::callout[Idea clave]{type="key"}
Un pipeline seguro ejecuta solo código inmutable y revisado, con el mínimo privilegio, sin exponer secretos a código externo y con credenciales de corta duración para desplegar. La velocidad viene de automatizar; la confianza, de poder verificar cada paso.
:::
