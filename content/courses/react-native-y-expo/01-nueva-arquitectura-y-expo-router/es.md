---
title: Nueva Arquitectura y Expo Router
slug: nueva-arquitectura-y-expo-router
objective: Estructurar una app sobre la Nueva Arquitectura de React Native y definir sus rutas, grupos protegidos y deep links validados con Expo Router.
minutes: 50
---

## Situación real

Eres desarrolladora móvil en una cadena de tiendas de electrónica con 180 000 usuarios activos al mes en su app de pedidos. La app nació en 2022 sobre Expo SDK 47, con React Navigation configurado a mano y tres librerías nativas sin mantenimiento. Marketing quiere lanzar en enero una campaña con enlaces del tipo `https://tienda.example.com/orders/48213` que abran directamente el detalle del pedido, y el equipo de plataforma te pide subir a la versión estable actual de Expo (**SDK 58, con React Native 0.88 y React 19.3**, a diciembre de 2026). Al intentar compilar, dos dependencias fallan porque solo funcionaban con el puente heredado. Tienes una semana para dejar una base que el equipo pueda mantener durante los próximos dos años.

## El concepto

La **Nueva Arquitectura** de React Native sustituye el antiguo puente asíncrono, que serializaba cada mensaje entre JavaScript y el código nativo en JSON, por tres piezas que trabajan juntas:

| Pieza | Qué resuelve | Consecuencia práctica |
|---|---|---|
| **JSI** (JavaScript Interface) | JavaScript mantiene referencias directas a objetos C++ | Llamadas síncronas y sin serialización: almacenamiento, criptografía y gestos más rápidos |
| **TurboModules** | Módulos nativos con contratos tipados generados por **Codegen** | Se cargan bajo demanda, no al arrancar, y el compilador detecta firmas incompatibles |
| **Fabric** | Renderizador con árbol de sombras en C++ | Medición síncrona de layout, prioridades de React concurrente y menos saltos visuales |

El calendario importa para tomar decisiones: React Native congeló la arquitectura heredada en junio de 2025, **Expo SDK 54 fue la última versión que la admitía** y desde **SDK 55** la opción `newArchEnabled` ya no existe. Toda app actual se ejecuta en modo *bridgeless* sobre Hermes. Por eso, antes de subir de versión, cada dependencia nativa debe ser compatible; no hay interruptor de emergencia.

**Expo Router** es la capa de navegación: cada archivo dentro de `app/` es una pantalla y, a la vez, una URL. Ese mismo árbol genera los deep links (Universal Links en iOS y App Links en Android), de modo que la navegación interna y la externa nunca se desincronizan. Desde SDK 58, el núcleo de navegación se reescribió para que el estado y las claves de ruta sean deterministas, y las **pestañas nativas** (`expo-router/native-tabs`) son estables: usan la barra de pestañas del sistema en lugar de una imitación en JavaScript.

El modelo mental: **`app/` describe qué pantallas existen y quién puede verlas; tu dominio vive fuera**. Los grupos entre paréntesis, como `(tabs)` o `(auth)`, comparten layout sin aparecer en la URL, y `Stack.Protected` decide qué rutas existen según el estado de la sesión.

## Ejemplo trabajado

Así queda la estructura que propones para la app de pedidos:

```text
app/
  _layout.tsx          # Stack raíz con providers y rutas protegidas
  +not-found.tsx       # Pantalla para enlaces desconocidos
  +native-intent.tsx   # Reescribe enlaces antiguos de campañas
  (auth)/
    login.tsx          # URL: /login
  (tabs)/
    _layout.tsx        # Pestañas nativas
    index.tsx          # URL: /
    orders.tsx         # URL: /orders
  orders/[id].tsx      # URL: /orders/48213
src/
  core/orders/         # Casos de uso y esquemas de dominio
  infrastructure/api/  # Cliente HTTP
```

Paso 1. El layout raíz solo decide **qué rutas existen** según la sesión; no hace llamadas de red:

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router';
import { useSession } from '@/features/auth/use-session';

