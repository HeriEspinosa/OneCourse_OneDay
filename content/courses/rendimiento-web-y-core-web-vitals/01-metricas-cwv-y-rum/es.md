---
title: Métricas Core Web Vitals, CrUX y RUM
slug: metricas-cwv-y-rum
objective: Evaluar Core Web Vitals en p75 con datos de campo y descomponer LCP en sus cuatro subfases para localizar el cuello de botella real.
minutes: 50
---

## Situación real

Óscar dirige el *frontend* de VueloClaro, un buscador de vuelos. El equipo celebró un 98 en Lighthouse tras optimizar la portada, pero Search Console seguía marcando las páginas de resultados como «Pobre» en móvil. Durante dos semanas se discutió qué número era el «verdadero» mientras la tasa de rebote en Android subía.

El problema no era la herramienta, sino la pregunta. Lighthouse midió una carga sintética en un portátil potente con fibra. Search Console mostraba lo que vivieron usuarios reales con teléfonos de gama media durante 28 días. Cuando Óscar instrumentó su propia telemetría de campo, descubrió que el LCP de las páginas de resultados se iba a 4,1 s en el p75 móvil y que casi dos tercios de ese tiempo eran respuesta del servidor, no la imagen que el equipo llevaba días comprimiendo.

## El concepto

### Los tres Core Web Vitals al percentil 75

Un sitio aprueba Core Web Vitals solo si **las tres métricas** alcanzan el umbral «Bueno» en el **percentil 75 (p75)** de las visitas reales. Google usa el Chrome User Experience Report (**CrUX**), con una ventana de 28 días, y evalúa móvil y escritorio por separado.

| Métrica | Dimensión de experiencia | Bueno (p75) | Mejorable | Pobre |
|---|---|---|---|---|
| **LCP** (Largest Contentful Paint) | Carga percibida del bloque principal visible | ≤ 2,5 s | ≤ 4,0 s | > 4,0 s |
| **INP** (Interaction to Next Paint) | Respuesta a clics, toques y teclado durante toda la visita | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (Cumulative Layout Shift) | Estabilidad visual en la peor ráfaga de saltos inesperados | ≤ 0,1 | ≤ 0,25 | > 0,25 |

**INP** sustituyó a FID en marzo de 2024 porque mide la latencia completa de cada interacción (retraso de entrada, procesamiento y presentación) durante toda la visita, no solo la espera del primer evento.

El **p75** evita dos trampas. La media se distorsiona con sesiones atípicas en conexiones caídas. La mediana (p50) oculta al 25 % de usuarios con dispositivos lentos o redes congestionadas, que suelen ser justo los que abandonan.

### Datos de campo frente a laboratorio

Cada fuente responde a una pregunta distinta:

| Fuente | Qué captura | Ventaja principal | Límite clave |
|---|---|---|---|
| **CrUX** | Usuarios reales de Chrome (28 días) | Señal oficial que usa Google Search | Lenta para validar cambios; sin desglose por despliegue |
| **RUM propio** (`web-vitals` con `attribution`) | Sesiones reales enviadas a tu telemetría | Respuesta en minutos; segmenta por versión, ruta y país | Requiere instrumentación y tráfico suficiente |
| **Laboratorio** (Lighthouse, DevTools) | Carga sintética y reproducible | Aísla causas y frena regresiones en CI | Sin INP real (usa TBT como aproximación) ni caché caliente |

Desde Safari 26.2 (diciembre de 2025), LCP e INP se pueden medir en los tres motores principales, así que tu RUM ya puede incluir iPhone. CLS sigue siendo exclusivo de Chromium, y CrUX solo recoge usuarios de Chrome: tu RUM ve más que Search Console.

### Descomposición de LCP en cuatro subfases

Optimizar LCP sin desglosarlo desperdicia días. Cuando el elemento LCP es una imagen, su tiempo total es la suma de cuatro tramos consecutivos:

1. **TTFB (Time to First Byte):** red y respuesta del servidor o CDN. Como referencia, alrededor del 40 % del presupuesto.
2. **Resource load delay:** espera entre el TTFB y el inicio de la descarga del recurso LCP. Objetivo cercano a cero (menos del 10 %). Se dispara cuando la imagen se inyecta con JavaScript o vive en un `background-image` de un CSS externo.
3. **Resource load duration:** transferencia de los bytes. Alrededor del 40 %. Crece con imágenes sin comprimir, formatos antiguos o sin CDN.
4. **Element render delay:** tiempo entre recibir los bytes y pintar el elemento. Menos del 10 %. Lo inflan CSS bloqueante, *scripts* síncronos en `<head>` o una hidratación pesada.

## Ejemplo trabajado

Óscar añadió la variante `attribution` de la librería `web-vitals` y envió cada medición a su servidor:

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

Con una semana de datos, el p75 móvil de la página de resultados quedó así: LCP 4,1 s, de los que 2,6 s eran TTFB, 0,3 s retraso de carga, 0,7 s descarga y 0,5 s renderizado. El TTFB suponía el 63 %. La consulta de tarifas se ejecutaba en cada petición sin caché.

El equipo cacheó las tarifas 60 segundos en el CDN y devolvió primero el esqueleto de la página. El TTFB bajó a 0,7 s y el LCP a 2,2 s. La compresión de imágenes, que había ocupado días, apenas habría movido 200 ms. Tres semanas después, CrUX confirmó el cambio en Search Console; el RUM propio lo había mostrado al día siguiente.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Decidir con un 98 de Lighthouse en escritorio | Se ignora la experiencia real del usuario móvil | Decidir con p75 móvil de campo y usar el laboratorio para depurar |
| Usar la media o la mediana | Se ocultan los usuarios lentos que más abandonan | Reportar siempre el p75 por dispositivo |
| Optimizar la imagen sin desglosar LCP | Se trabaja en el tramo que no domina | Medir las cuatro subfases y atacar la mayor |
| Esperar 28 días de CrUX para validar | Ciclos de mejora de un mes | Validar en RUM propio en días y confirmar después en CrUX |
| Mezclar móvil y escritorio | El escritorio rápido tapa el móvil lento | Segmentar por dispositivo, ruta y versión |

## Criterio profesional

Un profesional separa tres preguntas. «¿Cumplimos?» se responde con CrUX. «¿Qué ha cambiado y dónde?» se responde con RUM propio, segmentado por ruta, dispositivo y despliegue. «¿Por qué?» se responde en laboratorio, reproduciendo con CPU y red limitadas.

Prioriza por impacto: empieza por las plantillas con más tráfico y peor p75, no por la portada que el equipo mira cada día. Y desconfía de cualquier mejora que solo aparezca en laboratorio: si el p75 de campo no se mueve, el usuario no la ha notado.

## Checklist

- [ ] Mido LCP, INP y CLS en el p75, separando móvil y escritorio.
- [ ] Tengo RUM propio con atribución, además de CrUX.
- [ ] Segmento por ruta, dispositivo y versión desplegada.
- [ ] Desgloso LCP en sus cuatro subfases antes de optimizar.
- [ ] Uso el laboratorio para reproducir causas, no para declarar éxito.
- [ ] Valido cada cambio en RUM en días y lo confirmo en CrUX.

:::callout[Idea clave]{type="key"}
El p75 de campo dice si cumples; la atribución dice por qué no. Mide las cuatro subfases de LCP y ataca la que domina, en lugar de optimizar lo que resulta más cómodo.
:::
