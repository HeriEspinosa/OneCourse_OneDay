---
title: Embeddings y similitud de coseno
slug: embeddings-y-similitud-de-coseno
objective: Implementar una búsqueda semántica que ordene documentos por similitud de coseno entre sus embeddings y la consulta.
minutes: 50
---

## Situación real

Eres desarrollador backend en una operadora de telecomunicaciones. El centro de ayuda tiene 3 400 artículos y un buscador por palabras clave. Cuando un cliente escribe «no tengo internet desde ayer», el buscador no encuentra el artículo «Corte del servicio de fibra: qué hacer», porque no comparten palabras. Según la analítica, el **38 % de las búsquedas termina sin ningún clic** y muchas de esas personas acaban llamando al centro de atención, a unos 4 euros por llamada. Te piden una búsqueda que entienda el **significado** de la pregunta, no solo sus palabras.

## El concepto

Un **embedding** es un vector de números (normalmente de cientos a miles de dimensiones) que un modelo genera a partir de un texto. La propiedad que lo hace útil: **textos con significado parecido producen vectores que apuntan en direcciones parecidas**, aunque no compartan palabras. «No tengo internet» y «Corte del servicio de fibra» quedan cerca; «Cambiar la tarifa» queda lejos.

Para comparar dos vectores se usa la **similitud de coseno**, el coseno del ángulo que forman:

```text
similitud(a, b) = (a · b) / (‖a‖ × ‖b‖)
a · b = a₁b₁ + a₂b₂ + … + aₙbₙ      ‖a‖ = √(a₁² + a₂² + … + aₙ²)
```

- **1**: misma dirección (significado muy parecido).
- **0**: perpendiculares (sin relación).
- **−1**: direcciones opuestas.

Solo importa la **dirección**: `[1, 2]` y `[2, 4]` tienen similitud 1. Si los vectores están normalizados (longitud 1), la similitud de coseno coincide con el producto escalar, que es más barato de calcular. Un vector de ceros no tiene dirección: su similitud se define como 0 para no dividir entre cero.

Tres reglas de oro:

1. **Consulta y documentos con el mismo modelo** de embeddings. Los vectores de modelos distintos no son comparables.
2. **Si cambias de modelo, regeneras todos los vectores.**
3. **Los vectores también son datos sensibles**: a partir de un embedding se puede reconstruir parte del texto. Filtra siempre por permisos y aísla los datos de cada cliente (OWASP LLM09:2026, debilidades de vectores y embeddings).

## Ejemplo trabajado

**Paso 1. Entender el cálculo a mano** con vectores de tres dimensiones ya normalizados:

| Documento | Vector | Producto escalar con la consulta `[0,6; 0,8; 0]` | Similitud |
|---|---|---|---|
| Corte de fibra | `[0,6; 0,8; 0]` | 0,36 + 0,64 + 0 = 1,00 | **1,00** |
| Router sin luces | `[0; 0,6; 0,8]` | 0 + 0,48 + 0 = 0,48 | 0,48 |
| Cambiar tarifa | `[0,8; −0,6; 0]` | 0,48 − 0,48 + 0 = 0 | 0,00 |

**Paso 2. Implementarlo** para ordenar candidatos, que es lo que harás en la práctica:

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    return 0.0 if norm_a == 0 or norm_b == 0 else dot / (norm_a * norm_b)
```

**Paso 3. Llevarlo a producción.** Con miles de documentos no se compara uno a uno en Python: se guardan los vectores en PostgreSQL con **pgvector** y un índice HNSW de vecinos aproximados:

```sql
CREATE TABLE help_chunks (
  id         bigserial PRIMARY KEY,
  article_id bigint NOT NULL,
  tenant_id  bigint NOT NULL,
  content    text   NOT NULL,
  embedding  vector(1024) NOT NULL
);
CREATE INDEX ON help_chunks USING hnsw (embedding vector_cosine_ops);

SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM help_chunks
WHERE tenant_id = $2              -- filtro de permisos ANTES de devolver nada
ORDER BY embedding <=> $1         -- distancia de coseno
LIMIT 5;
```

**Paso 4. Medir.** Con 200 búsquedas reales etiquetadas con su artículo correcto, calculas el **recall@5**: el porcentaje de búsquedas cuyo artículo correcto aparece entre los cinco primeros. El buscador por palabras clave llegaba al 41 %; el semántico, al 78 %. Esa cifra, y no la intuición, justifica el cambio.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Mezclar modelos de embeddings | Resultados aleatorios tras actualizar el modelo de consultas | Un solo modelo por índice y regeneración completa al cambiarlo |
| Un vector por artículo de 20 páginas | El significado se diluye y nada encaja bien | Dividir en fragmentos con sentido propio |
| Devolver siempre los *top-k* | Resultados irrelevantes cuando no hay nada parecido | Umbral mínimo de similitud y respuesta «sin resultados» |
| Buscar sin filtrar por cliente o permisos | Un usuario ve contenido de otra organización | Filtrar por `tenant_id` y permisos en la consulta |
| Comparar puntuaciones entre modelos distintos | Umbrales que dejan de funcionar tras un cambio | Recalibrar umbrales con la evaluación de cada modelo |
| No dividir entre cero | Errores o `NaN` con textos vacíos | Tratar los vectores de ceros como similitud 0 |

## Criterio profesional

- **La búsqueda semántica no lo resuelve todo.** Para códigos de producto, números de factura o nombres exactos, la búsqueda por palabras clave es mejor. En producción se combinan ambas (búsqueda híbrida, el siguiente concepto).
- **Búsqueda exacta o aproximada.** Con menos de unos 100 000 vectores, una búsqueda exacta suele ser suficientemente rápida; por encima, los índices como HNSW sacrifican un poco de precisión a cambio de velocidad.
- **Coste de almacenamiento.** Un millón de fragmentos con 1 024 dimensiones en `float32` ocupan unos 4 GB solo en vectores. Menos dimensiones o vectores cuantizados reducen el coste, a cambio de algo de calidad que debes medir.
- **Evalúa con recall@k** antes y después de cada cambio de modelo, fragmentación o umbral.

## Checklist

- [ ] Consulta y documentos usan el mismo modelo, y sé cómo regenerar el índice.
- [ ] Mi función de similitud trata los vectores de ceros sin dividir entre cero.
- [ ] Los fragmentos tienen un tamaño con sentido propio.
- [ ] Cada consulta filtra por cliente y permisos antes de devolver resultados.
- [ ] Hay un umbral mínimo de similitud y una respuesta clara cuando no hay resultados.
- [ ] Mido el recall@k con búsquedas reales etiquetadas.

:::callout[Idea clave]{type="key"}
Los embeddings convierten significado en dirección: la similitud de coseno ordena los documentos por parecido con la consulta, siempre con el mismo modelo, con filtro de permisos y medida con recall@k.
:::
