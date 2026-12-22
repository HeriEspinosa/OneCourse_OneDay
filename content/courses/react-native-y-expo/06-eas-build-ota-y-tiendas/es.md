---
title: EAS Build, actualizaciones OTA y tiendas
slug: eas-build-ota-y-tiendas
objective: Decidir entre actualizaciones OTA con EAS Update y compilaciones nativas con EAS Build y Submit, publicando de forma gradual en App Store y Google Play.
minutes: 55
---

## Situación real

Eres responsable de lanzamientos de la app de una cadena de moda con 2,1 millones de usuarios. Es la semana del Black Friday. El lunes por la mañana, la versión 5.3.0 lleva tres días publicada y el porcentaje de sesiones sin fallos (*crash-free sessions*) ha caído del 99,6 % al 97,1 %: el código de descuento rompe el checkout. A la vez, producto quiere aprovechar el arreglo para incluir el nuevo SDK nativo de pagos. Cada hora de checkout roto cuesta miles de euros, pero un arreglo mal publicado puede dejar la app inservible en cientos de miles de teléfonos. Tienes que decidir **por qué canal** va cada cambio y **cómo** se despliega.

## El concepto

Una app de Expo tiene dos capas que se publican por caminos distintos:

| Capa | Qué contiene | Cómo se publica | Tiempo hasta el usuario |
|---|---|---|---|
| **Binario nativo** | Código Swift, Kotlin y C++, módulos nativos, permisos, icono | **EAS Build** + **EAS Submit** + revisión de tienda | De horas a días |
| **Bundle JavaScript/Hermes** | Lógica de la app, pantallas, estilos, textos, imágenes | **EAS Update** (actualización OTA) | Minutos |

La regla que decide el canal es la **huella nativa** (*fingerprint*). Con `"runtimeVersion": { "policy": "fingerprint" }`, Expo calcula un hash de todo lo nativo (dependencias, *config plugins*, `app.config.ts`). Una actualización OTA solo llega a los binarios con el mismo hash. Si el cambio toca algo nativo, el hash cambia y la OTA no se entrega a binarios antiguos: hace falta un build nuevo.

| Tipo de cambio | Canal |
|---|---|
| Lógica JS/TS, estilos, textos o pantallas con módulos existentes | **OTA** |
| Nuevo módulo nativo, subida de SDK, cambio de permisos, *entitlements*, icono o *splash* | **Build nativo + tiendas** |
| Cambiar el propósito de la app o esquivar las compras integradas | **Prohibido por OTA** (directrices de Apple y políticas de Google Play) |

Novedades que debes conocer a diciembre de 2026:

- **Diffing de bundles**: desde SDK 56, EAS Update envía por defecto parches binarios (bsdiff) en lugar del bundle completo cuando el parche es claramente más pequeño. Expo estima descargas un 75 % más ligeras.
- **Minificación R8 por defecto**: desde SDK 58, los builds de *release* de Android se minifican con R8, lo que puede romper librerías que usan reflexión si no aportan sus reglas.
- **Requisitos de tienda**: desde el 28 de abril de 2026, App Store Connect exige compilar con Xcode 26 y el SDK de iOS 26; desde el 31 de agosto de 2026, Google Play exige que las apps nuevas y las actualizaciones apunten a Android 16 (API 36). Ambos mínimos suben cada año: consulta la tabla vigente.

## Ejemplo trabajado

**Paso 1. Contener.** Pausas el despliegue escalonado: el *phased release* de App Store (que libera por fases durante 7 días) y el *staged rollout* de Google Play. Así ninguna instalación nueva recibe 5.3.0 mientras investigas.

**Paso 2. Diagnosticar.** Sentry muestra un `TypeError` en `applyCoupon`, código JavaScript. Calculas la huella de la rama del arreglo y coincide con la del binario 5.3.0: el arreglo puede ir por OTA.

