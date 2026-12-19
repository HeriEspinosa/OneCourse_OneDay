---
title: Intención de búsqueda, arquitectura y E-E-A-T
slug: intencion-arquitectura-y-contenido
objective: Clasificar consultas por intención de búsqueda, diseñar clústeres temáticos con enlazado interno descriptivo y aplicar señales reales de E-E-A-T.
minutes: 45
---

## Intención de búsqueda: el formato decide antes que la palabra clave

La mayoría de páginas que no posicionan fallan por **desajuste de intención**, no por falta de palabras clave. Antes de redactar, inspecciona la SERP real de la consulta objetivo: si los primeros resultados son tablas comparativas, calculadoras o fichas de producto, un artículo enciclopédico de 2 500 palabras no competirá por ese espacio.

| Intención | Ejemplo de consulta | Formato dominante en SERP | Error frecuente |
|---|---|---|---|
| **Informacional** | «cómo funciona hreflang» | Guías prácticas, documentación, ejemplos paso a paso | Ocultar la respuesta bajo tres párrafos de introducción comercial |
| **Comparativa (investigación comercial)** | «mejor CRM B2B precios 2026» | Tablas comparativas, criterios de selección, reseñas con pruebas | Publicar un glosario teórico sin precios ni alternativas reales |
| **Transaccional** | «contratar software nómina pyme» | Landing de producto, página de precios, ficha de categoría | Redirigir a un post del blog en lugar de una página de conversión |
| **Navegacional** | «acceso Search Console» | Página oficial, panel de login o documentación de marca | Competir por consultas de marca ajena sin diferenciación real |

## Clústeres temáticos, profundidad de clic y enlazado interno

Organizar el sitio en **clústeres temáticos (hub-and-spoke)** conecta una **página pilar** —que cubre un tema amplio y distribuye enlaces— con páginas satélite que resuelven una intención específica sin solaparse. Esta arquitectura evita la **canibalización de palabras clave**, que ocurre cuando dos o más URLs del mismo dominio compiten por idéntica intención, dividen señales internas y alternan posiciones de forma inestable.

Complementa los clústeres con dos reglas estructurales:
- **Profundidad de clic ≤ 3:** toda página estratégica (comercial o pilar) debe alcanzarse en tres clics o menos desde la portada; las **páginas huérfanas** (sin ningún enlace interno y descubiertas solo por `sitemap.xml`) pierden rastreo y relevancia contextual.
- **Texto ancla descriptivo:** el enlace interno comunica el tema del destino. Sustituye «leer más» o «haz clic aquí» por anclas naturales y precisas como «guía de configuración de `hreflang`», evitando repetir mecánicamente el mismo texto exacto desde cientos de enlaces en el pie de página.

## Señales verificables de E-E-A-T y ganancia de información

**E-E-A-T** (*Experience, Expertise, Authoritativeness, Trustworthiness*) no es una puntuación numérica oculta en el algoritmo, sino el marco de las directrices de evaluadores de calidad de Google —con la **confianza (Trust)** en el centro— que los sistemas principales aproximan mediante señales comprobables, especialmente críticas en temas **YMYL** (finanzas, salud, legal).

Demuestra cada dimensión con pruebas visibles en la página:
- **Experiencia de primera mano:** capturas propias, benchmarks reproducibles, casos reales con métricas y metodología explícita.
- **Especialización y autoría:** autores identificables con biografía verificable, página de autor dedicada y vínculos `Person` + `sameAs`.
- **Autoridad y confianza:** fuentes primarias citadas, políticas claras, fechas reales de actualización (`dateModified` solo ante revisiones sustantivas) y menciones editoriales independientes.

## Antipatrones de arquitectura y contenido

- **✗** Publicar cuatro artículos casi idénticos sobre «auditoría SEO técnico» que compiten entre sí.
- **✓** Consolidar el mejor contenido en una sola URL canónica, redirigir con `301` las duplicadas y actualizar los enlaces internos.
- **✗** Alargar textos artificialmente o parafrasear los diez primeros resultados con IA sin aportar datos nuevos.
- **✓** Priorizar la **ganancia de información**: tablas de decisión, pruebas propias y casos límite ausentes en la competencia.

:::callout[La ganancia de información supera al número de palabras]{type="key"}
La extensión de un texto no es un factor de posicionamiento. Lo que sostiene el tráfico orgánico en 2026 es responder a la intención exacta con datos originales, experiencia verificable y arquitectura interna sin canibalización ni páginas huérfanas.
:::
