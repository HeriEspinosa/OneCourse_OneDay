---
title: Narrativa, anotación y gráficos accesibles
slug: narrativa-anotacion-y-graficos-accesibles
objective: Estructurar una presentación de datos con gran idea, SCQA y anotaciones, y publicar gráficos accesibles con texto alternativo y tabla de datos.
minutes: 50
---

## Situación real

Has terminado el análisis del trimestre: 40 gráficos exploratorios, tres hallazgos importantes y una recomendación clara. Tienes 15 minutos ante el consejo el jueves, y después el informe se publicará en la web corporativa, donde lo leerán clientes, inversores y personas que usan lectores de pantalla o el móvil. Tu borrador actual empieza con la metodología, tiene diapositivas con cuatro gráficos y tres mensajes, y los valores del gráfico interactivo solo aparecen al pasar el ratón. Te piden que la historia se entienda a la primera y que el informe publicado sea accesible.

## El concepto

**Exploratorio frente a explicativo.** El análisis exploratorio sirve para encontrar: se hacen decenas de gráficos y la mayoría se descartan. El explicativo sirve para comunicar a otros lo que encontraste, con los pocos gráficos que lo prueban. El error más común es presentar el proceso de exploración en lugar de las conclusiones; el resto va al anexo.

**La gran idea.** Antes de abrir la herramienta de diapositivas, escribe en una frase tu punto de vista y lo que está en juego: «Si no reducimos el onboarding a 14 días, perderemos 1,2 M € en renovaciones este año». Si no cabe en una frase, todavía no sabes qué quieres que la audiencia sepa y haga.

**Estructura SCQA.** Barbara Minto propuso ordenar el mensaje en cuatro pasos: **Situación** (el contexto que todos aceptan), **Complicación** (lo que ha cambiado o el problema), **Pregunta** (lo que hay que decidir) y **Respuesta** (tu recomendación). Para audiencias ejecutivas se puede adelantar la respuesta y usar el resto como argumentación.

**Una idea por diapositiva y títulos de acción.** Cada diapositiva tiene un mensaje principal, y el título lo enuncia: «Las devoluciones bajaron un 18 % tras simplificar las tallas». Si alguien solo lee los títulos, debe entender la historia completa.

**Anotación y revelado progresivo.** Las anotaciones explican el porqué justo donde ocurre: «Cambio de pasarela: 9 días de errores» junto a la caída de marzo. Para gráficos complejos, el revelado por pasos (ejes, serie de referencia, serie importante) dirige la atención. El color de cada categoría se mantiene igual en todo el documento.

**Gráficos accesibles en la web.** Un gráfico publicado debe funcionar para todas las personas:

- **Texto alternativo** que dé el tipo de gráfico y el hallazgo, no su aspecto, y un enlace a una **tabla de datos** accesible o a una descripción larga.
- **No depender solo del color** (WCAG 1.4.1): etiquetas directas, formas o patrones.
- **Contraste**: 4,5:1 para el texto y 3:1 para las marcas necesarias (1.4.3 y 1.4.11).
- **Interacción con teclado**: si los valores aparecen en *tooltips*, deben alcanzarse también con el teclado y en pantallas táctiles, no solo con el ratón.
- **Movimiento controlable**: si un gráfico se anima automáticamente más de 5 segundos, debe poder pausarse (2.2.2).
- **Diseño adaptable**: en el móvil, barras horizontales con etiquetas legibles y menos categorías en lugar de letra diminuta.

En la Unión Europea, la Ley Europea de Accesibilidad se aplica desde el 28 de junio de 2025 a muchos servicios digitales, y las pautas WCAG son la referencia técnica habitual.

## Ejemplo trabajado

Reestructuración de la presentación del trimestre:

1. **Gran idea:** «El onboarding lento explica el 62 % del churn Enterprise; reducirlo a 14 días protege 1,2 M € en renovaciones».
2. **SCQA:** Situación: los ingresos crecen un 8 % y la base de clientes es sana. Complicación: el churn Enterprise casi se duplicó en Q4. Pregunta: ¿qué hacemos antes de las renovaciones de marzo? Respuesta: dos especialistas de onboarding y revisión semanal.
3. **Guion:** cinco diapositivas, una idea en cada una, escritas primero como títulos de acción en notas adhesivas. De los 40 gráficos quedan cuatro; el resto pasa al anexo.
4. **Anotación:** el gráfico de churn marca el cambio de proceso de octubre y la meta del 2 % con una línea discontinua.
5. **Versión web:** texto alternativo «Gráfico de barras: el 62 % de las bajas Enterprise de Q4 corresponde a cuentas con onboarding de más de 30 días. Datos en la tabla siguiente», tabla HTML con los valores, *tooltips* accesibles con el teclado y paleta azul-naranja con etiquetas directas.
6. **Ensayo:** se presenta a una persona de otro equipo; lo que no entiende se reescribe.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Corrección |
|---|---|---|
| Presentar la exploración completa | El hallazgo se diluye | Solo los gráficos que prueban el mensaje |
| Empezar por la metodología | La audiencia se pierde antes de saber por qué importa | SCQA o la respuesta primero |
| Varias ideas por diapositiva | Nadie sabe qué recordar | Una idea y un título de acción |
| Cambiar el color de una categoría | Errores de lectura | Paleta fija para todo el documento |
| Texto alternativo «gráfico» | El lector de pantalla no transmite nada | Tipo de gráfico, hallazgo y tabla |
| Valores solo en *hover* | Inaccesibles con teclado y en el móvil | Etiquetas visibles o foco con teclado |
| Cerrar con «¿Preguntas?» | No hay decisión | Recomendación, responsable, plazo y métrica |

## Criterio profesional

Empieza por la audiencia y la decisión que debe tomar, no por los gráficos que ya tienes. Un consejo necesita la conclusión y el riesgo; un equipo técnico, el detalle del método. El mismo análisis puede requerir dos presentaciones distintas.

Ensaya con alguien que no conozca los datos y pídele que te cuente la historia al terminar. Si no menciona la gran idea, la estructura no funciona todavía.

Trata la accesibilidad como parte del diseño, no como una revisión final: el texto alternativo y la tabla de datos se escriben a la vez que el gráfico, y la paleta accesible se elige desde el principio. Además, una buena descripción textual mejora la comprensión de todas las personas, no solo de quienes usan lectores de pantalla.

## Checklist

- La gran idea cabe en una frase con punto de vista y lo que está en juego.
- El mensaje sigue SCQA o adelanta la respuesta para audiencias ejecutivas.
- Cada diapositiva tiene una idea y un título de acción.
- Las anotaciones explican los cambios donde ocurren.
- Cada categoría mantiene el mismo color en todo el documento.
- Cada gráfico web tiene texto alternativo con el hallazgo y una tabla de datos.
- La información no depende solo del color ni del ratón.
- Las animaciones de más de 5 segundos se pueden pausar.
- La presentación termina con una recomendación con responsable y plazo.
- Se ha ensayado con alguien que no conoce los datos.

:::callout[Idea clave]{type="key"}
Una presentación de datos defiende una gran idea con pocos gráficos bien anotados y termina en una decisión. Publicada en la web, debe poder entenderla cualquier persona: texto alternativo, tabla de datos, contraste y nada que dependa solo del color o del ratón.
:::
