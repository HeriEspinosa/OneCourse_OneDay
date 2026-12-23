---
title: Temas, modo oscuro y contraste accesible
slug: temas-y-contraste-accesible
objective: Diseñar temas claro, oscuro y multimarca sobre tokens semánticos y verificar automáticamente su contraste WCAG 2.2 AA.
minutes: 50
---

## Situación real

Acme quiere lanzar en un mes el modo oscuro y, además, una segunda marca para su línea de empresas. La primera propuesta de diseño invierte los colores: fondo negro puro, texto blanco puro y el mismo azul de los botones. En las pruebas, el texto secundario apenas se lee en oscuro, los bordes de los campos desaparecen y el nuevo verde de marca deja el texto de los botones ilegible. Rubén, ingeniero del sistema de diseño, quiere que cada tema sea correcto por construcción y que el contraste se compruebe solo.

## El concepto

**Los temas pivotan en los tokens semánticos.** Un tema es un conjunto de valores para los mismos tokens semánticos. `color.surface.page` o `color.text.muted` existen en todos los temas; lo que cambia es a qué primitivo apuntan en cada modo. Los componentes no saben qué tema está activo: consumen siempre los mismos nombres.

**El modo oscuro no es una inversión.** Algunas pautas para diseñarlo bien:

- **Evitar el negro puro** como fondo: con texto blanco puro provoca un contraste excesivo y halos en algunas pantallas. Suelen usarse grises muy oscuros.
- **Expresar la elevación con superficies algo más claras,** ya que las sombras apenas se ven sobre fondo oscuro.
- **Desaturar o aclarar los colores de acción,** que sobre fondo oscuro vibran o pierden contraste.
- **Volver a comprobar el contraste:** un par que pasa en claro puede fallar en oscuro.

**Multimarca.** Una segunda marca es otro modo más: los mismos semánticos con otros primitivos. Si la arquitectura de tres niveles está bien hecha, añadir una marca no exige tocar componentes.

**El contraste según WCAG 2.2.** La norma define la **luminancia relativa** de un color a partir de sus canales sRGB linealizados, y el **ratio de contraste** como `(L clara + 0,05) / (L oscura + 0,05)`, que va de 1 a 21. Los mínimos de nivel AA son:

| Elemento | Mínimo | Criterio |
|---|---|---|
| Texto normal | 4,5:1 | 1.4.3 |
| Texto grande (18 pt, o 14 pt en negrita) | 3:1 | 1.4.3 |
| Componentes de interfaz y gráficos (bordes de campos, iconos, foco) | 3:1 | 1.4.11 |

El ratio no se redondea a favor: 4,49 no cumple 4,5. Existe un método alternativo en estudio para una futura versión de las pautas, pero hoy la referencia exigible es WCAG 2.2.

**Respetar la preferencia del usuario.** La consulta `prefers-color-scheme` permite partir de la preferencia del sistema operativo, pero el usuario debe poder elegir y su elección debe recordarse. La propiedad CSS `color-scheme` indica al navegador qué temas admite la página, para que los controles nativos y las barras de desplazamiento se adapten.

**Automatizar la comprobación.** El sistema define una lista de parejas que deben cumplir contraste (texto sobre superficie, texto sobre botón, borde de campo sobre superficie) y la integración continua las comprueba en cada modo con cada cambio de tokens.

## Ejemplo trabajado

Rubén monta la auditoría automática y la ejecuta sobre la primera propuesta.

1. **Parejas.** Define cuatro parejas críticas: texto principal sobre página, texto secundario sobre página, texto del botón sobre el botón y borde del campo sobre página.
2. **Modo claro.** El texto principal da 17,85:1 y el secundario, `#767676` sobre blanco, 4,54:1: pasa, pero por muy poco. El borde del campo, `#94a3b8`, da 2,56:1 y no llega al 3:1 que exigen los componentes. Se oscurece.
3. **Modo oscuro.** El texto secundario, `#64748b` sobre `#0f172a`, da 3,75:1 y falla. Se aclara el gris. El fondo pasa del negro puro a un gris azulado muy oscuro y el azul del botón se aclara a `#60a5fa`, con texto oscuro: 7,02:1.
4. **Nueva marca.** El verde `#16a34a` con texto blanco da 3,30:1: falla para texto normal. Diseño elige un verde más oscuro para el fondo del botón y mantiene el verde claro para ilustraciones.
5. **Integración continua.** La auditoría pasa a ser una compuerta: ningún cambio de tokens se fusiona con parejas por debajo del mínimo.

El modo oscuro y la segunda marca se lanzan sin incidencias de contraste en la auditoría externa.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Invertir los colores | Contrastes rotos y fatiga visual | Diseñar el modo oscuro con criterio |
| Componentes que conocen el tema | Duplicación y errores | Temas solo en los tokens semánticos |
| Comprobar el contraste solo en claro | El oscuro falla | Auditar cada modo |
| Olvidar bordes e iconos | Fallan el 3:1 de componentes | Incluirlos en las parejas |
| Redondear a favor | 4,49 no es 4,5 | Comparar el valor exacto |
| Ignorar la elección del usuario | Experiencia impuesta | `prefers-color-scheme` más elección guardada |

## Criterio profesional

Quien diseña temas con criterio los construye en el nivel semántico, de modo que los componentes no cambien al añadir un modo o una marca. Diseña el modo oscuro de verdad, sin invertir colores, y comprueba el contraste de texto y componentes en cada modo con la fórmula de WCAG. Convierte esa comprobación en una compuerta automática y respeta la preferencia del usuario.

## Checklist

- [ ] Los temas cambian solo los valores de los tokens semánticos.
- [ ] Los componentes no saben qué tema está activo.
- [ ] El modo oscuro no usa negro puro ni colores invertidos.
- [ ] El texto normal cumple 4,5:1 en cada modo.
- [ ] Los bordes, iconos y foco cumplen 3:1.
- [ ] Los ratios no se redondean a favor.
- [ ] La CI audita el contraste de cada modo.
- [ ] El usuario puede elegir tema y se recuerda su elección.

:::callout[Idea clave]{type="key"}
Un tema es otro conjunto de valores para los mismos tokens semánticos. Diseña el modo oscuro de verdad y comprueba en CI el contraste WCAG 2.2 de cada pareja en cada modo: 4,5:1 para texto y 3:1 para componentes.
:::
