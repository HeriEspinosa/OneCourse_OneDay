---
title: Tipografía de interfaz, escala modular y contraste WCAG 2.2
slug: tipografia-y-legibilidad
objective: Calcular escalas tipográficas modulares, longitudes de línea legibles y contraste de texto según WCAG 2.2 AA.
minutes: 50
---

## Situación real

Mateo diseña el panel de Cifra, una aplicación de finanzas para pymes. Los clientes se quejan de que «cuesta leerlo». Al revisarlo, Mateo encuentra once tamaños de texto distintos (13, 14, 15, 17 px…), subtítulos que apenas se distinguen del cuerpo, párrafos de ayuda de 120 caracteres por línea y textos de ayuda en gris claro sobre blanco. En la tabla de movimientos, las cifras bailan al actualizarse porque cada dígito tiene un ancho distinto. Un cliente con baja visión ha escrito al soporte: no puede leer los textos de los campos del formulario.

## El concepto

**Tipografía funcional.** En producto, la tipografía busca reconocimiento rápido y cero ambigüedad. Una buena fuente de interfaz tiene una altura de x generosa, formas abiertas y distingue bien `1`, `I`, `l` y `0`, `O`. Para precios, métricas y tablas se activan las **cifras tabulares** (`font-variant-numeric: tabular-nums`): todos los dígitos ocupan el mismo ancho y las columnas no se mueven.

**Escala modular.** Parte de un tamaño base (normalmente 16 px = `1rem`) y multiplica cada nivel por una razón constante:

> tamaño(n) = base × rⁿ

| Razón | Nombre | Niveles 0 / +1 / +2 (base 16 px) | Contexto |
|---|---|---|---|
| 1,125 | Segunda mayor | 16 / 18 / 20,3 px | Paneles densos y tablas |
| 1,200 | Tercera menor | 16 / 19,2 / 23 px | Aplicaciones de uso general |
| 1,250 | Tercera mayor | 16 / 20 / 25 px | Webs de producto y comercio |

Se limita a cinco o seis pasos y se expresa en `rem` para respetar el tamaño que el usuario configuró en su navegador. El texto de lectura no baja de 16 px y los metadatos, de 12–14 px.

**Longitud de línea e interlineado.**

- **Medida:** entre **45 y 75 caracteres por línea** para lectura continua, con un punto óptimo en torno a 60–65 (`max-inline-size: 65ch`).
- **Interlineado:** varía de forma **inversa** al tamaño. Cuerpo de 16 px: `1.5`. Subtítulos de 20–24 px: `1.25–1.35`. Titulares de 32–48 px: `1.1–1.2`. Se declara sin unidad para que los hijos hereden el factor.

**Contraste según WCAG 2.2 AA.** La relación de contraste compara la luminancia relativa del color más claro (L₁) y del más oscuro (L₂), de 1:1 a 21:1:

> contraste = (L₁ + 0,05) ÷ (L₂ + 0,05)

| Elemento | Mínimo AA | Referencia AAA | Criterio |
|---|---|---|---|
| Texto normal (menos de 24 px, o menos de 18,66 px en negrita) | 4,5:1 | 7:1 | 1.4.3 |
| Texto grande (24 px o más, o 18,66 px o más en negrita) | 3:1 | 4,5:1 | 1.4.3 |
| Componentes de interfaz e iconos informativos | 3:1 | — | 1.4.11 |

El criterio 1.4.3 se aplica también a los textos de ayuda y a los *placeholder* visibles. Los pesos muy finos reducen el contraste percibido aunque el cálculo esté en el límite.

## Ejemplo trabajado

Mateo rehace la tipografía del panel:

1. **Escala.** Elige la razón 1,2 por ser una aplicación de uso general con tablas: 13,3 px (metadatos, `0.833rem`), 16 px (cuerpo), 19,2 px (subtítulo), 23 px (título de sección) y 27,6 px (título de página). Pasa de once tamaños a cinco.
2. **Cifras.** Activa `tabular-nums` en la tabla de movimientos y alinea las cantidades a la derecha.
3. **Medida e interlineado.** Limita los textos de ayuda a `65ch` con `line-height: 1.5`; los títulos pasan a `1.2`.
4. **Contraste.** El gris de los textos de ayuda, `#94a3b8` sobre blanco, da unos 2,6:1 y no cumple. Lo cambia por `#475569`, que da unos 7,6:1. Los *placeholder* pasan a `#64748b`, unos 4,8:1, y además añade etiquetas visibles a todos los campos para no depender del *placeholder*.

En la siguiente ronda de pruebas, el tiempo para encontrar un movimiento concreto baja un 30 % y el cliente con baja visión confirma que puede usar los formularios.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Tamaños arbitrarios | Jerarquías blandas e inconsistentes | Escala modular de cinco o seis pasos |
| Tamaños en px fijos | Ignora el tamaño configurado por el usuario | Usar `rem` |
| Líneas de más de 75 caracteres | El lector pierde el renglón siguiente | Limitar a unos 65 caracteres |
| `line-height: 1.5` en titulares grandes | Las líneas parecen frases sueltas | Interlineado inverso al tamaño |
| Gris claro en textos de ayuda o *placeholder* | No cumple 4,5:1 | Comprobar el contraste de todo el texto |
| Cifras proporcionales en tablas | Las columnas bailan | `tabular-nums` |

## Criterio profesional

Quien diseña tipografía de interfaz con criterio busca que el texto se lea sin esfuerzo y se escanee rápido. Trabaja con una escala cerrada y pocos pasos, en unidades relativas, y ajusta la medida y el interlineado según el tamaño. Comprueba el contraste de todo el texto, incluidos ayudas, *placeholder* y estados deshabilitados que transmiten información, en lugar de confiar en el ojo. Usa cifras tabulares donde se comparan números. Y prueba con personas con distintas capacidades visuales, porque el texto es la mayor parte de casi cualquier interfaz.

## Checklist

- [ ] Hay una escala modular de cinco o seis pasos en `rem`.
- [ ] El texto de lectura mide al menos 16 px.
- [ ] Los bloques de texto no superan los 75 caracteres por línea.
- [ ] El interlineado es mayor en el cuerpo y menor en los titulares, sin unidad.
- [ ] Todo el texto normal cumple 4,5:1, y el grande, 3:1.
- [ ] Los *placeholder* y textos de ayuda también cumplen el contraste.
- [ ] Las tablas numéricas usan cifras tabulares.

:::callout[Idea clave]{type="key"}
Una buena tipografía de interfaz es predecible: una escala modular corta en `rem`, líneas de 45–75 caracteres, interlineado inverso al tamaño y contraste mínimo de 4,5:1 para el texto normal, incluidos ayudas y *placeholder*.
:::
