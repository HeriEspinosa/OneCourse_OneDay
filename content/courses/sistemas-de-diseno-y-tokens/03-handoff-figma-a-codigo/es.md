---
title: Bridge Figma-código, Style Dictionary y Tailwind v4
slug: handoff-figma-a-codigo
objective: Sincronizar variables de Figma, contratos DTCG JSON, Style Dictionary y bloques @theme de Tailwind v4 sin deriva visual.
minutes: 50
---

## Situación real

Lara, diseñadora del sistema de diseño de Acme, ajusta el verde de la marca en Figma. Tres semanas después, en producción conviven tres verdes: el de Figma, el que copió un desarrollador desde el inspector y el que otro equipo pegó en su archivo de Tailwind. El modo oscuro de la aplicación web no cambia el color de los botones, y el equipo de iOS mantiene su propia lista de colores a mano. Nadie sabe cuál es el valor correcto. Lara y Rubén, el ingeniero del sistema, quieren que diseño y código no puedan separarse.

## El concepto

**Por qué aparece la deriva.** La deriva visual aparece cuando Figma y el repositorio evolucionan por caminos manuales: un tono se ajusta en un archivo, alguien copia un hexadecimal desde el inspector y nadie sabe cuál es el vigente. La solución no es pedir más disciplina, sino convertir un **archivo W3C DTCG versionado en Git** en la única frontera entre diseño y código.

**El pipeline completo.**

| Etapa | Artefacto | Responsabilidad |
|---|---|---|
| Variables de Figma | Colecciones (`Primitives`, `Semantics`) y modos (`Light`, `Dark`, marca) | Autoría visual con los mismos nombres y niveles que el contrato |
| Contrato en Git | JSON W3C DTCG 2025.10 | Fuente única revisada por *pull request* y validada en CI |
| Compilador | Style Dictionary (v4 o superior) o Terrazzo | Resuelve alias y genera CSS, Tailwind, Swift y Kotlin |
| Consumo web | Variables CSS y bloque `@theme` de Tailwind CSS v4 | Utilidades nativas y cambio de tema en ejecución |

Además, **Figma Code Connect** enlaza los componentes de Figma con la API real: quien inspecciona un botón en Dev Mode ve `<Button variant="primary" size="md">`, no líneas de CSS autogeneradas.

**Paridad de nombres y alcance.** En Figma se separan las colecciones de primitivos y semánticos, y los primitivos se ocultan de la publicación o se limita su alcance, para que el diseño de producto solo use tokens semánticos. Las rutas se corresponden una a una: `color/action/primary` en Figma, `color.action.primary` en el JSON y `--color-action-primary` en CSS. Style Dictionary v4, con soporte nativo de DTCG, o Terrazzo emiten desde una sola compilación las variables web, los tipos de TypeScript, SwiftUI y Jetpack Compose.

**Tailwind CSS v4 y los temas.** Tailwind v4 se configura desde CSS con `@import "tailwindcss";` y bloques `@theme`. Para cambiar de tema en ejecución, las variables semánticas que cambian se declaran fuera y el puente se hace con `@theme inline`:

```css
:root { --semantic-action-primary: oklch(0.52 0.21 258); }
[data-theme="dark"] { --semantic-action-primary: oklch(0.74 0.14 252); }

@import "tailwindcss";
@theme inline { --color-action: var(--semantic-action-primary); }
```

Con un `@theme` normal, la referencia se resuelve en `:root` y no reacciona a `[data-theme="dark"]` en un subárbol. Con `@theme inline`, Tailwind inserta `var(--semantic-action-primary)` directamente en cada utilidad, como `bg-action`, y el cambio de tema funciona.

**Compuertas en la integración continua.** Un cambio en Figma abre un *pull request* automático con el JSON, y la integración continua ejecuta tres comprobaciones antes de fusionar:

1. **Validación** del esquema y de los alias (referencias rotas y ciclos).
2. **Contraste** WCAG 2.2 AA en los pares de fondo y texto.
3. **Compilación limpia** y pruebas de regresión visual.

## Ejemplo trabajado

Lara y Rubén montan el pipeline.

1. **Figma.** Reorganizan las variables en dos colecciones con modos claro y oscuro. Los primitivos se ocultan de la publicación: el diseño de producto solo ve tokens semánticos.
2. **Contrato.** Un complemento exporta las variables a JSON DTCG y abre un *pull request* en el repositorio. Desde ese momento, el JSON es la fuente de verdad.
3. **Compilación.** Style Dictionary genera las variables CSS por tema, un archivo para Tailwind con `@theme inline` y los colores de iOS y Android. El equipo de iOS elimina su lista manual.
4. **Integración continua.** El primer *pull request* falla: el nuevo verde da un contraste de 3,9:1 sobre blanco en el texto de los enlaces. Lara ajusta el tono hasta 4,6:1 antes de fusionar.
5. **Code Connect.** Los componentes de Figma muestran el código real del botón en Dev Mode.

Un mes después, la búsqueda de hexadecimales sueltos en el código devuelve cero resultados nuevos y el modo oscuro funciona en todas las pantallas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Copiar valores desde el inspector | Deriva entre diseño y código | Contrato DTCG en Git |
| Nombres distintos en Figma y código | Nadie sabe qué corresponde a qué | Rutas uno a uno |
| Primitivos visibles para producto | Se saltan los semánticos | Limitar alcance y publicación |
| Editar a mano el CSS generado | Se pierde en la siguiente compilación | Regenerar desde el JSON |
| `@theme` normal para temas dinámicos | El tema no cambia en subárboles | `@theme inline` |
| Fusionar sin comprobar contraste | Errores de accesibilidad en producción | Compuertas en CI |

## Criterio profesional

Quien conecta diseño y código con criterio no confía en la disciplina manual: hace del JSON DTCG en Git la única fuente y automatiza todo lo demás. Mantiene los mismos nombres en Figma, JSON y código, limita los primitivos al sistema y compila para todas las plataformas desde un solo paso. Usa `@theme inline` para los temas dinámicos y bloquea en la integración continua las referencias rotas, los contrastes insuficientes y las regresiones visuales.

## Checklist

- [ ] El JSON DTCG en Git es la única fuente de verdad.
- [ ] Figma separa primitivos y semánticos.
- [ ] Los primitivos no se publican para producto.
- [ ] Los nombres se corresponden uno a uno.
- [ ] Un compilador genera todas las plataformas.
- [ ] Los temas dinámicos usan `@theme inline`.
- [ ] La CI valida alias, contraste y regresión visual.
- [ ] Nadie edita a mano los artefactos generados.

:::callout[Idea clave]{type="key"}
Diseño y código no se sincronizan con disciplina, sino con un contrato: JSON DTCG en Git, nombres idénticos en Figma y código, compilación automática para cada plataforma y compuertas en CI que bloquean la deriva.
:::
