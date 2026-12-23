---
title: Versionado semántico y releases
slug: versionado-semantico-y-releases
objective: Calcular la siguiente versión semántica a partir de Conventional Commits y publicar imágenes con etiquetas trazables.
minutes: 50
---

## Situación real

La API de la fintech tiene 30 clientes que integran con ella. Las versiones se deciden a mano en una reunión, las imágenes se etiquetan como `latest` o `prod` y la semana pasada se publicó como `1.5.0` un cambio que eliminaba un campo de la respuesta: varios clientes dejaron de funcionar sin aviso. Nadie sabía qué commits contenía cada imagen. Te piden un proceso de releases automático, predecible y trazable.

## El concepto

**Versionado semántico (SemVer).** Una versión `MAYOR.MENOR.PARCHE` comunica el impacto del cambio:

| Parte | Cuándo sube | Qué espera quien la usa |
|---|---|---|
| MAYOR (`2.0.0`) | Cambios incompatibles | Revisar y adaptar su integración |
| MENOR (`1.5.0`) | Funcionalidad nueva compatible | Actualizar sin cambios |
| PARCHE (`1.4.3`) | Correcciones compatibles | Actualizar sin cambios |

Al subir una parte, las de su derecha vuelven a cero. Las versiones `0.x` indican una API todavía inestable.

**Conventional Commits.** Si cada mensaje de commit declara su tipo, la versión se puede calcular sin reuniones:

```text
feat(cart): add coupons
fix(api): handle empty cart
feat(api)!: remove v1 endpoints

refactor: split config

BREAKING CHANGE: config moved to config/app.yaml
```

`feat` sube la versión menor; `fix` y `perf`, el parche; un `!` antes de los dos puntos o una línea `BREAKING CHANGE:` sube la mayor. Tipos como `docs`, `chore`, `ci` o `test` no publican versión. Se aplica el nivel más alto de los commits desde la última release. Herramientas como **semantic-release** o **release-please** automatizan el cálculo, el changelog y la etiqueta de git; en tu práctica implementarás el cálculo.

**Validar los mensajes.** Para que el cálculo sea fiable, los mensajes se comprueban: con un gancho de commit, como **commitlint**, o validando el título del Pull Request cuando se fusiona con *squash*.

**Etiquetas de imagen trazables.** Una misma imagen puede llevar varias etiquetas:

- `1.5.0`: la versión exacta, que **no se reutiliza nunca**.
- `1.5` y `1`: etiquetas móviles que apuntan a la última de esa línea, útiles para quien acepta actualizaciones compatibles.
- `sha-3f9c2a1`: el commit del que salió, para la trazabilidad.

Producción se despliega por **digest**. Las etiquetas son nombres para humanos; el digest es la identidad real. Muchos registros permiten marcar las etiquetas como **inmutables** para que nadie pueda reasignar `1.5.0`.

**Un release completo.** Calcular la versión, generar el changelog, crear la etiqueta de git, construir y publicar la imagen con sus etiquetas, SBOM y procedencia, y anunciar los cambios incompatibles con una guía de migración.

**Versiones preliminares.** Antes de publicar una versión mayor se pueden distribuir versiones preliminares, como `2.0.0-rc.1`, que SemVer ordena antes de `2.0.0`. Permiten que algunos clientes prueben el cambio incompatible en sus entornos de pruebas sin que nadie lo reciba por sorpresa. Cuando la versión preliminar se considera estable, se publica la definitiva con el mismo contenido.

## Ejemplo trabajado

**Paso 1. Convención.** El equipo adopta Conventional Commits y valida el título de cada Pull Request, que se fusiona con squash.

**Paso 2. Cálculo.** Desde `1.4.2` hay tres commits: `fix(api): handle empty cart`, `feat(cart): add coupons` y `docs: update readme`. El nivel más alto es menor, así que la versión es `1.5.0`.

**Paso 3. Cambio incompatible.** La eliminación del campo de la respuesta se marca como `feat(api)!:` y produce `2.0.0`, con una guía de migración para los clientes.

**Paso 4. Etiquetas.** La imagen se publica como `2.0.0`, `2.0`, `2` y `sha-3f9c2a1`, con etiquetas inmutables para las versiones exactas.

**Paso 5. Resultado.** Ningún cliente vuelve a recibir un cambio incompatible en una versión menor, y cualquier imagen en producción se puede rastrear hasta su commit y su changelog.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Cambios incompatibles en versiones menores | Clientes rotos sin aviso | Marcar con `!` o `BREAKING CHANGE:` |
| Versiones decididas a mano | Debates y criterios distintos | Cálculo automático desde los commits |
| Mensajes sin formato | El cálculo ignora cambios | Validar mensajes o títulos de PR |
| Desplegar `latest` | Nadie sabe qué versión corre | Desplegar por digest |
| Reutilizar una etiqueta exacta | Dos imágenes distintas con el mismo nombre | Etiquetas inmutables |
| Changelog escrito a mano | Cambios olvidados | Generarlo desde los commits |

## Criterio profesional

- **La versión es un contrato.** Comunica a quien te usa cuánto riesgo tiene actualizar.
- **Automatiza lo mecánico.** El cálculo, el changelog y las etiquetas no necesitan reuniones.
- **Los cambios incompatibles se anuncian.** Una versión mayor viene con guía de migración y, si es posible, un periodo de convivencia.
- **Trazabilidad de extremo a extremo.** Del digest en producción al commit, al Pull Request y al changelog.

## Checklist

- [ ] Los commits o títulos de PR siguen Conventional Commits y se validan.
- [ ] La versión se calcula automáticamente.
- [ ] Los cambios incompatibles suben la versión mayor.
- [ ] Las versiones exactas son etiquetas inmutables.
- [ ] Cada imagen lleva una etiqueta con el commit.
- [ ] El changelog se genera en cada release.

:::callout[Idea clave]{type="key"}
Con Conventional Commits, la versión semántica se calcula sola: `fix` sube el parche, `feat` la menor y un cambio incompatible la mayor. Las imágenes se publican con etiquetas inmutables y trazables, y producción se despliega por digest.
:::
