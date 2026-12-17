---
title: Embeddings y similitud de coseno
slug: embeddings-y-similitud-de-coseno
objective: Implementar una búsqueda semántica que ordene documentos por similitud de coseno entre sus embeddings y la consulta.
minutes: 50
---

## Del texto a un vector

Un **embedding** es una lista de números (un vector, normalmente de cientos o miles de dimensiones) que un modelo genera a partir de un texto. La propiedad clave: **textos con significado parecido producen vectores que apuntan en direcciones parecidas**, aunque no compartan palabras. «¿Cómo cambio mi contraseña?» y «Olvidé mi clave de acceso» quedan cerca; «horario de la tienda» queda lejos.

Así funciona la **búsqueda semántica**, la base de los asistentes con RAG, los recomendadores y la detección de duplicados.

## Similitud de coseno

Para comparar dos vectores **a** y **b** se usa el coseno del ángulo entre ellos:

```text
similitud(a, b) = (a · b) / (‖a‖ × ‖b‖)

a · b = a₁b₁ + a₂b₂ + … + aₙbₙ        (producto escalar)
‖a‖   = √(a₁² + a₂² + … + aₙ²)         (norma o longitud)
```

- **1**: misma dirección (significado muy parecido).
- **0**: perpendiculares (sin relación).
- **−1**: direcciones opuestas.

Solo importa la **dirección**, no la longitud: `[1, 2]` y `[2, 4]` tienen similitud 1. Si un vector es todo ceros, su norma es 0 y la división no está definida: se trata como similitud 0.

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = sum(x * x for x in a) ** 0.5
    norm_b = sum(y * y for y in b) ** 0.5
    return 0.0 if norm_a == 0 or norm_b == 0 else dot / (norm_a * norm_b)
```

## En producción

Con miles de documentos no se compara uno a uno: se guardan los vectores en una base de datos vectorial (por ejemplo **pgvector** en PostgreSQL) con índices de vecinos aproximados (HNSW) que devuelven los *top-k* en milisegundos. Dos reglas prácticas: la consulta y los documentos deben usar **el mismo modelo** de embeddings, y si cambias de modelo hay que **regenerar** todos los vectores.

:::callout[Los vectores también son datos sensibles]{type="warning"}
A partir de un embedding se puede reconstruir parte del texto original. Protege la base vectorial igual que la base de datos principal y filtra los resultados por permisos del usuario (OWASP LLM08: debilidades de vectores y embeddings).
:::
