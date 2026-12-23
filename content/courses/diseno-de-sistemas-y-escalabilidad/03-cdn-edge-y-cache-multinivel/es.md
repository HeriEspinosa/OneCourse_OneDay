---
title: Balanceadores L4/L7, CDN y caché multinivel
slug: cdn-edge-y-cache-multinivel
objective: Diseñar capas de balanceo L4/L7, CDN en el borde, invalidación, stale-while-revalidate y origin shield para proteger el origen.
minutes: 50
---

## Situación real

Un medio digital recibe 3 000 peticiones por segundo en un día normal y 50 000 cuando salta una gran noticia. La última vez, al caducar la portada en la CDN, cientos de puntos de presencia consultaron el origen a la vez, la base de datos se saturó y la web cayó durante 12 minutos justo en el momento de máxima audiencia. Te piden una arquitectura de entrega que absorba esos picos sin que el origen note la diferencia.

## El concepto

**Balanceadores L4 frente a L7.** Todo el tráfico entra por balanceadores que operan en capas distintas:

| Dimensión | L4 (transporte) | L7 (aplicación) |
|---|---|---|
| Protocolo | TCP / UDP | HTTP/1.1, HTTP/2, HTTP/3 (QUIC) |
| TLS | Lo deja pasar sin descifrar | Lo termina e inspecciona cabeceras |
| Enrutado | IP y puerto | Ruta, host, cookies, tokens |
| Fortaleza | Latencia mínima, absorción de DDoS | Canarios, WAF, límites de uso, comprobaciones de salud |

En sistemas grandes se encadenan: un L4 con **Anycast**, la misma IP anunciada desde muchos puntos, absorbe el tráfico en el borde y lo reparte a balanceadores L7, que retiran las instancias enfermas gracias a las comprobaciones de salud. **HTTP/3**, sobre QUIC, acelera las conexiones móviles y evita el bloqueo de cabeza de línea.

**Caché multinivel y Origin Shield.** La petición más rápida es la que nunca llega a la base de datos:

1. **Caché del navegador:** `Cache-Control: public, max-age=300` sirve en 0 ms desde el dispositivo.
2. **Puntos de presencia de la CDN:** sirven estáticos y respuestas cacheables a menos de 20 ms. `s-maxage` fija el TTL de las cachés compartidas sin cambiar el del navegador.
3. **Origin Shield:** una capa intermedia delante del origen. Con **request collapsing**, las peticiones concurrentes de 200 puntos de presencia por el mismo objeto se funden en **una sola** petición al origen.
4. **Caché de aplicación:** memoria en proceso (L1) delante de un clúster compartido (L2) en **Valkey** o **Redis**, con el patrón *cache-aside*: buscar en la caché y, si falta, leer la base de datos y guardar el resultado. Al actualizar, se escribe en la base de datos y después se **borra** la clave.

Solo los fallos llegan al origen: con 100 000 peticiones por minuto, una tasa de aciertos del 90 % deja pasar 10 000; una del 99 %, solo 1 000.

**Invalidación sin estampidas:**

```http
Cache-Control: public, max-age=60, s-maxage=300, stale-while-revalidate=600, stale-if-error=3600
Surrogate-Key: article-42 section-economy
```

- **Activos inmutables con hash** (`/app.8f3a2c.js` con `max-age=31536000, immutable`): nunca requieren purga.
- **Surrogate keys:** etiquetan respuestas por entidad para purgar solo lo afectado cuando cambia una noticia.
- **`stale-while-revalidate` y `stale-if-error`** (RFC 5861): al caducar, el borde sirve la copia anterior mientras regenera una sola en segundo plano, y sobrevive a caídas breves del origen.
- **TTL con variación aleatoria y una sola regeneración por clave** evitan que muchas claves calientes caduquen a la vez.

**Nunca se cachean datos privados en una caché compartida.** Los endpoints autenticados llevan `private, no-store`, y en rutas públicas se evita `Vary: Cookie`, que fragmenta la caché hasta anular la tasa de aciertos. Lo personal se carga aparte, desde el cliente o con una función en el borde.

## Ejemplo trabajado

**Paso 1. Activos.** JavaScript, CSS e imágenes llevan hash en el nombre y caché de un año.

**Paso 2. Portada y artículos.** `s-maxage=60` con `stale-while-revalidate=600`: la portada se actualiza cada minuto sin que nadie espere a la regeneración.

**Paso 3. Origin Shield.** Se activa con request collapsing. Cuando caduca la portada, el origen recibe una petición en lugar de 200.

**Paso 4. Purgas precisas.** Al corregir una noticia se purga su surrogate key; el resto de la CDN sigue intacto.

**Paso 5. Resultado.** En la siguiente gran noticia, con 50 000 peticiones por segundo, la tasa de aciertos es del 99,2 % y el origen recibe unas 400 peticiones por segundo.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Origen expuesto a todos los PoP | Picos al caducar objetos populares | Origin Shield con request collapsing |
| TTL idénticos | Muchas claves caducan a la vez | Variación aleatoria y stale-while-revalidate |
| Vaciar toda la CDN en cada despliegue | Tormenta contra el origen | Activos con hash y surrogate keys |
| Datos privados en la CDN | Usuarios que ven datos ajenos | `private, no-store` |
| `Vary: Cookie` en rutas públicas | Tasa de aciertos cercana a cero | Separar lo personal |
| Escribir en la caché antes que en la base de datos | Datos viejos tras una carrera | Escribir en la base de datos y borrar la clave |

## Criterio profesional

- **Cada capa filtra a la siguiente.** El objetivo es que la base de datos vea una fracción mínima del tráfico.
- **La invalidación es parte del diseño.** Decide cómo y cuándo se purga cada tipo de contenido.
- **La copia algo antigua es mejor que ninguna.** stale-while-revalidate convierte caídas en retrasos de segundos.
- **Mide la tasa de aciertos por capa.** Es el indicador que más dice sobre la salud de la entrega.

## Checklist

- [ ] Los activos estáticos llevan hash y caché larga e inmutable.
- [ ] Las respuestas públicas usan `s-maxage` y `stale-while-revalidate`.
- [ ] Origin Shield está activo con request collapsing.
- [ ] Las purgas usan surrogate keys, no vaciados completos.
- [ ] Los datos privados nunca se cachean en capas compartidas.
- [ ] La caché de aplicación evita estampidas con variación y una sola regeneración.

:::callout[Idea clave]{type="key"}
Una buena arquitectura de entrega filtra el tráfico capa a capa: navegador, CDN, Origin Shield y caché de aplicación. Con activos inmutables, purgas precisas, stale-while-revalidate y request collapsing, un pico de 50 000 peticiones por segundo llega al origen como unos cientos.
:::
