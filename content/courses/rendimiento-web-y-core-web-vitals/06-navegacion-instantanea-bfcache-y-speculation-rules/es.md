---
title: Navegación instantánea con bfcache y Speculation Rules
slug: navegacion-instantanea-bfcache-y-speculation-rules
objective: Habilitar la caché atrás/adelante y aplicar Speculation Rules con mejora progresiva para que las navegaciones frecuentes sean instantáneas.
minutes: 50
---

## Situación real

Clara dirige el rendimiento web de Diario Litoral, un periódico digital. Sus lectores siguen un patrón muy claro: abren la portada, entran en una noticia, vuelven atrás y entran en otra. Cada vuelta a la portada tardaba 1,8 s en móvil porque la página se cargaba entera de nuevo, con su publicidad y su JavaScript.

Las herramientas de desarrollo mostraban el motivo: la portada no podía guardarse en la caché atrás/adelante. Había un manejador `unload` de un *script* de analítica antiguo y una conexión WebSocket de última hora que nunca se cerraba. Además, el equipo se preguntaba si podía adelantar la carga de la noticia en la que el lector estaba a punto de pulsar. Las dos ideas apuntaban a lo mismo: la navegación más rápida es la que ya está hecha antes de que el usuario la pida.

## El concepto

### La caché atrás/adelante (bfcache)

La **bfcache** guarda en memoria una instantánea completa de la página (DOM, estado de JavaScript y posición de desplazamiento) cuando el usuario sale de ella. Si vuelve con los botones atrás o adelante, la página se restaura al instante, sin peticiones de red ni ejecución de *scripts* de arranque. Todos los navegadores principales la implementan.

Una página no entra en la bfcache si hace cosas que el navegador no puede congelar con seguridad. Las causas más comunes son:

- Un manejador del evento **`unload`**: usa `pagehide` o `visibilitychange` en su lugar.
- Conexiones abiertas, como **WebSocket** o WebRTC, que no se cierran en `pagehide`.
- La cabecera **`Cache-Control: no-store`** en el documento. Desde 2025, Chrome permite la bfcache con `no-store` en la mayoría de los casos, pero expulsa la página si cambian las *cookies* y limita su vida a 3 minutos; otros navegadores pueden seguir bloqueándola.

El panel **Application › Back/forward cache** de DevTools indica si una página es apta y por qué no. En producción, el API `notRestoredReasons` permite medirlo en campo.

Cuando una página vuelve de la bfcache, se dispara `pageshow` con `event.persisted === true`. Es el momento de refrescar datos que puedan haber caducado, como un contador de carrito o las noticias de última hora.

```js
window.addEventListener('pageshow', (event) => {
  if (event.persisted) refreshBreakingNews();
});
window.addEventListener('pagehide', () => liveSocket.close());
```

### Speculation Rules: adelantarse a la siguiente página

El API **Speculation Rules** permite declarar en JSON qué navegaciones probables se deben **precargar** (`prefetch`, solo el documento) o **prerenderizar** (`prerender`, la página entera en segundo plano, lista para mostrarse al instante).

```html
<script type="speculationrules">
{
  "prerender": [{
    "where": { "href_matches": "/noticias/*" },
    "eagerness": "moderate"
  }]
}
</script>
```

El campo `eagerness` controla cuándo especular: `immediate` y `eager` lo hacen en cuanto se procesan las reglas, `moderate` al mantener el puntero sobre el enlace y `conservative` al empezar a pulsarlo. Cuanto más pronto, más acierto en velocidad y más riesgo de gastar recursos en páginas que no se visitan.

Hay tres precauciones. La primera: Speculation Rules solo funciona en navegadores Chromium; se comprueba con `HTMLScriptElement.supports('speculationrules')` y los demás navegadores ignoran el bloque, así que es mejora progresiva. La segunda: el prerenderizado ejecuta JavaScript, por lo que la analítica y la publicidad deben esperar a que la página se muestre (`document.prerendering` y el evento `prerenderingchange`). La tercera: nunca se especula con URLs que cambian estado, como cerrar sesión o añadir al carrito.

## Ejemplo trabajado

Clara empezó por la bfcache. Sustituyó el `unload` de la analítica por `pagehide`, cerró el WebSocket en `pagehide` y lo reabrió en `pageshow`, donde además refrescaba las noticias de última hora. DevTools pasó a mostrar la portada como apta.

Después añadió Speculation Rules con `prerender` y `eagerness: "moderate"` solo para `/noticias/*`, excluyendo `/cuenta/*` y los enlaces de suscripción. Revisó que el *script* de publicidad comprobara `document.prerendering` para no contar impresiones de páginas que nadie veía.

Con el RUM segmentado por tipo de navegación, el resultado fue claro: el 38 % de las navegaciones móviles a la portada eran restauraciones desde la bfcache, con un LCP prácticamente nulo, y las noticias prerenderizadas se mostraban con un LCP p75 de 0,3 s en Chrome. El coste de servidor subió un 4 % por las especulaciones que no se usaron, una cifra que el equipo aceptó a cambio de la mejora.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Mantener manejadores `unload` | La página nunca entra en la bfcache | `pagehide` o `visibilitychange` |
| No refrescar datos al volver | El usuario ve un carrito o noticias antiguos | Comprobar `event.persisted` en `pageshow` |
| `eagerness: "immediate"` en todos los enlaces | Gasto de red y servidor en páginas que nadie abre | `moderate` o `conservative` y patrones acotados |
| Prerenderizar URLs que cambian estado | Acciones que el usuario no ha pedido | Excluirlas siempre de las reglas |
| Contar analítica durante el prerenderizado | Impresiones y visitas infladas | Esperar a `prerenderingchange` |

## Criterio profesional

Empieza por la bfcache: es gratuita, funciona en todos los navegadores y mejora las navegaciones atrás y adelante, que suelen ser una parte notable del tráfico móvil. Retirar los `unload` es casi siempre el cambio con mejor relación entre esfuerzo y resultado.

Usa Speculation Rules donde la siguiente página es muy predecible y barata de generar, y mide tanto el beneficio como el coste. Separa en tu RUM las navegaciones normales, las restauradas desde la bfcache y las prerenderizadas; si no, el promedio mezclará experiencias muy distintas.

## Checklist

- [ ] Ninguna página clave usa manejadores `unload`.
- [ ] Cierro las conexiones en `pagehide` y las reabro en `pageshow`.
- [ ] Refresco los datos sensibles al tiempo cuando `event.persisted` es `true`.
- [ ] Reviso la aptitud para bfcache en DevTools y en campo.
- [ ] Mis reglas de especulación usan patrones acotados y excluyen acciones.
- [ ] La analítica y la publicidad respetan el prerenderizado.
- [ ] El RUM separa los tipos de navegación.

:::callout[Idea clave]{type="key"}
Las navegaciones más rápidas no se optimizan, se evitan: la bfcache restaura la página anterior al instante y Speculation Rules prepara la siguiente antes del clic. Retira los `unload`, acota las especulaciones y mide cada tipo de navegación por separado.
:::
