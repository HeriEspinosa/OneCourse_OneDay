---
title: Accesibilidad desde el prototipo y validación inclusiva
slug: accesibilidad-desde-el-prototipo
objective: Integrar criterios WCAG 2.2 en prototipos y especificaciones y validar con personas con discapacidad y tecnologías de apoyo.
minutes: 50
---

## Situación real

Una semana antes de lanzar el nuevo proceso de compra de Cestia, una auditoría externa de accesibilidad encuentra 31 fallos. Los botones de las franjas miden 20 píxeles, la franja se elige arrastrando, la barra fija del carrito tapa el foco del teclado y el inicio de sesión pide resolver un rompecabezas visual. Corregirlo ahora retrasa el lanzamiento un mes. Además, el departamento legal recuerda que la normativa europea de accesibilidad ya se aplica al comercio electrónico. Inés, la diseñadora, quiere que la accesibilidad entre en el diseño desde el primer boceto, no al final.

## El concepto

**Por qué desde el principio.** Corregir la accesibilidad al final es caro: obliga a rehacer flujos, componentes y textos. Integrarla desde el prototipo cuesta poco y mejora la experiencia de todo el mundo: también de quien usa el móvil con una mano o al sol.

**El marco legal.** La **Ley Europea de Accesibilidad** (*European Accessibility Act*) se aplica desde el 28 de junio de 2025 a muchos productos y servicios, entre ellos el comercio electrónico y la banca. En la práctica, la referencia técnica son las pautas **WCAG** (*Web Content Accessibility Guidelines*) en su nivel AA.

**WCAG 2.2.** Publicada por el W3C en octubre de 2023, añade criterios muy ligados al diseño:

| Criterio | Nivel | Qué pide |
|---|---|---|
| 2.4.11 Foco no oculto (mínimo) | AA | Que el elemento con foco no quede tapado por barras o avisos fijos |
| 2.5.7 Movimientos de arrastre | AA | Una alternativa con un solo toque o clic a todo arrastre |
| 2.5.8 Tamaño del objetivo (mínimo) | AA | Objetivos táctiles de al menos 24 × 24 píxeles CSS, con excepciones |
| 3.2.6 Ayuda consistente | A | La ayuda en el mismo lugar en todas las páginas |
| 3.3.7 Entrada redundante | A | No pedir otra vez datos ya introducidos en el mismo proceso |
| 3.3.8 Autenticación accesible (mínimo) | AA | No exigir pruebas cognitivas, como recordar o transcribir, para identificarse |

A estos se suman criterios clásicos: un contraste de 4,5:1 para el texto normal y de 3:1 para el texto grande y los componentes de la interfaz, no transmitir información solo con el color, un orden de foco lógico y un diseño que se adapte a 320 píxeles de ancho sin desplazamiento horizontal.

**Anotar el prototipo.** El diseño incluye anotaciones de accesibilidad para ingeniería:

- **Estructura:** encabezados y regiones de la página.
- **Foco:** el orden y el aspecto del foco.
- **Nombres accesibles:** etiquetas de botones e iconos.
- **Textos alternativos** de las imágenes.
- **Estados:** seleccionado, deshabilitado y error.
- **Avisos dinámicos:** qué se anuncia al lector de pantalla.

**Comprobar con herramientas y con personas.** Los comprobadores automáticos detectan solo una parte de los problemas. Hacen falta revisiones manuales:

- **Solo con teclado.**
- **Con lector de pantalla:** VoiceOver o NVDA.
- **Con zoom al 200 %.**
- **Con movimiento reducido.**

Y, sobre todo, conviene probar con **personas con discapacidad** que usan tecnologías de apoyo en su día a día. Se reclutan, por ejemplo, a través de asociaciones, se adaptan las sesiones y se remunera su tiempo.

## Ejemplo trabajado

Inés integra la accesibilidad en el siguiente ciclo de diseño.

1. **Revisión del prototipo.** Antes de cualquier prueba, revisa los criterios de WCAG 2.2:
   - Las franjas se eligen arrastrando: se añaden botones de día y hora (2.5.7).
   - Los objetivos de 20 píxeles pasan a 44, por encima del mínimo de 24 (2.5.8).
   - La barra fija del carrito se desplaza cuando el foco llega al final de la página (2.4.11).
2. **Datos y autenticación.** En el pago se pedía otra vez la dirección de entrega: ahora viene rellenada (3.3.7). El rompecabezas visual del inicio de sesión se sustituye por un enlace mágico por correo y llaves de acceso (3.3.8).
3. **Anotaciones.** El prototipo incluye el orden del foco, los nombres accesibles de los botones de franja («Sábado, de 10 a 12, disponible») y el aviso que anuncia el lector al reservar.
4. **Pruebas con personas.** Tres participantes: una persona ciega que usa VoiceOver, otra con baja visión que navega con zoom y una tercera con movilidad reducida que usa el teclado. La persona usuaria de VoiceOver descubre que las franjas completas se anuncian igual que las libres. Se corrige el nombre accesible.
5. **Resultado.** La auditoría previa al lanzamiento encuentra 3 fallos menores, en lugar de 31, y se corrigen en dos días.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Accesibilidad solo al final | Rehacer es caro | Integrarla desde el boceto |
| Confiar solo en comprobadores automáticos | Detectan una parte | Revisar con teclado, lector y zoom |
| Información solo por color | Falla para personas daltónicas | Texto o icono además del color |
| Arrastrar sin alternativa | Excluye a quien no puede arrastrar | Botones de un solo toque |
| Pruebas cognitivas al identificarse | Barreras para muchas personas | Enlaces mágicos o llaves de acceso |
| No incluir personas con discapacidad | Se pierden los problemas reales | Reclutarlas y remunerarlas |

## Criterio profesional

Quien diseña con criterio trata la accesibilidad como un requisito desde el primer boceto, no como una auditoría final. Conoce los criterios de WCAG 2.2 que afectan al diseño, anota el prototipo para ingeniería y comprueba con teclado, lector de pantalla y zoom. Prueba con personas con discapacidad y entiende que cumplir la norma es el mínimo, no el objetivo.

## Checklist

- [ ] El contraste cumple 4,5:1 y 3:1.
- [ ] La información no depende solo del color.
- [ ] Los objetivos táctiles miden al menos 24 × 24 píxeles CSS.
- [ ] Todo arrastre tiene alternativa.
- [ ] El foco es visible y no queda oculto.
- [ ] La identificación no exige pruebas cognitivas.
- [ ] El prototipo tiene anotaciones de accesibilidad.
- [ ] Se ha probado con personas con discapacidad.

:::callout[Idea clave]{type="key"}
La accesibilidad empieza en el prototipo: aplica WCAG 2.2 AA, anota el diseño para ingeniería y valida con teclado, lector de pantalla y personas con discapacidad antes de lanzar.
:::
