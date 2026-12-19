---
title: Métricas Core Web Vitals, CrUX y RUM
slug: metricas-cwv-y-rum
objective: Evaluar Core Web Vitals en p75 con datos de campo y descomponer LCP en sus cuatro subfases para localizar el cuello de botella real.
minutes: 45
---

## Los tres Core Web Vitals al percentil 75

Un sitio aprueba Core Web Vitals solo si **las tres métricas** alcanzan el umbral «Bueno» en el **percentil 75 (p75)** de visitas reales registradas por el Chrome User Experience Report (**CrUX**) en una ventana móvil de 28 días, evaluando móvil y escritorio por separado.

| Métrica | Dimensión de experiencia | Bueno (p75) | Mejorable | Pobre |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Carga percibida del bloque principal visible | ≤ 2,5 s | ≤ 4,0 s | > 4,0 s |
| **INP** (Interaction to Next Paint) | Respuesta a clics, toques y teclado durante toda la sesión | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | Estabilidad visual en la peor ráfaga de saltos inesperados | ≤ 0,1 | ≤ 0,25 | > 0,25 |

**INP** reemplazó definitivamente a FID porque mide la latencia completa de cada interacción —retraso de entrada, tiempo de procesamiento y retraso de presentación— a lo largo de toda la visita, no solo la demora inicial del primer evento.

Usar el **p75** evita dos trampas estadísticas: la media aritmética se distorsiona con sesiones atípicas en conexiones caídas, mientras que la mediana (p50) oculta al 25 % de usuarios con dispositivos Android de gama media o redes móviles congestionadas.

## Datos de campo (RUM / CrUX) frente a laboratorio

Medir en tu portátil con fibra óptica no predice la experiencia real. Cada fuente cumple un rol distinto:

| Fuente | Qué captura | Ventaja principal | Límite clave |
|---|---|---|---|
| **CrUX** | Usuarios reales de Chrome (28 días) | Señal oficial usada por Google Search | Lento para validar fixes; sin desglose por despliegue |
| **RUM propio** (`web-vitals` + `attribution`) | Sesiones reales enviadas a tu telemetría | Feedback en minutos; segmenta por versión, ruta y país | Requiere instrumentación y tráfico suficiente |
| **Laboratorio** (Lighthouse, DevTools) | Carga sintética y reproducible | Aísla causas raíz y frena regresiones en CI | Sin INP real (usa TBT como proxy) ni caché caliente |

## Descomposición de LCP en cuatro subfases

Optimizar LCP sin desglosarlo desperdicia días enteros. Cuando el elemento LCP es una imagen, su tiempo total es la suma exacta de cuatro tramos consecutivos:

1. **TTFB (Time to First Byte):** negociación de red y respuesta del servidor o CDN. Como referencia, conviene mantenerlo por debajo de 800 ms (~40 % del presupuesto).
2. **Resource load delay:** espera entre TTFB y el inicio de descarga del recurso LCP. Objetivo cercano a 0 ms (< 10 %). Se dispara cuando la imagen se inyecta con JavaScript o vive en un `background-image` oculto en CSS.
3. **Resource load duration:** transferencia de bytes del archivo. Objetivo ~40 %. Crece por imágenes sin comprimir, formatos legados o ausencia de CDN.
4. **Element render delay:** tiempo entre recibir los bytes y pintar el elemento. Objetivo < 10 %. Lo inflan hojas CSS bloqueantes, scripts síncronos en `<head>` o hidratación pesada.

```js
import { onLCP, onINP, onCLS } from 'web-vitals/attribution';

onLCP(({ value, attribution }) => {
  navigator.sendBeacon('/rum', JSON.stringify({
    metric: 'LCP',
    value,
    ttfb: attribution.timeToFirstByte,
    loadDelay: attribution.resourceLoadDelay,
    loadDuration: attribution.resourceLoadDuration,
    renderDelay: attribution.elementRenderDelay,
  }));
});
```

## Decisiones en la práctica

- **✗** Comprimir la imagen hero cuando el 65 % del LCP corresponde a TTFB de una consulta lenta en el origen.
- **✓** Medir las cuatro subfases en RUM móvil y atacar primero el tramo dominante.
- **✗** Confiar en un 98 de Lighthouse escritorio mientras CrUX móvil suspende INP.
- **✓** Usar laboratorio para depurar y validar cada despliegue en RUM móvil p75.

:::callout[Un 100 en Lighthouse no aprueba Core Web Vitals]{type="warning"}
Lighthouse ejecuta una carga sintética sin interacciones reales ni variabilidad de red. Toma decisiones de negocio con datos de campo (RUM y CrUX) y reserva el laboratorio para reproducir fallos y bloquear regresiones en CI.
:::
