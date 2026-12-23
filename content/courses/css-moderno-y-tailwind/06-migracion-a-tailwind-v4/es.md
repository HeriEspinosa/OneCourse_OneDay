---
title: Migrar a Tailwind CSS v4 sin romper producción
slug: migracion-a-tailwind-v4
objective: Planificar la migración de un proyecto de Tailwind v3 a v4 revisando navegadores, cambios de valores por defecto y pruebas visuales.
minutes: 50
---

## Situación real

Pablo lidera el *frontend* de una plataforma de reservas con un monorepo de cuatro aplicaciones y una librería de 300 componentes en Tailwind v3. El equipo quiere pasar a la versión 4 por la velocidad de compilación y la configuración en CSS. Un desarrollador ejecutó la herramienta de actualización un viernes, revisó por encima un par de pantallas y lo publicó.

El lunes llegan las quejas: los bordes de las tablas son negros en lugar de gris claro, los anillos de foco son finísimos, varias sombras se ven distintas, los estilos de los componentes de Vue con `@apply` fallan al compilar y el panel de administración, que se usa en ordenadores corporativos con un navegador antiguo, aparece sin estilos. Hay que volver atrás y planificar la migración de verdad.

## El concepto

**La herramienta de actualización.** `npx @tailwindcss/upgrade` automatiza gran parte del trabajo: cambia dependencias, convierte la configuración a CSS cuando puede y renombra clases en las plantillas. Necesita una versión reciente de Node.js y conviene ejecutarla en una rama propia, revisando el *diff* con calma.

**Cambios de integración.** El *plugin* de PostCSS pasa a `@tailwindcss/postcss`, hay un *plugin* específico para Vite (`@tailwindcss/vite`) y la CLI pasa a `@tailwindcss/cli`. La configuración en JavaScript puede mantenerse temporalmente con `@config`, aunque el objetivo es moverla a `@theme`.

**Valores por defecto que cambian.** Son la causa principal de las diferencias visuales:

| Antes (v3) | Ahora (v4) | Qué revisar |
|---|---|---|
| Color de borde por defecto gris claro | `currentColor` | Bordes sin color explícito |
| `ring` de 3 px y azul | 1 px y `currentColor` | Indicadores de foco |
| `shadow-sm`, `shadow` | Pasan a `shadow-xs`, `shadow-sm` | Escala de sombras, radios y desenfoques |
| `outline-none` | `outline-hidden` | Accesibilidad del foco |
| `!bg-red-500` | `bg-red-500!` | Modificador de importancia |

**Estilos fuera de la hoja principal.** En bloques `<style>` de Vue o Svelte y en CSS Modules, `@apply` necesita acceso al tema: se añade `@reference "../app.css";` al principio para importar los tokens sin duplicar CSS.

**Navegadores.** Tailwind v4 requiere navegadores modernos (Safari 16.4, Chrome 111 y Firefox 128 o posteriores). Si una aplicación debe funcionar en navegadores más antiguos, se puede mantener en v3 mientras el resto migra.

**Pruebas visuales.** Comparar capturas de pantalla antes y después (con Playwright, Chromatic o similares) detecta diferencias que una revisión manual de unas pocas pantallas no ve.

## Ejemplo trabajado

Pablo revierte el cambio y prepara un plan. Primero consulta las analíticas: el 99,2 % de las visitas de las tres aplicaciones públicas usan navegadores compatibles, pero el panel de administración tiene un 18 % de visitas desde un navegador corporativo antiguo. Decide migrar las aplicaciones públicas y la librería, y mantener el panel en v3 hasta que se actualice el parque de equipos.

En una rama, ejecuta la herramienta de actualización y revisa su *diff*. Para no cambiar el aspecto de golpe, añade en la capa base una regla que restaura el color de borde gris anterior y define en `@theme` el anillo de foco de 3 px con el color de marca. Así, la migración no altera el diseño, y los cambios estéticos se deciden después, uno a uno.

Añade `@reference` a los 42 componentes de Vue que usan `@apply`. Después genera capturas de los 300 componentes en Storybook y de 60 pantallas clave en tres anchos, antes y después. Aparecen 23 diferencias: 19 se corrigen con renombres de sombras y radios que la herramienta no detectó en clases construidas dinámicamente, y 4 son mejoras que el equipo de diseño acepta.

La migración sale por fases: primero la librería, después una aplicación con poco tráfico durante una semana y, por último, las demás. La compilación incremental pasa de 1,8 s a 90 ms y nadie nota la diferencia visual.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Ejecutar la herramienta y publicar sin revisar | Cambios visuales en producción | Rama propia, revisión del *diff* y pruebas visuales |
| Ignorar los nuevos valores por defecto | Bordes, anillos y sombras distintos | Restaurarlos explícitamente y cambiarlos a propósito |
| Olvidar `@reference` en estilos de componentes | Errores al usar `@apply` | `@reference` al CSS principal |
| Migrar sin mirar los navegadores reales | Aplicaciones sin estilos para parte de los usuarios | Analíticas y migración selectiva |
| Clases construidas por concatenación | Renombres que la herramienta no detecta | Clases completas en el código |

## Criterio profesional

Separa la migración técnica del rediseño. Primero cambia la herramienta manteniendo el aspecto idéntico; después, si quieres aprovechar los nuevos valores, hazlo como cambios de diseño explícitos y revisados.

Decide con datos de uso real. La compatibilidad de navegadores no es una opinión: las analíticas dicen qué parte de tus usuarios quedaría fuera, y eso puede justificar migrar aplicaciones a ritmos distintos.

Automatiza la comparación visual. En una librería de cientos de componentes, ningún humano detecta todos los píxeles cambiados; una suite de capturas lo hace en minutos y sirve también para las próximas actualizaciones.

## Checklist

- [ ] Se han revisado los navegadores reales de cada aplicación.
- [ ] La herramienta de actualización se ejecuta en una rama y su *diff* se revisa.
- [ ] Los valores por defecto que cambian se restauran o se deciden a propósito.
- [ ] Los estilos de componentes con `@apply` usan `@reference`.
- [ ] Hay pruebas visuales antes y después, y el despliegue es por fases.

:::callout[Idea clave]{type="key"}
Migra a Tailwind v4 como un cambio técnico sin cambio visual: comprueba los navegadores de tus usuarios, ejecuta la herramienta en una rama, restaura los valores por defecto que cambian, añade `@reference` donde uses `@apply`, compara capturas y despliega por fases.
:::
