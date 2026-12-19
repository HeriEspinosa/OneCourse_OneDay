---
title: Bridge Figma-código, Style Dictionary y Tailwind v4
slug: handoff-figma-a-codigo
objective: Sincronizar variables de Figma, contratos DTCG JSON, Style Dictionary y bloques @theme de Tailwind v4 sin deriva visual.
minutes: 45
---

## Por qué aparece la deriva entre diseño y producción

La deriva visual ocurre cuando Figma y el repositorio evolucionan por caminos manuales: diseñadores ajustan un tono en un archivo, desarrolladores copian hexadecimales desde el inspector y semanas después nadie sabe cuál es la versión vigente. El antídoto no es pedir más disciplina manual, sino convertir un **archivo DTCG 2025.10 versionado en Git** en la única frontera contractual entre diseño y código.

## Mapa de equivalencias del pipeline completo

Cada herramienta cumple un papel preciso dentro de la cadena de entrega automatizada:

| Etapa | Artefacto | Responsabilidad exacta |
|---|---|---|
| **Figma Variables** | Colecciones (`Primitives`, `Semantics`) y **Modes** (`Light`, `Dark`, marca) | Autoría visual con los mismos nombres y niveles que el contrato |
| **Contrato en Git** | JSON **W3C DTCG 2025.10** (`$value`, `$type`, `$description`) | Fuente única revisada mediante Pull Request y validada en CI |
| **Compilador** | **Style Dictionary** (v4+) o **Terrazzo** | Resuelve alias y emite artefactos para CSS, Tailwind, Swift y Kotlin |
| **Consumo web** | Variables CSS (`:root`, `[data-theme]`) + `@theme` de **Tailwind CSS v4** | Exposición nativa de utilidades y cambio de tema en ejecución |

Además de los tokens, **Figma Code Connect** enlaza los componentes de Figma con la API real de producción en Dev Mode: quien inspecciona un botón ve `<Button variant="primary" size="md">` en lugar de decenas de líneas CSS autogeneradas.

## Paridad de nombres, scoping y compilación multiplataforma

La paridad empieza en la estructura de Figma: separa las colecciones `Primitives` y `Semantics`, y oculta los primitivos de la publicación o del alcance (*variable scoping*) para que los diseñadores de producto solo enlacen tokens semánticos en sus pantallas.

Mantén una correspondencia uno a uno en las rutas: `color/action/primary` en Figma pasa a `color.action.primary` en el JSON DTCG y se compila a `--color-action-primary` en CSS. Con **Style Dictionary v4+** (soporte nativo para DTCG) o **Terrazzo**, una sola compilación emite variables web, tipos TypeScript, SwiftUI y Jetpack Compose manteniendo el mismo contrato.

## Conectar Style Dictionary con `@theme` en Tailwind CSS v4

Tailwind CSS v4 adopta configuración CSS-first mediante `@import "tailwindcss";` y bloques `@theme`, generando utilidades y variables CSS nativas con soporte de `oklch()` y `color-mix()`. Para alternar temas dinámicamente (`[data-theme="dark"]`), conviene separar las variables semánticas que cambian en ejecución del bloque `@theme inline`:

```css
/* tokens.css — generado automáticamente desde DTCG con Style Dictionary */
:root {
  --semantic-surface-page: oklch(0.99 0.003 255);
  --semantic-action-primary: oklch(0.52 0.21 258);
}
[data-theme="dark"] {
  --semantic-surface-page: oklch(0.16 0.02 255);
  --semantic-action-primary: oklch(0.74 0.14 252);
}

/* theme.css — puente hacia utilidades Tailwind CSS v4 */
@import "tailwindcss";
@theme inline {
  --color-surface: var(--semantic-surface-page);
  --color-action: var(--semantic-action-primary);
}
```

## Controles en CI que cierran la deriva

El pipeline evita regresiones cuando el cambio en Figma abre un Pull Request automático con el JSON DTCG y la integración continua ejecuta tres compuertas antes de fusionar: validación de esquema y ciclos de alias, comprobación automática de contraste WCAG 2.2 AA en pares fondo-texto y compilación limpia de artefactos verificada con pruebas de regresión visual.

- `✗` Editar a mano el CSS compilado en `dist/` para "salir rápido" o mantener nombres distintos entre Figma y código.
- `✓` Regenerar siempre los artefactos desde el JSON DTCG en Git y bloquear fusiones con referencias rotas o contrastes por debajo de 4,5:1.

:::callout[Por qué importa @theme inline en Tailwind v4]{type="tip"}
Si declaras `--color-action: var(--semantic-action-primary)` en un bloque `@theme` normal, la referencia queda resuelta en `:root` y no reacciona al selector `[data-theme="dark"]` en un subárbol. Con `@theme inline`, Tailwind inserta `var(--semantic-action-primary)` directamente en cada utilidad `bg-action` o `text-action`, permitiendo cambio de tema instantáneo en tiempo de ejecución.
:::
