---
title: Color semántico, espacio oklch y modo oscuro accesible
slug: color-superficies-y-modo-oscuro
objective: Asignar roles semánticos de color en oklch y diseñar superficies en modo oscuro sin depender únicamente del color.
minutes: 45
---

## Roles semánticos frente a colores literales

Asignar códigos hexadecimales o nombres literales (`--azul-600`, `--gris-oscuro`) directamente a botones y tarjetas acopla el diseño a un único tema. Las interfaces profesionales separan la paleta base de los **roles semánticos** —una práctica estandarizada hoy en Figma Variables y en la especificación **W3C Design Tokens (DTCG 2025.10)**—:

| Rol semántico | Qué gobierna | Proporción y regla de contraste |
|---|---|---|
| **Superficie** (`surface`, `surface-elevated`) | Lienzo base, tarjetas, paneles y modales | 60–70 % del área; tonos neutros con baja saturación |
| **Texto** (`text-primary`, `text-secondary`) | Títulos, párrafos y metadatos | ≥ 4,5:1 sobre su superficie asignada (WCAG 2.2 AA) |
| **Borde** (`border-subtle`, `border-control`) | Separadores y contorno de campos interactivos | ≥ 3:1 en bordes de inputs y botones (WCAG 1.4.11) |
| **Acento** (`accent`, `accent-hover`) | Acción primaria, enlaces y anillo de foco | ~10 % del área; reservado para guiar la interacción |
| **Estado** (`success`, `warning`, `danger`, `info`) | Confirmaciones, avisos y errores | Siempre emparejado con icono o texto explícito |

## Por qué `oklch` reemplaza a HSL en diseño UI

HSL engaña al ojo humano: un amarillo `hsl(60 100% 50%)` y un azul `hsl(240 100% 50%)` comparten el mismo `50%` de luminosidad matemática, pero su brillo percibido y su contraste WCAG contra blanco son completamente distintos.

El espacio **`oklch(L C H)`** (CSS Color 4, nativo en navegadores modernos y base de Tailwind CSS v4) es **perceptualmente uniforme**:

- **`L` (Lightness, `0`–`1`)**: brillo percibido real. Dos tonos con el mismo `L` entregan un contraste casi idéntico aunque cambies el matiz `H`.
- **`C` (Chroma, `0`–`0.37`)**: pureza cromática, ideal para desaturar acentos en modo oscuro sin alterar el brillo.
- **`H` (Hue, `0`–`360`)**: ángulo de matiz en el círculo cromático.

```css
:root {
  --surface: oklch(0.99 0.004 250);
  --surface-elevated: oklch(1 0 0);
  --text-primary: oklch(0.21 0.02 255);
  --accent: oklch(0.51 0.21 260);
}

[data-theme="dark"] {
  --surface: oklch(0.17 0.015 255);
  --surface-elevated: oklch(0.22 0.015 255);
  --text-primary: oklch(0.94 0.01 255);
  --accent: oklch(0.75 0.14 255);
}
```

## Daltonismo: nunca depender solo del color

Alrededor del **8 % de los hombres** y **0,5 % de las mujeres** presentan algún tipo de deficiencia en la visión del color, principalmente confusión rojo-verde (deuteranopía y protanopía). El criterio **WCAG 1.4.1 (Uso del color)** exige que ninguna información, estado o error dependa únicamente del matiz.

- `✗` Un punto verde o rojo junto al nombre de un servidor, o un input con borde rojo sin mensaje ni símbolo.
- `✓` Combinar color de estado con al menos otra pista redundante: etiqueta textual breve («Error de pago»), icono con silueta distinta (triángulo, cruz, verificación) o subrayado en enlaces dentro de párrafos.

## Modo oscuro sin negros puros agresivos

El negro absoluto (`#000000`) con texto blanco puro (`#ffffff`, `21:1`) provoca **halación** —un halo luminoso borroso alrededor de las letras— que fatiga especialmente a personas con astigmatismo y además impide proyectar sombras más oscuras.

Diseña el modo oscuro con tres reglas concretas:

1. **Superficies en gris pizarra profundo** (`oklch(0.16–0.20 ...)` o `#0f172a` / `#121212`) con tinta blanco suave (`#e2e8f0`–`#f8fafc`, logrando `11:1`–`15:1` cómodos).
2. **Elevación por claridad, no por sombra**: cuanto más cerca está un plano del usuario (lienzo → tarjeta → popover → modal), ligeramente **mayor** es su luminosidad `L`, reforzada con un borde sutil.
3. **Acentos más claros y menos saturados**: sube `L` y reduce `C` en `oklch` para mantener ≥ 4,5:1 sin vibración óptica sobre fondos oscuros.

:::callout[Remapeo semántico frente a inversión automática]{type="key"}
Invertir colores mecánicamente (con filtros o rotando escalas 1:1) destruye los acentos de marca y vuelve invisibles las sombras. Mantén un único conjunto de roles semánticos y reasigna sus valores `oklch` por tema.
:::
