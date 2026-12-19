---
title: Nueva Arquitectura y Expo Router
slug: nueva-arquitectura-y-expo-router
objective: Estructurar aplicaciones sobre la Nueva Arquitectura (Fabric, JSI y TurboModules) y definir rutas nativas con Expo Router.
minutes: 45
---

## El fin del puente legado

Durante años, React Native comunicó JavaScript con el código nativo mediante un puente asíncrono que serializaba mensajes en JSON. Ese diseño introducía latencia en gestos, mediciones de layout y lecturas frecuentes del dispositivo. **Expo SDK 54 (React Native 0.81)** fue la última versión compatible con esa arquitectura heredada; desde **Expo SDK 55 (React Native 0.83 y React 19.2)** el puente desapareció por completo y toda aplicación ejecuta en modo **bridgeless** sobre **Hermes**.

Ya no existe el interruptor `newArchEnabled: false`. Cada dependencia nativa debe soportar la Nueva Arquitectura antes de compilar.

## Las tres piezas de la Nueva Arquitectura

| Componente | Arquitectura heredada | Nueva Arquitectura (obligatoria SDK 55+) |
|---|---|---|
| **Interoperabilidad** | Puente asíncrono por lotes con serialización JSON | **JSI** (JavaScript Interface): referencias directas en C++ entre JS y objetos nativos, síncronas y sin JSON |
| **Módulos nativos** | Inicialización temprana al arrancar, contratos dinámicos | **TurboModules**: carga perezosa bajo demanda con contratos tipados generados por **Codegen** |
| **Renderizado** | Paper asíncrono, sin prioridades ni lectura síncrona de medidas | **Fabric**: árbol de sombras en C++, layout síncrono (`useLayoutEffect`) y soporte concurrente de React 19 (`<Activity>`) |

Esta base permite medir vistas antes del pintado sin saltos visuales y ejecutar código nativo crítico sin bloquear el arranque con módulos que el usuario todavía no necesita.

## Navegación nativa por archivos con Expo Router

**Expo Router** traslada el modelo de rutas basado en archivos al móvil, pero respaldado por primitivas de navegación nativas reales (stacks, pestañas y modales), no por vistas web simuladas. Cada archivo dentro de `app/` define una pantalla y su URL de **deep link** (Universal Links en iOS y App Links en Android):

```text
app/
  _layout.tsx          # Stack raíz, providers, SplashScreen y guardia de sesión
  +not-found.tsx       # Fallback explícito para deep links desconocidos
  (auth)/
    login.tsx          # URL: /login (los paréntesis omiten el grupo)
  (tabs)/
    _layout.tsx        # Barra de pestañas nativa
    index.tsx          # URL: /
    orders.tsx         # URL: /orders
  orders/[id].tsx      # URL: /orders/4821 (parámetro tipado con useLocalSearchParams)
```

Los grupos entre paréntesis como `(tabs)` o `(auth)` organizan layouts compartidos sin contaminar la ruta externa. Activar `experiments.typedRoutes` en `app.config.ts` valida destinos y parámetros en tiempo de compilación con TypeScript.

### Reglas de frontera entre rutas y dominio

Mantén `app/` delgado: las pantallas solo orquestan parámetros, layouts y estados de vista, mientras los casos de uso, esquemas de validación y clientes HTTP viven fuera (por ejemplo en `src/features/` y `src/core/`). Cuando un enlace externo abre `orders/[id]`, valida siempre `id` con un esquema antes de consultar datos o disparar efectos.

## Antipatrones frecuentes

- ✗ **Mantener dependencias nativas legadas** esperando activar un modo de compatibilidad. ✓ Auditar cada paquete nativo antes de subir a SDK 55+ y alinear paquetes oficiales con `npx expo install --fix` (versionado unificado `55.x.x`).
- ✗ **Configurar deep links manualmente en paralelo** al árbol de pantallas. ✓ Derivar las rutas directamente desde `app/` y centralizar el esquema en `app.config.ts`.
- ✗ **Guardar lógica de negocio y llamadas directas de red dentro de `_layout.tsx`**. ✓ Delegar estado de servidor y reglas en capas separadas e inyectables.

:::callout[Continuous Native Generation (CNG)]{type="key"}
En proyectos gestionados con Expo SDK 55+, trata `ios/` y `android/` como artefactos generados a partir de `app.config.ts` y tus *config plugins* mediante `npx expo prebuild --clean`. Evita editar archivos nativos a mano salvo que mantengas un flujo bare intencionalmente.
:::
