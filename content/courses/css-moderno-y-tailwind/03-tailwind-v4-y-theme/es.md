---
title: Tailwind CSS v4, motor Oxide y configuración @theme
slug: tailwind-v4-y-theme
objective: Configurar sistemas de diseño en Tailwind CSS v4 mediante @import, @theme, variables CSS, oklch y variantes @container.
minutes: 50
---

## Situación real

Mateo es el responsable de *frontend* de una agencia que mantiene veinte webs de clientes con Tailwind. Cada proyecto tiene su `tailwind.config.js` con cientos de líneas, plugins distintos y colores copiados a mano desde Figma. Los colores de marca solo existen como clases de Tailwind, así que cuando un componente escrito en CSS normal necesita el color principal, alguien lo vuelve a copiar en hexadecimal. Con el tiempo, el azul de marca existe en cinco tonos ligeramente distintos.

Además, compilar el CSS del proyecto más grande tarda varios segundos en cada cambio, y para usar *container queries* hay que instalar un plugin aparte. La agencia quiere estandarizar sus proyectos nuevos en Tailwind CSS v4 y definir los tokens de marca una sola vez.

## El concepto

**Configuración en CSS.** Tailwind CSS v4 traslada la configuración al propio CSS. Las tres directivas `@tailwind` se sustituyen por una línea:

```css
@import "tailwindcss";
```

Los tokens de diseño se declaran con la directiva `@theme`, usando espacios de nombres que Tailwind reconoce:

```css
@theme {
  --color-brand: oklch(0.56 0.21 255);
  --font-display: "Inter", sans-serif;
  --breakpoint-3xl: 120rem;
}
```

Cada variable genera **dos cosas**: las utilidades correspondientes (`bg-brand`, `text-brand`, `font-display`, `3xl:`) y una variable CSS real en `:root` (`var(--color-brand)`), utilizable desde cualquier CSS. El token existe una sola vez y sirve tanto a las clases como al CSS escrito a mano.

**El motor Oxide.** La versión 4 reescribió el motor con partes en Rust: las compilaciones completas y, sobre todo, las incrementales son mucho más rápidas. Detecta automáticamente los archivos de contenido, y `@source` permite añadir rutas que no encuentra.

**Colores en `oklch`.** La paleta por defecto usa `oklch()`, un espacio de color perceptualmente uniforme: variar la luminosidad produce pasos visualmente regulares y facilita generar escalas accesibles. `color-mix()` permite derivar variantes, como transparencias, a partir de un token.

**Funciones integradas.** Las *container queries* vienen incluidas: `@container` en el padre y variantes como `@md:grid-cols-2` en los hijos. `@utility` define utilidades propias, `@custom-variant` crea variantes (por ejemplo, un modo oscuro activado por atributo) y `@variant` aplica variantes dentro de CSS.

**Capas y estilos propios.** Tailwind v4 usa capas de cascada nativas (`theme`, `base`, `components`, `utilities`). Un CSS propio **sin capa**, como un *reset* `* { margin: 0; padding: 0; }`, gana a todas las utilidades y anula clases como `p-6`. Los estilos propios se colocan en la capa adecuada.

**Versiones y compatibilidad.** Tailwind v4 está pensado para navegadores modernos (Safari 16.4, Chrome 111 y Firefox 128 o posteriores), porque se apoya en capas, propiedades registradas y `color-mix()`. La versión 4.2, de febrero de 2026, añadió un *plugin* para webpack, nuevas paletas y utilidades de propiedades lógicas, y la 4.3 incorporó utilidades para barras de desplazamiento.

## Ejemplo trabajado

Mateo crea la plantilla base de la agencia. El archivo principal empieza con `@import "tailwindcss";` y, a continuación, un bloque `@theme` con los tokens de marca exportados de Figma: color principal en `oklch(0.56 0.21 255)`, su versión de texto sobre fondo claro, la fuente de títulos y un punto de ruptura extra. Los colores ya no se copian: el componente de carrusel escrito en CSS usa `var(--color-brand)`, el mismo valor que `bg-brand`.

Para el tono de fondo suave, en lugar de inventar otro color usa `color-mix(in oklch, var(--color-brand) 12%, white)`. Para el modo oscuro por atributo, declara `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`.

Las tarjetas de producto usan `@container` en el contenedor y `@md:grid-cols-2` en el contenido, sin *plugin*. Al migrar el primer proyecto, las utilidades de relleno no se aplicaban: un *reset* antiguo sin capa las anulaba. Mateo lo mueve a `@layer base` y el problema desaparece.

Resultados: el archivo de configuración de JavaScript desaparece, el azul de marca existe una sola vez, la compilación incremental pasa de segundos a milisegundos y los nuevos proyectos arrancan con la plantilla en minutos.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Mantener tokens en JavaScript y copiarlos en CSS | Valores duplicados que divergen | Tokens en `@theme`, disponibles como variables |
| CSS propio sin capa | Anula utilidades de Tailwind | Colocarlo en `@layer base` o `components` |
| Instalar el *plugin* de *container queries* | Dependencia innecesaria | Variantes `@container` integradas |
| Inventar colores para cada variante | Paleta incoherente | `color-mix()` a partir del token |
| Ignorar los navegadores mínimos de v4 | Estilos rotos en navegadores antiguos | Comprobar la compatibilidad antes de migrar |

## Criterio profesional

Trata `@theme` como la API de tu sistema de diseño. Todo valor de marca entra por ahí una sola vez y sale como utilidad y como variable. Si alguien necesita escribir un hexadecimal a mano, falta un token.

Aprovecha que todo es CSS estándar. Variables, capas y `color-mix()` funcionan fuera de Tailwind, así que los componentes escritos a mano, las librerías de terceros y Tailwind pueden compartir los mismos tokens.

Antes de adoptar la versión 4 en un proyecto existente, revisa a qué navegadores debe dar servicio. Si una parte relevante de tus usuarios usa navegadores más antiguos que los mínimos, esa restricción pesa más que las ventajas del motor nuevo.

## Checklist

- [ ] La hoja principal usa `@import "tailwindcss"` y no las directivas antiguas.
- [ ] Los tokens de marca se declaran una sola vez en `@theme`.
- [ ] El CSS propio usa `var(--color-…)` en lugar de valores copiados.
- [ ] Los estilos propios están en capas y no anulan utilidades.
- [ ] Se ha comprobado que los navegadores objetivo cumplen los mínimos de v4.

:::callout[Idea clave]{type="key"}
En Tailwind v4 el CSS es la configuración: importa `tailwindcss`, declara los tokens una vez en `@theme` para obtener utilidades y variables, usa `oklch` y `color-mix()` para paletas coherentes, aprovecha las *container queries* integradas y coloca tu CSS propio en capas.
:::
