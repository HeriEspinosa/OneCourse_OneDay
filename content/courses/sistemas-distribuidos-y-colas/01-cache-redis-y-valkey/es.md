---
title: Caché distribuida con Redis 8 y Valkey
slug: cache-distribuida-redis-8-y-valkey
objective: Elegir estrategias de caché, TTL con jitter, políticas de expulsión y licenciamiento entre Redis 8 y Valkey según la carga.
minutes: 50
---

## Situación real

Sergio es ingeniero backend en un comercio electrónico cuyo catálogo recibe 12 000 lecturas por segundo. Para aliviar PostgreSQL, el equipo puso una caché con un TTL de una hora para cada producto. Funciona casi siempre, pero cada hora en punto la CPU de la base de datos salta al 100 % durante veinte segundos: las 40 000 claves que se precargaron a la vez caducan a la vez. Además, un *bot* consulta millones de identificadores de producto inexistentes, que nunca están en caché y llegan siempre a la base de datos.

Por si fuera poco, la caché también guarda las colas de trabajos y los contadores de límite de peticiones, y cuando se llenó la memoria empezó a expulsar claves de las colas: se perdieron pedidos de facturación. La dirección pregunta además si deben seguir con Redis o pasar a Valkey. Sergio necesita ordenar todo esto.

## El concepto

**Patrones de caché.**

| Patrón | Cómo funciona | Riesgo principal |
|---|---|---|
| **Cache-aside** | La aplicación lee de la caché y, si falla, de la base de datos, y guarda el resultado | Datos obsoletos si la invalidación falla |
| **Read-through** | La propia caché carga el dato al fallar | Depende de que la caché sepa leer el origen |
| **Write-through** | Cada escritura va a la caché y a la base de datos a la vez | Más latencia en escritura |
| **Write-behind** | Se escribe en la caché y se vuelca después en lotes | Pérdida de escrituras si la caché cae antes de volcar |

Cache-aside es el más común. Para actualizar un dato, se escribe primero en la base de datos y después se **borra** la clave de caché; la siguiente lectura la regenera.

**Tres fallos clásicos.**

- **Estampida (*stampede*):** muchas peticiones fallan a la vez sobre la misma clave caliente y todas recalculan. Se mitiga con un único recálculo por clave (*single flight* o un bloqueo corto) o refrescando antes de que caduque.
- **Avalancha:** muchas claves caducan al mismo tiempo. Se mitiga añadiendo **jitter**, una variación aleatoria del TTL, por ejemplo ±10 %.
- **Penetración:** peticiones a claves que no existen nunca se cachean. Se mitiga guardando un marcador de «no encontrado» con TTL corto (*negative caching*) o con un filtro de Bloom.

**Políticas de expulsión.** Cuando la memoria se llena, `maxmemory-policy` decide qué borrar. Para una caché pura conviene `allkeys-lru` o `allkeys-lfu`. Para datos que no pueden perderse, como colas o contadores de límite, la política correcta es `noeviction`: la escritura falla en lugar de borrar datos en silencio. Por eso no conviene mezclar caché y colas en la misma instancia.

**Redis 8 y Valkey.** En 2024, Redis cambió su licencia a una no abierta y la Linux Foundation creó **Valkey** a partir de Redis 7.2.4, con licencia BSD. Redis 8 se publicó en 2025 con la opción de licencia AGPLv3, junto a las anteriores RSALv2 y SSPLv1. Valkey 9.0, de septiembre de 2025, añade caducidad por campo en *hashes*, migración atómica de *slots* y varias bases de datos en modo clúster. Ambos son compatibles con el protocolo y la mayoría de clientes. La elección depende de la licencia que acepte tu organización, de los servicios gestionados disponibles y de las funciones concretas que necesites.

## Ejemplo trabajado

Sergio empieza por las cifras. Con un 92 % de aciertos, llegan a PostgreSQL 960 lecturas por segundo; en el pico de cada hora, casi todas las 12 000.

Primero, añade jitter de ±10 % al TTL: las claves caducan repartidas entre 3 240 y 3 960 segundos, en una ventana de 12 minutos en lugar de a la vez. Para los 200 productos más vistos, usa un bloqueo de recálculo: solo una petición regenera la clave y las demás esperan unos milisegundos o reciben el valor anterior.

Segundo, frena la penetración: los identificadores inexistentes se guardan como «no encontrado» durante 60 segundos, y un límite de peticiones por cliente frena al *bot*. La tasa de aciertos sube al 97 %, y la base de datos recibe 360 lecturas por segundo, sin picos.

Tercero, separa responsabilidades: una instancia con `allkeys-lfu` para la caché del catálogo y otra con `noeviction`, persistencia y alarmas de memoria para las colas y los contadores. Las colas ya no pueden perder trabajos por falta de memoria.

Por último, sobre Redis o Valkey: la empresa no acepta AGPL en servicios que distribuye y su proveedor cloud ofrece Valkey gestionado más barato, así que Sergio propone Valkey 9.0, tras comprobar en un entorno de pruebas que sus clientes y comandos funcionan sin cambios.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| TTL idéntico para claves cargadas a la vez | Avalancha periódica sobre la base de datos | Jitter en el TTL |
| Recalcular una clave caliente desde cada petición | Estampida | Un único recálculo por clave |
| No cachear los «no encontrado» | Penetración hasta la base de datos | Negative caching con TTL corto |
| Colas y caché en la misma instancia con expulsión | Pérdida silenciosa de trabajos | Instancias separadas y `noeviction` para colas |
| Actualizar la caché antes que la base de datos | Datos obsoletos permanentes | Escribir en la base de datos y borrar la clave |

## Criterio profesional

Una caché es una copia, y toda copia puede estar desactualizada. Decide para cada dato cuánto tiempo puede estarlo sin causar problemas y usa ese valor como TTL; para lo que no admite retraso, invalida explícitamente.

Diseña para los picos, no para la media. La tasa de aciertos media puede ser excelente mientras la base de datos sufre en cada caducidad masiva o ante una clave caliente. Mide aciertos, latencia y carga del origen en ventanas cortas.

Elige el producto con criterios concretos: licencia aceptable para tu caso, servicio gestionado, funciones que usas y compatibilidad de clientes. Y nunca mezcles en la misma instancia datos que se pueden perder con datos que no.

## Checklist

- [ ] Cada tipo de dato tiene un TTL justificado y con jitter.
- [ ] Las claves calientes tienen un único recálculo.
- [ ] Los «no encontrado» se cachean con TTL corto.
- [ ] Caché y colas viven en instancias separadas con la política de expulsión adecuada.
- [ ] La elección entre Redis y Valkey está justificada por licencia, servicio y funciones.

:::callout[Idea clave]{type="key"}
Una caché útil se diseña para sus fallos: jitter contra la avalancha, un único recálculo contra la estampida, negative caching contra la penetración, `noeviction` y una instancia aparte para lo que no se puede perder, y una elección de producto justificada por licencia y necesidades.
:::
