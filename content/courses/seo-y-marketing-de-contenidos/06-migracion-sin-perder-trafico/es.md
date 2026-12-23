---
title: Migrar un sitio sin perder tráfico orgánico
slug: migracion-sin-perder-trafico
objective: Planificar una migración de dominio o plataforma con mapa de redirecciones, pruebas previas y seguimiento posterior para conservar el tráfico.
minutes: 50
---

## Situación real

NorteTech va a cambiar a la vez de dominio, de nortetech.es a nortetech.com, y de plataforma de comercio electrónico. Las URLs cambian de estructura: 6.000 productos, 300 categorías y 1.200 artículos del blog. La agencia que construye la nueva tienda propone redirigir todas las URLs antiguas a la portada, «porque Google lo entenderá». El lanzamiento está previsto para el viernes antes de las rebajas. Iker, desarrollador web, y Lucía, responsable de marketing, saben que el 45 % de las ventas llega por búsqueda orgánica.

## El concepto

**Por qué las migraciones pierden tráfico.** Una migración obliga al buscador a descubrir las nuevas URLs, trasladar las señales de las antiguas y volver a evaluar el sitio. Si las redirecciones son incorrectas, se pierden enlaces y posiciones. Si el contenido o la estructura cambian a la vez, el buscador tiene que reevaluar más cosas. Algunas fluctuaciones son normales, y en sitios medianos o grandes la estabilización puede llevar semanas.

**Reducir el riesgo.** Cuantos menos cambios simultáneos, menos variables. Si es posible, conviene separar el cambio de dominio del rediseño o de la reestructuración. Y nunca lanzar justo antes de la temporada alta.

**El mapa de redirecciones.** Es el documento central. Cada URL antigua con valor (tráfico, enlaces externos o ventas) se redirige con una **redirección `301` en el servidor** a su **equivalente más cercano**:

- **Producto a producto, categoría a categoría y artículo a artículo.**
- **Redirigir todo a la portada** se trata como un error 404 blando: se pierden las señales.
- **Si no hay equivalente, `404` o `410`** es más honesto que una redirección irrelevante.
- **Sin cadenas:** de A a B y de B a C se sustituye por A a C directamente.

**Fases de una migración.**

| Fase | Tareas clave |
|---|---|
| Antes | Inventario de URLs con tráfico y enlaces, mapa de redirecciones, mediciones de referencia, entorno de pruebas protegido |
| Pruebas | Rastrear el entorno de pruebas, comprobar redirecciones, canonicals, hreflang, datos estructurados y rendimiento |
| Lanzamiento | Activar las redirecciones, quitar la protección y el `noindex` del entorno, publicar los nuevos sitemaps |
| Después | Herramienta de cambio de dirección de Search Console (si cambia el dominio), seguimiento de errores 404, indexación, posiciones y ventas |

**Señales coherentes.** Los enlaces internos, los canonicals, el hreflang y los sitemaps deben apuntar a las URLs nuevas, no a las antiguas. Si no, se obliga al buscador a pasar por redirecciones y se mandan señales contradictorias.

**Mantener las redirecciones.** Google recomienda mantenerlas tanto tiempo como sea posible y, en general, al menos un año. Es habitual conservar también el dominio antiguo indefinidamente para no perder los enlaces externos.

**Errores clásicos del día del lanzamiento.** Que el `noindex` o la autenticación del entorno de pruebas pasen a producción, que el `robots.txt` bloquee todo el sitio o que las redirecciones se configuren en JavaScript en lugar de en el servidor.

## Ejemplo trabajado

Iker y Lucía rehacen el plan.

1. **Fecha.** Convencen a la dirección de lanzar en enero, después de las rebajas.
2. **Inventario.** Exportan las URLs con tráfico, enlaces externos o ventas del último año: 7.100. Las 400 restantes no tienen valor y devolverán `410`.
3. **Mapa.** Las URLs de productos y categorías se mapean con el SKU y el identificador de categoría; las del blog, con una revisión manual de las 200 más visitadas. Rechazan la redirección masiva a la portada.
4. **Pruebas.** Rastrean el entorno de pruebas, protegido con autenticación, con la lista de URLs antiguas: todas devuelven un `301` directo a un destino con `200`. Encuentran 300 cadenas y las corrigen.
5. **Lanzamiento.** Una lista de comprobación verifica que no hay `noindex` ni bloqueo en `robots.txt`, publican los sitemaps nuevos y usan la herramienta de cambio de dirección.
6. **Seguimiento.** Durante ocho semanas revisan a diario los errores 404, la indexación y las ventas orgánicas. Aparecen 120 URLs antiguas sin mapear, enlazadas desde foros, y se añaden al mapa.

El tráfico orgánico cae un 8 % las dos primeras semanas y se recupera por completo en la sexta.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Redirigir todo a la portada | Se pierden las señales | Equivalente más cercano, uno a uno |
| Cambiar dominio, plataforma y contenido a la vez | Demasiadas variables | Separar cambios si es posible |
| Lanzar antes de la temporada alta | Máximo riesgo | Elegir un periodo tranquilo |
| Cadenas de redirecciones | Pérdida y lentitud | Redirección directa al destino final |
| `noindex` del entorno en producción | Desindexación masiva | Lista de comprobación de lanzamiento |
| Quitar las redirecciones pronto | Se pierden los enlaces | Mantenerlas al menos un año |

## Criterio profesional

Quien lidera una migración con criterio reduce los cambios simultáneos y elige una fecha tranquila. Construye el mapa de redirecciones a partir de las URLs con valor, redirige al equivalente más cercano y prueba todo en un entorno protegido. Alinea enlaces, canonicals y sitemaps con las URLs nuevas, revisa el lanzamiento con una lista de comprobación y vigila errores, indexación y ventas durante semanas.

## Checklist

- [ ] La fecha evita la temporada alta.
- [ ] Hay inventario de URLs con tráfico, enlaces o ventas.
- [ ] Cada URL con valor tiene su equivalente en el mapa.
- [ ] Las redirecciones son `301` en el servidor y sin cadenas.
- [ ] Enlaces internos, canonicals y sitemaps usan las URLs nuevas.
- [ ] Se ha comprobado que no hay `noindex` ni bloqueos al lanzar.
- [ ] Se vigilan errores 404, indexación y ventas tras el lanzamiento.
- [ ] Las redirecciones se mantienen al menos un año.

:::callout[Idea clave]{type="key"}
Una migración se gana antes de lanzar: inventario de URLs con valor, redirecciones `301` al equivalente más cercano, pruebas en un entorno protegido y seguimiento diario después. Nunca todo a la portada.
:::
