---
title: Microcopy bilingüe e internacionalización
slug: microcopy-bilingue-e-i18n
objective: Preparar los textos de la interfaz para varios idiomas con mensajes ICU, formatos locales, contexto para traducción y controles automáticos.
minutes: 50
---

## Situación real

PulseFlow publica cada dos semanas en inglés y en español. En la última versión llegaron a producción tres fallos: el diálogo «¿Eliminar Lanzamiento Q3 y sus tareas?» perdió el número de tareas en español; el menú mostraba «Settings» en la versión española, y el botón «Eliminar definitivamente el proyecto seleccionado» no cabía en móvil. Además, un cliente de México se quejó de que el producto le hablaba «como en España». Irene y Diego quieren que el producto sea bilingüe por diseño, no por traducción de última hora.

## El concepto

**Internacionalizar y localizar.** **Internacionalizar** (i18n) es preparar el producto para cualquier idioma: textos fuera del código, formatos de fecha y número según la configuración regional y diseños que admiten textos más largos. **Localizar** (l10n) es adaptar a un idioma y mercado concretos: traducción, tono, moneda y referencias culturales. Sin la primera, la segunda se convierte en una lista de parches.

**Mensajes completos, nunca concatenados.** Concatenar `"Eliminar " + n + " archivo(s)"` rompe el orden, el género y el plural en otros idiomas. Se escribe el mensaje entero con variables en formato **ICU MessageFormat**:

```text
{count, plural,
  one {Se eliminará # tarea}
  other {Se eliminarán # tareas}
}
```

Cada idioma tiene sus propias categorías de plural según CLDR: el inglés distingue `one` y `other`, mientras que el árabe tiene seis. Las bibliotecas habituales (`Intl.PluralRules`, FormatJS, i18next con ICU) aplican esas reglas.

**Formatos locales.** Fechas, números y monedas se formatean con la configuración regional, por ejemplo con `Intl.DateTimeFormat` y `Intl.NumberFormat`. La fecha `03/04/2026` es el 3 de abril en España y el 4 de marzo en Estados Unidos; `1.234,56 €` y `$1,234.56` siguen convenciones distintas. Nunca se escribe una fecha o un importe formateado dentro de un texto.

**Espacio para crecer.** El español suele ocupar entre un 20 % y un 30 % más que el inglés, y los textos muy cortos pueden duplicarse o más («Save» → «Guardar»). Se diseña con anchos flexibles, se evita truncar con puntos suspensivos los textos críticos y se usan propiedades CSS lógicas (`margin-inline-start`) para soportar idiomas de derecha a izquierda.

**Contexto para quien traduce.** Una clave como `button.close` no dice si cierra una ventana o un trato. Cada cadena lleva una descripción, el límite de caracteres, el significado de cada variable y, si es posible, una captura. Un **glosario** fija los términos del producto («workspace» → «espacio de trabajo») para que no cambien entre pantallas.

**Una decisión de tono por mercado.** En español hay que decidir entre tú y usted, y entre un español neutro o variantes regionales. Una guía para todos los mercados hispanohablantes suele elegir un español neutro: evita expresiones locales y verbos como «coger» o «platicar», y usa el mismo trato en todo el producto.

**Controles automáticos.** La **pseudolocalización** sustituye los textos por versiones alargadas con acentos («[Ŝéţţîñĝš ~~~]») para detectar textos fijos en el código y cortes antes de traducir. En la integración continua, una auditoría compara los archivos de idioma y bloquea la publicación si faltan claves o variables.

## Ejemplo trabajado

1. **Inventario.** Diego extrae 640 cadenas; encuentra 37 escritas directamente en el código y 12 concatenaciones.
2. **Mensajes ICU.** Irene reescribe las concatenaciones como mensajes completos con plural, por ejemplo «¿Eliminar {projectName} y sus {taskCount} tareas?».
3. **Contexto y glosario.** Cada cadena nueva incluye una descripción y un límite de caracteres; el glosario fija 45 términos.
4. **Tono.** Elige el tuteo y un español neutro; revisa 80 cadenas con expresiones solo de España.
5. **Controles.** La pseudolocalización revela 9 cortes en botones. Una auditoría en la integración continua bloquea la publicación si falta una traducción o una variable, y avisa si un texto supera un 30 % de expansión.

En los tres meses siguientes no llega a producción ningún texto sin traducir ni ninguna variable perdida.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Concatenar fragmentos | Rompe gramática y plural | Mensajes ICU completos |
| Fechas e importes en el texto | Formatos ambiguos | `Intl.DateTimeFormat` y `Intl.NumberFormat` |
| Diseñar solo en inglés | Cortes en otros idiomas | Anchos flexibles y pseudolocalización |
| Claves sin contexto | Traducciones erróneas | Descripción, límite y captura |
| Términos distintos en cada pantalla | Confunde | Glosario del producto |
| Revisar traducciones a mano | Los fallos llegan a producción | Auditoría automática en CI |

## Criterio profesional

Quien escribe para un producto bilingüe con criterio diseña los textos para cualquier idioma desde el principio: mensajes completos con variables, formatos locales, espacio para crecer y contexto para quien traduce. Toma decisiones explícitas de tono por mercado y confía la consistencia a herramientas, como la pseudolocalización y la auditoría automática, no a la memoria del equipo.

## Checklist

- [ ] No hay textos escritos directamente en el código.
- [ ] No hay concatenaciones; se usan mensajes ICU.
- [ ] Los plurales siguen las reglas de cada idioma.
- [ ] Fechas, números y monedas usan la configuración regional.
- [ ] Los diseños admiten un 30 % más de texto.
- [ ] Cada cadena tiene contexto y límite de caracteres.
- [ ] Hay un glosario y una decisión de tono por mercado.
- [ ] La integración continua bloquea traducciones o variables que faltan.

:::callout[Idea clave]{type="key"}
Un producto bilingüe se diseña, no se traduce al final: mensajes completos con variables, formatos locales, espacio para crecer, contexto para traducir y una auditoría automática que impide publicar textos o variables que faltan.
:::
