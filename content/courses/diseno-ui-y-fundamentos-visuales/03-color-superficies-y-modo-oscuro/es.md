---
title: Color semántico, espacio oklch y modo oscuro accesible
slug: color-superficies-y-modo-oscuro
objective: Asignar roles semánticos de color en oklch y diseñar superficies en modo oscuro sin depender únicamente del color.
minutes: 50
---

## Situación real

Daniela es diseñadora en Rumbo, una app de reservas de viajes. El equipo lanza el modo oscuro invirtiendo los colores automáticamente: el fondo pasa a negro puro, el texto a blanco puro, el azul de marca se vuelve casi invisible y las sombras de las tarjetas desaparecen. Las quejas llegan en días: «me cansa la vista», «no sé qué está seleccionado». Además, el estado de los vuelos se indica solo con un punto verde o rojo, y un usuario con daltonismo ha perdido un vuelo porque no distinguía «retrasado» de «a tiempo». Los colores están escritos a mano en 340 sitios del código.

## El concepto

**Roles semánticos frente a colores literales.** Escribir códigos de color directamente en los componentes ata el diseño a un solo tema. Las interfaces profesionales separan la **paleta base** de los **roles semánticos**, una práctica habitual en las variables de Figma y en la especificación de *design tokens* del W3C Design Tokens Community Group:

| Rol | Qué gobierna | Regla |
|---|---|---|
| Superficie (`surface`, `surface-elevated`) | Lienzo, tarjetas, paneles, modales | 60–70 % del área; neutros poco saturados |
| Texto (`text-primary`, `text-secondary`) | Títulos, párrafos, metadatos | Al menos 4,5:1 sobre su superficie |
| Borde (`border-subtle`, `border-control`) | Separadores y contornos de controles | Al menos 3:1 en controles (WCAG 1.4.11) |
| Acento (`accent`, `accent-hover`) | Acción principal, enlaces, foco | En torno al 10 % del área |
| Estado (`success`, `warning`, `danger`, `info`) | Confirmaciones, avisos, errores | Siempre con icono o texto |

**Por qué `oklch`.** En HSL, un amarillo y un azul con la misma «luminosidad» del 50 % se perciben con brillos muy distintos. El espacio `oklch(L C H)` de CSS Color 4, compatible con los navegadores actuales y usado por defecto en la paleta de Tailwind CSS v4, es **perceptualmente uniforme**:

- **L** (0–1): brillo percibido. Dos colores con la misma L dan un contraste muy parecido aunque cambie el matiz.
- **C** (croma): pureza del color; permite desaturar acentos sin cambiar su brillo.
- **H** (0–360): matiz.

```css
:root {
  --surface: oklch(0.99 0.004 250);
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

**No depender solo del color.** Alrededor del 8 % de los hombres y del 0,5 % de las mujeres tienen alguna deficiencia en la visión del color, sobre todo rojo-verde. El criterio **WCAG 1.4.1** exige que ninguna información dependa solo del color: se añade texto, un icono con forma distinta o subrayado en los enlaces dentro de párrafos.

**Modo oscuro sin negro puro.** El negro absoluto con blanco puro (21:1) provoca halación —un halo borroso alrededor de las letras— que cansa, sobre todo con astigmatismo, e impide usar sombras. Tres reglas:

1. **Superficies en gris muy oscuro** (L de 0,16 a 0,20 en `oklch`, o `#121212`) con texto blanco suave, con contrastes de 11:1 a 16:1.
2. **Elevación por claridad:** cuanto más cerca del usuario (lienzo, tarjeta, menú, modal), un poco más clara la superficie, con un borde sutil.
3. **Acentos más claros y menos saturados:** se sube L y se baja C para mantener 4,5:1 sin vibración.

Nunca se invierte el color de forma automática: se mantienen los roles y se reasignan sus valores por tema.

## Ejemplo trabajado

Daniela rehace el sistema de color en tres semanas:

1. **Tokens semánticos.** Sustituye los 340 colores escritos a mano por 18 roles. Cada componente usa roles, nunca colores literales.
2. **Dos temas.** Define los valores en `oklch` para el tema claro y el oscuro. En oscuro, el lienzo usa L 0,17; las tarjetas, 0,22; los menús, 0,26.
3. **Acento.** El azul de marca `oklch(0.51 0.21 260)` daba un contraste insuficiente sobre el fondo oscuro; en el tema oscuro pasa a `oklch(0.75 0.14 255)`, que supera 4,5:1.
4. **Estados de vuelo.** Cada estado combina color, icono y texto: «A tiempo» con un círculo y verificación, «Retrasado 40 min» con un triángulo, «Cancelado» con una cruz.
5. **Prueba.** Revisa todas las pantallas con un simulador de daltonismo y en escala de grises: la información sigue siendo comprensible sin color.

Las quejas por fatiga visual desaparecen y el equipo puede crear un tercer tema de alto contraste en dos días.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Colores literales en los componentes | Cada tema obliga a tocar cientos de sitios | Roles semánticos |
| Invertir los colores automáticamente | Rompe acentos y sombras | Reasignar los valores de los roles por tema |
| Negro puro con blanco puro | Halación y fatiga | Grises oscuros y blancos suaves |
| Estados solo con color | Excluye a personas con daltonismo | Color más icono o texto |
| Usar HSL para igualar contrastes | La luminosidad de HSL no es la percibida | `oklch`, con L perceptual |
| Usar el mismo acento en ambos temas | Contraste insuficiente en oscuro | Subir L y bajar C en el tema oscuro |

## Criterio profesional

Quien diseña el color con criterio piensa en funciones, no en tonos: superficie, texto, borde, acento y estado. Define los roles una vez y reasigna sus valores por tema, en un espacio de color que se comporte como la percepción humana. Comprueba el contraste de cada combinación en cada tema y nunca confía solo en el color para transmitir información. Diseña el modo oscuro como un tema propio, con elevación por claridad y acentos ajustados, y lo prueba con simuladores de daltonismo y con personas reales.

## Checklist

- [ ] Los componentes usan roles semánticos, no colores literales.
- [ ] Cada tema reasigna los valores de los mismos roles.
- [ ] Los valores están definidos en `oklch`.
- [ ] Todo el texto cumple 4,5:1 y los controles 3:1 en cada tema.
- [ ] Ningún estado o información depende solo del color.
- [ ] El modo oscuro usa grises oscuros, elevación por claridad y acentos ajustados.
- [ ] He revisado las pantallas con un simulador de daltonismo.

:::callout[Idea clave]{type="key"}
El color se diseña por roles, no por tonos. Define superficie, texto, borde, acento y estado en `oklch`, reasigna sus valores en cada tema, no transmitas información solo con color y diseña el modo oscuro con grises profundos y elevación por claridad.
:::