**Paso 3. Separar.** El SDK de pagos es nativo y cambia la huella. No viaja con el arreglo: irá en 5.3.1 por EAS Build, con su propio ciclo de pruebas.

**Paso 4. Desplegar el arreglo de forma gradual:**

```bash
eas update --channel preview --message "fix: applyCoupon con divisa nula"
# QA valida en el canal preview
eas update --channel production --rollout-percentage 10 --message "fix: applyCoupon"
```

Vigilas las sesiones sin fallos durante 30 minutos; si se mantienen por encima del 99,5 %, amplías al 50 % y después al 100 %. Si empeoran, republicas la actualización anterior y vuelves a investigar.

**Paso 5. Reanudar y cerrar.** Con el arreglo al 100 %, reanudas los despliegues de tienda: las nuevas instalaciones de 5.3.0 descargan la OTA al arrancar. Escribes el postmortem con causa raíz, cronología y acciones (una prueba del caso del cupón y la comprobación automática de la huella en EAS Workflows).

**Perfiles de `eas.json`** que sostienen este flujo: `development` (con `expo-dev-client`), `preview` (distribución interna y canal `preview`) y `production` (`.ipa` y `.aab` firmados, con `autoIncrement` del número de build).

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Mezclar un arreglo urgente de JS con un cambio nativo | El arreglo queda bloqueado días en revisión de tienda | Separar ramas: OTA para el arreglo, build propio para lo nativo |
| Forzar un `runtimeVersion` antiguo para colar código nativo | Cierres al arrancar en cuanto el JS llama a un módulo ausente | Respetar la huella: si cambió, hace falta build |
| Publicar una OTA al 100 % sin pasar por `preview` | Un error nuevo alcanza a todos los usuarios en minutos | Canal `preview`, después despliegue porcentual |
| Probar solo en *debug* | Fallos que solo aparecen en *release* (R8, Hermes optimizado) | Validar el build de `preview` con la misma configuración que producción |
| Dejar el *phased release* activo durante un incidente | Más instalaciones afectadas cada día | Pausar los despliegues de tienda al detectar el incidente |
| Usar alias de versión que no controlas | Comportamientos distintos entre builds idénticos | Fijar versiones y revisar el *changelog* de cada SDK |

## Criterio profesional

- **OTA no es un atajo para todo.** Es perfecta para arreglos y cambios de interfaz; un cambio de funcionalidad grande merece pasar por tienda, aunque técnicamente pudiera ir por OTA, para que los revisores y las notas de versión lo reflejen.
- **Umbrales antes del incidente.** Decide de antemano qué porcentaje de sesiones sin fallos detiene un despliegue (por ejemplo, 99,5 %) y quién puede detenerlo. En plena crisis nadie quiere decidir criterios.
- **Firma de las actualizaciones.** Activa la firma de código de `expo-updates` para que el dispositivo rechace bundles que no salgan de tu pipeline.
- **Políticas de tienda vivas.** Mantén al día el *Privacy Manifest* (`PrivacyInfo.xcprivacy`), la sección de seguridad de datos de Google Play y unas credenciales de prueba para los revisores: un rechazo por papeleo retrasa tanto como un error de código.

## Checklist

- [ ] `runtimeVersion` usa la política `fingerprint`.
- [ ] Cada cambio se clasifica como OTA o build nativo antes de fusionarlo.
- [ ] Las OTA pasan por `preview` y se despliegan por porcentajes con un umbral de parada definido.
- [ ] El build de `preview` se prueba con la misma configuración de *release* que producción (R8 incluido).
- [ ] Sé pausar el *phased release* de App Store y el *staged rollout* de Google Play.
- [ ] El proyecto cumple los mínimos vigentes de Xcode y de nivel de API de Google Play.

:::callout[Idea clave]{type="key"}
La huella nativa decide el canal: si solo cambió JavaScript, el arreglo viaja por OTA en minutos y por porcentajes; si cambió algo nativo, viaja en un build propio por las tiendas, sin arrastrar al arreglo urgente.
:::