export default function RootLayout() {
  const { isSignedIn } = useSession();
  return (
    <Stack>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="orders/[id]" options={{ title: 'Pedido' }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="(auth)/login" options={{ title: 'Entrar' }} />
      </Stack.Protected>
    </Stack>
  );
}
```

Paso 2. La pantalla de detalle **valida el parámetro** antes de consultar datos, porque un deep link es entrada externa y cualquiera puede fabricarlo:

```tsx
// app/orders/[id].tsx
import { Redirect, useLocalSearchParams } from 'expo-router';
import { z } from 'zod';
import { OrderDetail } from '@/features/orders/order-detail';

const paramsSchema = z.object({ id: z.string().regex(/^\d{1,10}$/) });

export default function OrderScreen() {
  const parsed = paramsSchema.safeParse(useLocalSearchParams());
  if (!parsed.success) return <Redirect href="/orders" />;
  return <OrderDetail orderId={parsed.data.id} />;
}
```

Paso 3. Antes de subir el SDK ejecutas `npx expo install --fix` para alinear las versiones de los paquetes oficiales y `npx expo-doctor` para detectar dependencias sin soporte de la Nueva Arquitectura. Sustituyes las dos librerías abandonadas por equivalentes mantenidos o por un módulo propio escrito con la **Expo Modules API** en Swift y Kotlin.

Paso 4. Como el proyecto usa **Continuous Native Generation (CNG)**, las carpetas `ios/` y `android/` no se editan a mano: se regeneran con `npx expo prebuild --clean` a partir de `app.config.ts` y de los *config plugins*.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Subir de SDK con dependencias nativas heredadas | La compilación falla o `expo-doctor` marca paquetes sin soporte de la Nueva Arquitectura | Auditar dependencias antes de subir y sustituir o reescribir con Expo Modules API |
| Confiar en el parámetro de un deep link | Un enlace como `/orders/../admin` o con texto arbitrario llega a la API | Validar cada parámetro con un esquema y redirigir si no cumple |
| Lógica de negocio y llamadas de red en `_layout.tsx` | El arranque se vuelve lento y los layouts son imposibles de probar | Dejar los layouts como composición y mover casos de uso a `src/core` |
| Editar `ios/` o `android/` a mano en un proyecto CNG | Los cambios desaparecen tras `prebuild --clean` | Expresar el cambio en `app.config.ts` o en un *config plugin* |
| Configurar deep links en paralelo al árbol de rutas | Enlaces que abren pantallas equivocadas tras renombrar archivos | Derivar los enlaces del árbol `app/` y usar `+native-intent` para URLs heredadas |

## Criterio profesional

- **CNG frente a proyecto *bare***: CNG es la opción por defecto porque convierte cada subida de SDK en un cambio de configuración revisable. Mantén `ios/` y `android/` versionados solo si integras SDKs nativos que no admiten *config plugins*, y asume el coste de mantenerlos tú.
- **Escribir un módulo nativo propio** tiene sentido cuando la librería existente está abandonada o solo necesitas una función concreta del sistema. Con Expo Modules API son unas decenas de líneas en Swift y Kotlin, pero desde ese momento eres responsable de sus pruebas en ambas plataformas.
- **Subir de SDK** cada uno o dos lanzamientos es más barato que saltar cuatro versiones de golpe: cada salto pequeño trae pocos cambios incompatibles y se revisa en un día.
- **Rutas protegidas** con `Stack.Protected` mejoran la experiencia, pero no son seguridad: la autorización real sigue en el servidor.

## Checklist

- [ ] Ejecuté `npx expo-doctor` y `npx expo install --fix` antes de subir de SDK.
- [ ] Ninguna dependencia nativa depende del puente heredado.
- [ ] `app/` solo contiene pantallas y layouts; el dominio vive en `src/`.
- [ ] Cada parámetro de ruta se valida con un esquema antes de usarse.
- [ ] Los enlaces heredados de campañas pasan por `+native-intent` y los desconocidos terminan en `+not-found`.
- [ ] No hay cambios manuales en `ios/` ni `android/` fuera de *config plugins*.

:::callout[Idea clave]{type="key"}
En React Native actual no hay vuelta atrás a la arquitectura heredada: audita tus dependencias nativas antes de subir de SDK y deja que el árbol `app/` de Expo Router sea la única fuente de verdad de pantallas, permisos de navegación y deep links.
:::
