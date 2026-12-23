---
title: Proxy, configuración y despliegue
slug: proxy-configuracion-y-despliegue
objective: Configurar proxy.ts, variables de entorno, cabeceras de seguridad y observabilidad para desplegar una app Next.js en producción.
minutes: 50
---

## Situación real

La tienda sale a producción el lunes. En el ensayo del viernes aparecieron cuatro problemas: la clave secreta de pagos estaba en una variable `NEXT_PUBLIC_`, el panel de administración solo estaba protegido por una redirección, la aplicación arrancó sin la URL del servicio de envíos y falló tres horas después, y nadie sabía qué errores estaban viendo los usuarios. Te piden la lista de configuración y el proceso de despliegue para que el lanzamiento no dependa de la suerte.

## El concepto

**`proxy.ts`: la capa delante de la aplicación.** En Next.js 16, `proxy.ts` sustituye a `middleware.ts`. Se ejecuta antes de resolver cada ruta y, por defecto, en el runtime de Node.js. Sirve para redirigir, reescribir rutas, añadir cabeceras o hacer comprobaciones rápidas:

```ts
// proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  if (!request.cookies.has('session')) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
```

El `matcher` limita en qué rutas se ejecuta: sin él, también corre para cada archivo estático. Y una regla de seguridad: el proxy hace una **comprobación optimista**. La autorización real se repite junto a los datos y en cada Server Action, porque son la última barrera.

**Variables de entorno.**

| Tipo | Cuándo se lee | Quién la ve |
|---|---|---|
| Sin prefijo, como `DATABASE_URL` | En tiempo de ejecución, en el servidor | Solo el servidor |
| `NEXT_PUBLIC_*` | Se incrusta en el JavaScript durante el **build** | Cualquier visitante |

Cambiar una variable pública exige volver a construir. Ningún secreto lleva el prefijo público. Además, las variables se **validan al arrancar** con un esquema Zod: si falta una, la aplicación no arranca, en lugar de fallar en mitad de una compra.

**Cabeceras de seguridad.** La función `headers()` de `next.config.ts` añade a todas las respuestas cabeceras como `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` y una **Content Security Policy**. Si la CSP usa un *nonce* distinto por petición, se genera en `proxy.ts` y esas páginas se renderizan por petición, porque un nonce cacheado no protegería nada.

**Observabilidad.** `instrumentation.ts` exporta `register()`, que se ejecuta al arrancar cada instancia del servidor y es el lugar para iniciar OpenTelemetry, y `onRequestError`, que recibe los errores del servidor para enviarlos a tu sistema de monitorización. Para trabajo secundario, como analítica o registros, `after()` lo ejecuta después de enviar la respuesta, sin retrasar al usuario.

**Desplegar.** Next.js se despliega en plataformas gestionadas o como servidor Node.js propio. Para contenedores, `output: 'standalone'` genera un servidor mínimo con solo las dependencias necesarias. En cualquier caso, el flujo es el mismo: integración continua, build, migraciones, vista previa, producción y vigilancia.

## Ejemplo trabajado

**Paso 1. Secretos.** La clave secreta de pagos pierde el prefijo `NEXT_PUBLIC_` y se rota, porque ya estuvo expuesta en un build. En el cliente solo queda la clave publicable.

**Paso 2. Validación al arrancar.** Un módulo `env.ts` valida todas las variables con Zod. En el siguiente ensayo, la falta de la URL de envíos detiene el despliegue en la vista previa, no en producción.

**Paso 3. Proxy y autorización.** `proxy.ts` redirige al login sin sesión en `/admin`, con un matcher que solo cubre esas rutas. Cada Server Action del panel comprueba además el rol del usuario.

**Paso 4. Cabeceras y observabilidad.** Se añaden HSTS, `nosniff`, `Referrer-Policy` y la CSP. `instrumentation.ts` envía los errores con su ruta y versión al sistema de monitorización.

**Paso 5. Pipeline.** Lint, tipos y pruebas; build; migraciones; vista previa con prueba rápida; promoción a producción; y una hora de vigilancia de errores y métricas tras cada lanzamiento.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Secretos con prefijo `NEXT_PUBLIC_` | La clave aparece en el JavaScript público | Quitar el prefijo y rotar la clave |
| Confiar solo en el proxy para autorizar | Acciones accesibles sin permiso | Verificar también junto a los datos |
| Proxy sin `matcher` | Latencia en archivos estáticos | Limitarlo a las rutas necesarias |
| Variables sin validar | Fallos horas después del arranque | Esquema Zod al iniciar |
| Silenciar errores de tipos en el build | Errores que llegan a producción | Corregirlos antes de desplegar |
| Desplegar sin observabilidad | Te enteras de los fallos por los clientes | `instrumentation.ts` y alertas |

## Criterio profesional

- **Defensa en profundidad.** El proxy filtra pronto, pero cada capa comprueba lo suyo.
- **Fallar pronto y en voz alta.** Mejor un despliegue detenido que una compra fallida.
- **Los secretos tienen ciclo de vida.** Si un secreto se expone, se rota; borrarlo del código no basta.
- **Lanzar es empezar a observar.** Un despliegue no termina hasta comprobar errores y métricas.

## Checklist

- [ ] Ningún secreto lleva el prefijo `NEXT_PUBLIC_`.
- [ ] Las variables de entorno se validan al arrancar.
- [ ] `proxy.ts` tiene un `matcher` y la autorización se repite junto a los datos.
- [ ] Las cabeceras de seguridad están configuradas para todas las rutas.
- [ ] Los errores del servidor se envían a un sistema de monitorización.
- [ ] El pipeline incluye pruebas, migraciones, vista previa y vigilancia.

:::callout[Idea clave]{type="key"}
Desplegar Next.js con calidad profesional es configuración, no suerte: secretos solo en el servidor, variables validadas al arrancar, `proxy.ts` como filtro rápido y no como única barrera, cabeceras de seguridad y observabilidad desde el primer día.
:::
