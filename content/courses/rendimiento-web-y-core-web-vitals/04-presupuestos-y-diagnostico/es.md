---
title: Presupuestos de rendimiento y diagnóstico
slug: presupuestos-y-diagnostico
objective: Diagnosticar regresiones de rendimiento en producción y establecer presupuestos medibles que protejan los Core Web Vitals.
minutes: 45
---

## Por qué el rendimiento se degrada sin presupuestos

Optimizar una tienda en un sprint y dejarla sin controles garantiza la regresión: en pocos meses entran tres etiquetas de marketing en Tag Manager, una librería pesada en el bundle inicial y un banner promocional sin altura fija. Sin límites explícitos, cada cambio parece inofensivo por separado hasta que la conversión móvil cae.

Un **presupuesto de rendimiento** traduce la experiencia de usuario en umbrales verificables que detienen o alertan regresiones antes de afectar al negocio:

| Capa de control | Qué mide | Umbral orientativo | Acción al incumplir |
|---|---|---|---|
| **CI — Recursos** | JS inicial comprimido (Brotli/gzip), peso de imagen hero | JS ≤ 160 KB, hero ≤ 120 KB | Bloquea el Pull Request hasta justificar o recortar |
| **CI — Laboratorio** | Lighthouse CI (LCP, TBT, CLS en perfil móvil) | TBT ≤ 200 ms, CLS ≤ 0,05 | Falla la comprobación y adjunta traza comparativa |
| **Producción — RUM** | p75 móvil por tipo de ruta y atribución LoAF | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 | Dispara alerta correlacionada con despliegues y tags |

```json
{
  "ci": {
    "assert": {
      "assertions": {
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "total-blocking-time": ["error", { "maxNumericValue": 200 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "resource-summary:script:size": ["warn", { "maxNumericValue": 163840 }]
      }
    }
  }
}
```

## Protocolo de diagnóstico ante una regresión

Cuando negocio reporta una caída de conversión o una alerta RUM salta en producción, sigue un orden disciplinado en lugar de adivinar:

1. **Segmenta en RUM antes de tocar código:** cruza la fecha exacta del salto con despliegues recientes y publicaciones en Tag Manager. Filtra por dispositivo móvil, plantilla (ficha de producto, carrito, checkout) y extrae la atribución: elemento LCP, destino y script LoAF en INP, o nodo desplazado en CLS.
2. **Reproduce en laboratorio con restricciones realistas:** abre DevTools Performance con **CPU 4× throttling** y red móvil simulada. Comprobar en un portátil rápido oculta tareas largas de 300 ms que ahogan un teléfono de gama media.
3. **Aísla scripts de terceros sin romper el negocio:** cuantifica el coste por proveedor bloqueando dominios de uno en uno o leyendo la atribución LoAF. Sustituye widgets pesados (chats, mapas, reproductores) por una **fachada ligera** que solo carga el script al pulsar, difiere etiquetas no críticas tras `load` o muévelas a etiquetado del lado servidor, y reserva siempre espacio (`min-height` o `aspect-ratio`) para banners dinámicos.
4. **Valida en RUM y cierra con un presupuesto:** comprueba la recuperación del p75 en los días siguientes —no esperes 28 días de CrUX— y añade la regla al CI o al proceso de alta de scripts de terceros.

## Criterios de decisión

- **✗** Borrar etiquetas de marketing sin avisar: recuperas milisegundos hoy, pero rompes la atribución comercial y el equipo volverá a inyectarlas.
- **✗** Declarar «en mi máquina va rápido» con un puntaje de Lighthouse escritorio.
- **✓** Compartir la evidencia de atribución RUM con producto y marketing, aplicar fachadas o carga diferida y acordar un presupuesto de hilo principal por proveedor.

:::callout[Quien añade un script hereda su presupuesto]{type="warning"}
En e-commerce, más de la mitad de las regresiones de INP provienen de cambios en Tag Manager que nunca pasan por Pull Request. Exige un presupuesto de tiempo en hilo principal y revisión técnica antes de activar cualquier script externo en rutas críticas de conversión.
:::
