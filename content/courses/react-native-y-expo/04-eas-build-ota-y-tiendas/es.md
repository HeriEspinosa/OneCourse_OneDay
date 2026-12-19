---
title: EAS Build, actualizaciones OTA y tiendas
slug: eas-build-ota-y-tiendas
objective: Decidir entre despliegues OTA con EAS Update y compilaciones nativas con EAS Build y Submit cumpliendo las políticas de App Store y Google Play.
minutes: 45
---

## Perfiles de compilación en `eas.json`

En una app profesional de Expo SDK 55+, **Expo Go** solo sirve para prototipos rápidos sin módulos nativos personalizados. Para desarrollo diario y entregas reproducibles, **EAS Build** compila tres perfiles bien diferenciados en `eas.json`:

- **`development`:** genera un *Development Build* con `expo-dev-client` que incluye tus módulos nativos reales y se conecta a Metro en tu máquina.
- **`preview`:** produce binarios internos (Ad Hoc / TestFlight en iOS, APK o pista interna en Android) conectados al canal `preview` para QA.
- **`production`:** compila `.ipa` y `.aab` firmados con `autoIncrement: true` en el número de build, listos para enviarse mediante **`eas submit`** a App Store Connect y Google Play Console.

## Decisión en producción: ¿OTA (`EAS Update`) o build nativo?

Una actualización **Over-The-Air (OTA)** distribuye un nuevo bundle JavaScript/Hermes y assets estáticos directamente a binarios ya instalados, sin pasar por la cola de revisión de tiendas. En Expo SDK 55, además, `enableBsdiffPatchSupport` permite enviar parches binarios diferenciales de bytecode Hermes (~75 % más ligeros). Sin embargo, el límite técnico y legal es estricto:

| Tipo de cambio | Canal válido | Motivo |
|---|---|---|
| Corrección de lógica JS/TS, estilos, textos o pantallas con módulos existentes | **OTA (`EAS Update`)** | La capa nativa del binario no cambia |
| Nuevo módulo nativo (`expo-camera`, biometría, SDK de pagos) o actualización de Expo SDK | **Build nativo (`EAS Build` + tiendas)** | El binario instalado no contiene el TurboModule ni el código nativo |
| Cambio de permisos (`Info.plist` / `AndroidManifest.xml`), *entitlements*, icono o *splash* | **Build nativo (`EAS Build` + tiendas)** | Requiere regenerar el binario y revisión de tienda |
| Cambio sustancial del propósito de la app o intento de eludir compras in-app | **Prohibido por OTA** | Viola Apple Guideline 2.5.2 y las políticas de Google Play |

### `runtimeVersion` con política `fingerprint`

Para impedir que una actualización OTA incompatible rompa binarios antiguos al arrancar, declara siempre la política automática basada en **`@expo/fingerprint`**:

```json
{
  "expo": {
    "runtimeVersion": { "policy": "fingerprint" }
  }
}
```

Expo calcula un hash determinista de toda la huella nativa (dependencias nativas, *config plugins* y `app.config.ts`). Si solo cambia JavaScript, el hash coincide y `eas update` llega a los dispositivos; si cambia cualquier pieza nativa, el hash varía y EAS bloquea la entrega incompatible hasta publicar un nuevo `EAS Build`. Nunca fuerces manualmente un `runtimeVersion` antiguo para «colar» código que invoca módulos nativos ausentes.

## Despliegue seguro y revisión en tiendas

1. **Firma criptográfica y despliegue gradual:** activa *code signing* en `expo-updates` para verificar la autenticidad del bundle en el dispositivo y usa `--rollout-percentage` (por ejemplo 10 % → 50 % → 100 %) vigilando *crash-free rate* en Sentry antes de escalar.
2. **Requisitos de App Store y Google Play:** mantén actualizado `PrivacyInfo.xcprivacy` (Privacy Manifest en iOS), la sección **Data Safety** en Google Play y credenciales demo activas para revisores. Valida siempre el binario en TestFlight y en pista interna/cerrada antes de liberar a producción.

## Antipatrones frecuentes

- ✗ **Acoplar un hotfix JS urgente con un cambio nativo en el mismo release**. ✓ Separar el parche JS en una rama limpia sobre el *fingerprint* actual (OTA inmediata) y enviar la funcionalidad nativa en su propio build.
- ✗ **Empujar una OTA al 100 % sin pasar por `preview` ni *rollout* porcentual**. ✓ Validar en `preview`, desplegar de forma gradual y conservar capacidad de *rollback*.

:::callout[Regla de oro del fingerprint]{type="tip"}
Automatiza en CI/EAS Workflows la comprobación del `fingerprint`: si coincide con el binario en producción, dispara `eas update` con rollout gradual; si cambió, dispara automáticamente `eas build` y envía el binario a TestFlight y Google Play Internal Testing.
:::
