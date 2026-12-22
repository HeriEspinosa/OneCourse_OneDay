---
title: Búsqueda híbrida y reranking
slug: busqueda-hibrida-y-reranking
objective: Combinar los resultados de la búsqueda por palabras clave y la semántica con Reciprocal Rank Fusion para obtener un único ranking de candidatos.
minutes: 50
---

## Situación real

Trabajas en el equipo de búsqueda de un distribuidor B2B de recambios industriales con 85 000 productos. Los clientes buscan de dos formas muy distintas: con códigos exactos («rodamiento 6204-2RS») y con descripciones («rodamiento sellado para motor eléctrico pequeño»). La búsqueda semántica que lanzasteis hace un trimestre acierta con las descripciones, pero falla con los códigos: para «6204-2RS» devuelve primero el 6205, que «se parece». Ventas calcula que el 12 % de los pedidos web con código acaba en devolución o llamada. El asistente de IA que responde dudas técnicas sufre lo mismo, porque recupera la ficha técnica equivocada.

## El concepto

Ningún método de recuperación es el mejor en todo:

| Método | Cómo funciona | Brilla en | Falla en |
|---|---|---|---|
| **Léxico (BM25)** | Puntúa coincidencias de términos, dando más peso a los raros y ajustando por longitud del documento | Códigos, nombres propios, términos exactos | Sinónimos y paráfrasis |
| **Semántico (embeddings)** | Compara vectores de significado | Descripciones, preguntas en lenguaje natural | Códigos, números y términos raros |

La **búsqueda híbrida** ejecuta ambos métodos y **fusiona** sus resultados. El problema es que sus puntuaciones no son comparables: BM25 puede dar 14,2 y el coseno 0,83. La técnica más usada para fusionar sin calibrar escalas es **Reciprocal Rank Fusion (RRF)**, que solo usa la **posición** de cada documento en cada lista:

```text
RRF(d) = Σ 1 / (k + posición_i(d))      para cada lista i en la que aparece d
```

- La posición empieza en 1.
- `k` suaviza la diferencia entre los primeros puestos; el valor habitual, propuesto en el artículo original de RRF, es **60**.
- Un documento que aparece bien situado en **las dos** listas suma dos contribuciones y sube.

Después de fusionar, un **reranker** (un modelo que lee la consulta y cada candidato a la vez, llamado *cross-encoder*) puntúa con más precisión los primeros 30–50 candidatos. Es más lento y caro que la búsqueda, por eso solo se aplica a unos pocos.

El pipeline completo: BM25 *top* 50 + vectores *top* 50 → RRF → *top* 50 → reranker → *top* 5 → al usuario o al LLM.

## Ejemplo trabajado

**Paso 1. Dos rankings para «rodamiento 6204-2RS»:**

- BM25: `P-6204`, `P-6205`, `P-6304`.
- Vectores: `P-6205`, `P-SEAL-12`, `P-6204`.

**Paso 2. Calcular RRF con k = 60:**

| Producto | Posición BM25 | Posición vectores | Cálculo | RRF |
|---|---|---|---|---|
| P-6205 | 2 | 1 | 1/62 + 1/61 | **0,032522** |
| P-6204 | 1 | 3 | 1/61 + 1/63 | **0,032266** |
| P-SEAL-12 | — | 2 | 1/62 | 0,016129 |
| P-6304 | 3 | — | 1/63 | 0,015873 |

RRF pone primero a los productos que **ambos** métodos consideran relevantes. Aquí `P-6205` queda por delante por muy poco: es exactamente el tipo de caso que resuelve el reranker, que lee «6204-2RS» y la ficha completa y sube `P-6204` al primer puesto.

**Paso 3. Implementarlo en PostgreSQL** sin otro sistema: la búsqueda léxica con `tsvector` y un índice GIN, la semántica con pgvector, y la fusión en la aplicación o en una consulta con dos CTE. En la práctica implementarás la función de fusión.

**Paso 4. Medir.** Con 300 búsquedas reales etiquetadas (mitad códigos, mitad descripciones), el recall@5 pasa del 64 % (solo vectores) al 83 % (híbrida) y al 88 % con reranker. Las devoluciones por producto equivocado se vigilan como métrica de negocio.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Sumar puntuaciones brutas de BM25 y coseno | Un método domina siempre, porque su escala es mayor | Fusionar por posición con RRF o normalizar con cuidado |
| Contar dos veces un documento repetido en la misma lista | Documentos con varios fragmentos suben sin motivo | Contar solo la primera aparición en cada lista |
| Aplicar el reranker a miles de candidatos | Latencias de varios segundos y coste alto | Reranker solo sobre los primeros 30–50 |
| Desempates no deterministas | El orden cambia entre peticiones idénticas | Criterio de desempate fijo (por ejemplo, el id) |
| Ajustar `k` a ojo | Cambios de calidad que nadie puede explicar | Elegir `k` con el conjunto de evaluación |
| Filtrar permisos después de fusionar | Documentos prohibidos ocupan puestos o se filtran | Filtrar en cada búsqueda antes de fusionar |

## Criterio profesional

- **¿Cuándo merece la pena la híbrida?** Cuando tus usuarios mezclan términos exactos y lenguaje natural: catálogos, documentación técnica, legal y soporte. Si todas las consultas son preguntas en lenguaje natural sobre textos narrativos, los vectores solos pueden bastar.
- **El reranker es la palanca de precisión**, no de cobertura: si el documento correcto no está entre los 50 candidatos, ningún reranker lo encuentra.
- **Latencia.** Dos búsquedas en paralelo y un reranker suman milisegundos; mide el percentil 95 y decide si el reranker compensa en cada caso de uso.
- **Fragmentos con contexto.** Añadir a cada fragmento el título del documento y su sección antes de indexarlo mejora ambos métodos a bajo coste.

## Checklist

- [ ] Ejecuto la búsqueda léxica y la semántica en paralelo, cada una con filtro de permisos.
- [ ] Fusiono por posición con RRF, contando cada documento una vez por lista.
- [ ] El orden final es determinista ante empates.
- [ ] El reranker, si lo uso, solo procesa los primeros candidatos.
- [ ] Elegí `k` y el número de candidatos con un conjunto de evaluación.
- [ ] Mido el recall@k por tipo de consulta (códigos y descripciones).

:::callout[Idea clave]{type="key"}
Las palabras clave encuentran lo exacto y los vectores lo parecido: la búsqueda híbrida ejecuta ambas, las fusiona por posición con RRF y deja que un reranker afine solo los primeros candidatos.
:::
