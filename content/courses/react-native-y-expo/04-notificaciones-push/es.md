---
title: Notificaciones push que la gente acepta
slug: notificaciones-push
objective: Configurar notificaciones push con expo-notifications pidiendo el permiso a tiempo, con canales, tokens vigentes y apertura segura por deep link.
minutes: 50
---

## Situación real

Eres desarrollador móvil en una farmacia en línea con 420 000 instalaciones. Las notificaciones de «tu pedido está listo para recoger» son la función que más reduce llamadas al centro de atención, pero los datos no acompañan: solo el **31 %** de los usuarios de iOS aceptó el permiso, el **18 %** de los envíos falla con el error `DeviceNotRegistered` y, cuando alguien toca el aviso con la app cerrada, se abre la pantalla de inicio en lugar del pedido. Además, legal ha detectado que una notificación de prueba mostraba el nombre de un medicamento en la pantalla de bloqueo. Te piden rediseñar el flujo completo antes de la campaña de invierno.

## El concepto

Una notificación push recorre una cadena con cinco eslabones, y cada uno puede romperse por separado:

1. **Permiso.** iOS muestra el diálogo del sistema **una sola vez**; si la persona lo rechaza, solo puede reactivarlo desde Ajustes. Android 13 o superior exige el permiso en tiempo de ejecución `POST_NOTIFICATIONS`, y en esas versiones el diálogo no aparece hasta que existe al menos un **canal** de notificación.
2. **Token.** El dispositivo obtiene un token de APNs (iOS) o FCM (Android). Con `expo-notifications`, `getExpoPushTokenAsync({ projectId })` lo envuelve en un token `ExponentPushToken[...]` que el servicio de push de Expo sabe enrutar. Los tokens cambian al reinstalar o restaurar un dispositivo.
3. **Registro en tu backend.** Guardas el token **por dispositivo**, no por usuario, y lo actualizas en cada arranque.
4. **Envío.** El servicio de push de Expo acepta como máximo 100 mensajes por petición y devuelve un *ticket* por mensaje. Más tarde consultas los **recibos**: `DeviceNotRegistered` significa que debes dejar de enviar a ese token; `MessageTooBig`, que superaste el límite de 4 KB de carga útil.
5. **Recepción.** En primer plano decide `setNotificationHandler`; al tocar la notificación responde un *listener* de respuesta; y si la app estaba cerrada, la respuesta se recupera al arrancar.

Desde SDK 53, Expo Go en Android ya no admite notificaciones push remotas: se prueban con un *development build*.

## Ejemplo trabajado

**Paso 1. Pedir el permiso cuando aporta valor.** En lugar de pedirlo al abrir la app por primera vez, muestras una pantalla propia justo después del primer pedido: «¿Te avisamos cuando esté listo para recoger?». Solo si la persona acepta, lanzas el diálogo del sistema.

**Paso 2. Registrar canal, permiso y token:**

```ts
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export async function registerForPush(): Promise<string | null> {
  if (!Device.isDevice) return null; // prueba push en dispositivos físicos
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('orders', {
      name: 'Estado de pedidos',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  const result = current.granted ? current : await Notifications.requestPermissionsAsync();
  if (!result.granted) return null;
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
  return data;
}
```

El token se envía a la API con el identificador del dispositivo y se hace *upsert* en una tabla `push_devices(user_id, device_id, token, updated_at)`.

**Paso 3. Abrir la pantalla correcta, también en arranque en frío.** La notificación lleva en `data` una ruta como `/orders/48213`. La app la valida contra una lista de patrones permitidos antes de navegar, tanto en el *listener* como al arrancar:

```tsx
import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { useEffect } from 'react';

const ALLOWED_ROUTE = /^\/orders\/\d{1,10}$/;

export function useNotificationNavigation() {
  const last = Notifications.useLastNotificationResponse();
  useEffect(() => {
    const url = last?.notification.request.content.data?.url;
    if (typeof url === 'string' && ALLOWED_ROUTE.test(url)) router.push(url);
  }, [last]);
}
```

**Paso 4. Enviar y limpiar desde el servidor.** El backend agrupa los mensajes en bloques de 100, guarda los tickets y, unos minutos después, consulta los recibos: borra los tokens con `DeviceNotRegistered` y alerta si aparecen `MessageRateExceeded` o `MessageTooBig`.

**Paso 5. Proteger la pantalla de bloqueo.** El texto visible es genérico («Tu pedido está listo para recoger») y el detalle se carga dentro de la app, tras la sesión.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Pedir el permiso en el primer arranque | Tasa de aceptación baja y sin posibilidad de repetir en iOS | Pantalla propia en el momento de valor y diálogo del sistema solo tras un «sí» |
| No crear canal antes de pedir permiso en Android 13+ | El diálogo nunca aparece en esos dispositivos | Crear el canal con `setNotificationChannelAsync` antes de solicitar |
| Guardar un solo token por usuario | Las notificaciones llegan al iPad pero no al teléfono | Tabla de dispositivos con *upsert* en cada arranque |
| Ignorar los recibos | Coste creciente y tasa de error del 18 % | Borrar tokens con `DeviceNotRegistered` tras cada lote |
| Datos sensibles en el cuerpo | El texto aparece en la pantalla de bloqueo | Mensaje genérico y detalle dentro de la app autenticada |
| Navegar a `data.url` sin validar | Una herramienta de marketing mal configurada abre rutas internas | Lista de patrones permitidos antes de `router.push` |

## Criterio profesional

- **Push, bandeja dentro de la app o correo.** Usa push para lo urgente y accionable (pedido listo, pago rechazado). Lo informativo puede esperar en una bandeja interna; lo que exige registro formal va por correo.
- **Transaccional frente a marketing.** Las promociones necesitan un consentimiento propio en muchos mercados y deben ir en un canal separado que la persona pueda silenciar sin perder los avisos de pedidos.
- **Frecuencia y horario.** Limita los envíos promocionales por semana y respeta la zona horaria: una promoción a las 3:00 es la vía más rápida a la desinstalación.
- **Servicio de Expo, APNs y FCM directos o un proveedor.** El servicio de Expo simplifica la gestión de credenciales y basta para la mayoría de apps. Integra APNs y FCM directamente cuando necesites funciones avanzadas o volúmenes que justifiquen el mantenimiento; un proveedor de mensajería añade segmentación y analítica a cambio de coste y dependencia.
- **Las notificaciones de solo datos no son un sistema de sincronización.** iOS las limita según batería y uso; los datos críticos se sincronizan al abrir la app.

## Checklist

- [ ] El permiso se pide en un momento de valor, con una pantalla propia antes del diálogo del sistema.
- [ ] En Android existe al menos un canal antes de solicitar el permiso, y las promociones van en un canal aparte.
- [ ] Los tokens se guardan por dispositivo y se actualizan en cada arranque.
- [ ] El backend procesa los recibos y elimina los tokens con `DeviceNotRegistered`.
- [ ] La ruta de cada notificación se valida antes de navegar, también en arranque en frío.
- [ ] Ningún dato sensible aparece en el texto visible de la notificación.

:::callout[Idea clave]{type="key"}
Una notificación push solo funciona si los cinco eslabones resisten: permiso pedido en el momento de valor, canal y token vigentes, envío con recibos procesados y apertura validada de la pantalla correcta.
:::
