---
title: Presupuestos de rendimiento y diagnóstico
slug: presupuestos-y-diagnostico
objective: Diagnosticar regresiones de rendimiento en producción y establecer presupuestos medibles que protejan los Core Web Vitals.
minutes: 50
---

## Situación real

Inés lidera el equipo web de Librería Faro, una librería en línea. En primavera, el equipo dejó la tienda en verde: LCP 2,0 s, INP 150 ms y CLS 0,04 en el p75 móvil. Seis meses después, las tres métricas estaban en «Mejorable» y nadie sabía en qué momento había ocurrido.

Reconstruyendo el historial, Inés encontró una suma de cambios pequeños: un carrusel de recomendaciones con su propia librería, tres etiquetas de marketing añadidas desde Tag Manager, un banner de campaña sin altura reservada y una imagen de cabecera subida sin comprimir. Ninguno parecía grave por separado y ninguno había pasado por una revisión de rendimiento. Optimizar no había sido el problema; mantener lo conseguido, sí.

## El concepto

### Presupuestos de rendimiento

Un **presupuesto de rendimiento** traduce la experiencia de usuario en umbrales verificables que frenan o avisan de una regresión antes de que afecte al negocio. Funciona en tres capas:

| Capa de control | Qué mide | Umbral orientativo | Acción al incumplir |
|---|---|---|---|
| **CI: recursos** | JS inicial comprimido, peso de la imagen principal | JS ≤ 160 KB, imagen ≤ 120 KB | Bloquea el *pull request* hasta justificarlo o recortarlo |
| **CI: laboratorio** | Lighthouse CI con perfil móvil (LCP, TBT, CLS) | TBT ≤ 200 ms, CLS ≤ 0,05 | Falla la comprobación y adjunta la traza |
| **Producción: RUM** | p75 móvil por plantilla y atribución | LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 | Alerta relacionada con despliegues y etiquetas |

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

El CI solo protege lo que pasa por el CI. Las etiquetas de Tag Manager, los cambios del CMS o los *scripts* de un proveedor se publican sin *pull request*, así que el RUM y un proceso de alta de terceros son tan importantes como Lighthouse CI.

### Protocolo de diagnóstico

Cuando salta una alerta o negocio informa de una caída, sigue un orden en lugar de adivinar:

1. **Segmenta en RUM antes de tocar código.** Cruza la fecha del salto con despliegues y publicaciones en Tag Manager. Filtra por dispositivo y plantilla (ficha, carrito, pago) y extrae la atribución: elemento LCP, *script* LoAF en INP o nodo desplazado en CLS.
2. **Reproduce en laboratorio con restricciones realistas.** DevTools con CPU limitada 4× y red móvil. Un portátil rápido oculta tareas de 300 ms que ahogan un teléfono de gama media.
3. **Aísla a los terceros sin romper el negocio.** Mide el coste por proveedor bloqueando dominios de uno en uno o leyendo la atribución LoAF. Sustituye *widgets* pesados por una **fachada** que cargue el *script* al pulsar, difiere etiquetas no críticas o muévelas al servidor, y reserva espacio para banners dinámicos.
4. **Valida en RUM y cierra con un presupuesto.** Comprueba la recuperación del p75 en días y añade la regla al CI o al proceso de alta de terceros, para que la misma regresión no vuelva.

## Ejemplo trabajado

Inés empezó por el RUM. El INP de la ficha de libro había saltado de 150 a 340 ms el 12 de septiembre, el mismo día en que marketing activó una etiqueta de *remarketing*. La atribución LoAF señalaba ese *script* en el 58 % de las interacciones lentas. El LCP había subido en octubre, coincidiendo con la nueva imagen de cabecera de 900 KB. El CLS venía del banner de campaña.

No eliminó la etiqueta: se reunió con marketing con los datos. Acordaron cargarla tras el evento `load` y mover dos etiquetas más al etiquetado del lado del servidor. La imagen se recomprimió a 110 KB en AVIF y el banner recibió `min-height`.

Después vinieron los presupuestos: Lighthouse CI con las aserciones anteriores, un límite de peso para imágenes en el CMS y una regla nueva: toda etiqueta en una plantilla de conversión necesita una revisión técnica y un presupuesto de hilo principal de 50 ms. En diez días, el p75 volvió a verde.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Optimizar una vez y no poner límites | La regresión vuelve en meses | Presupuestos en CI y alertas de RUM |
| Borrar etiquetas de marketing sin avisar | Se rompe la atribución comercial y vuelven a añadirse | Compartir la evidencia y acordar carga diferida o fachadas |
| «En mi máquina va rápido» | Se ignoran los dispositivos reales | CPU limitada 4× y datos de campo |
| Vigilar solo el CI | Los cambios sin *pull request* pasan sin control | RUM y proceso de alta de terceros |
| Alertas sin relación con despliegues | Nadie sabe qué cambió | Anotar despliegues y publicaciones de etiquetas en los paneles |

## Criterio profesional

Trata el rendimiento como un requisito con propietario, no como un proyecto puntual. Cada presupuesto necesita un responsable y una acción clara al incumplirse; un aviso que nadie atiende enseña al equipo a ignorar los avisos.

Y negocia con datos. Marketing no quiere una tienda lenta; quiere atribución. Si muestras cuánto cuesta cada etiqueta en INP y conversión, la conversación pasa de «quítalo» a «¿cómo lo cargamos sin perjudicar a nadie?».

## Checklist

- [ ] Hay presupuestos de recursos y de laboratorio en el CI.
- [ ] El RUM alerta por plantilla y dispositivo con el p75 móvil.
- [ ] Los despliegues y las publicaciones de etiquetas quedan anotados.
- [ ] Diagnostico segmentando antes de cambiar código.
- [ ] Reproduzco con CPU y red limitadas.
- [ ] Las etiquetas nuevas en rutas de conversión pasan revisión técnica.
- [ ] Cada regresión resuelta termina con una regla que la evita.

:::callout[Idea clave]{type="key"}
El rendimiento no se pierde de golpe, sino cambio a cambio. Los presupuestos en CI, las alertas de RUM y una revisión para los terceros convierten cada regresión en una alerta temprana y no en una caída de conversión.
:::
