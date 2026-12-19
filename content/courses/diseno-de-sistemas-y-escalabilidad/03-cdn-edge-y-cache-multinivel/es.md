---
title: Balanceadores L4/L7, CDN y caché multinivel
slug: cdn-edge-y-cache-multinivel
objective: Diseñar capas de balanceo L4/L7, CDN en el borde, invalidación, stale-while-revalidate y origin shield para proteger el origen.
minutes: 45
---

## Balanceadores L4 frente a L7

Todo tráfico entra por balanceadores que operan en capas distintas del modelo OSI:

| Dimensión | Balanceador L4 (transporte) | Balanceador L7 (aplicación) |
|---|---|---|
| **Protocolo** | TCP / UDP (IP + puerto) | HTTP/1.1, HTTP/2, HTTP/3 (QUIC) |
| **Terminación TLS** | Passthrough (no descifra) | Termina TLS e inspecciona cabeceras |
| **Criterios de enrutado** | Hash de tupla IP/puerto | Ruta (`/api/v2`), host, cookies, JWT |
| **Fortaleza** | Latencia mínima, absorción DDoS y millones de conexiones | Canarios, WAF, rate limiting, pooling HTTP |

En arquitecturas grandes suelen encadenarse: un balanceador **L4 con Anycast** absorbe el tráfico bruto en el borde y lo distribuye hacia balanceadores **L7** que aplican reglas HTTP y seguridad.

## Arquitectura de caché multinivel y Origin Shield

La petición más rápida es la que nunca llega a tu base de datos. Una estrategia multinivel filtra tráfico en cuatro escalones sucesivos:

1. **Caché del navegador:** respuestas con `Cache-Control: public, max-age=300` se sirven en 0 ms desde disco o memoria local.
2. **CDN Edge PoPs:** cientos de nodos globales sirven estáticos y respuestas de API cacheables a menos de 20 ms. La directiva `s-maxage` fija un TTL específico para cachés compartidas sin cambiar el `max-age` del navegador.
3. **Origin Shield:** una capa intermedia consolidada delante de tu origen. Sin ella, cuando caduca la portada en 200 PoPs, los 200 nodos consultan a tu servidor a la vez. Con Origin Shield y **request collapsing** (coalescencia), las 200 solicitudes concurrentes se funden en **una única petición al origen**, recortando tanto la CPU como el coste de egress en la nube.
4. **Caché de aplicación (L1 + L2):** memoria local en proceso (L1) delante de un clúster compartido (L2) en **Valkey** (licencia permisiva BSD 3-Clause bajo Linux Foundation) o **Redis 8** (modelo tri-licencia AGPLv3/RSALv2/SSPLv1), descargando a PostgreSQL de lecturas repetitivas.

## Invalidación y stale-while-revalidate

Invalidar mal genera datos obsoletos o tormentas de tráfico (*cache stampede*). Combina tres mecanismos según el tipo de recurso:

```http
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=3600
Surrogate-Key: product-42 category-audio
ETag: "v9-8f3a2c"
```

- **Activos inmutables con hash de contenido** (`/app.8f3a2c.js` + `max-age=31536000, immutable`): nunca requieren purga; cada despliegue cambia la URL.
- **Surrogate keys (cache tags):** etiquetan páginas y JSON por entidad (`product-42`) para purgar solo los objetos afectados cuando cambia un precio, sin vaciar la CDN entera.
- **`stale-while-revalidate` (RFC 5861) y `stale-if-error`:** cuando expira `s-maxage`, el borde devuelve al instante la copia caducada durante la ventana `stale-while-revalidate` mientras refresca una sola copia en segundo plano. Así desaparecen los picos P99 al expirar claves y el sitio sobrevive a caídas breves del origen.

:::callout[Cuidado con Vary y respuestas privadas en la CDN]{type="warning"}
Marca siempre los endpoints autenticados con `Cache-Control: private, no-store` para evitar filtrar datos entre usuarios. En rutas públicas, evita `Vary: Cookie` o `Vary: User-Agent`: su altísima cardinalidad fragmenta las claves y desploma la tasa de aciertos hacia 0 %.
:::

- `✗` Exponer tu origen directamente a 200 PoPs de la CDN sin Origin Shield ni `stale-while-revalidate`.
- `✓` Encadenar activos inmutables, `s-maxage` + `stale-while-revalidate`, purga por surrogate keys y Origin Shield con request collapsing.
