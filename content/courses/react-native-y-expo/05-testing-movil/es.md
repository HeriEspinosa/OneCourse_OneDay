---
title: Estrategia de pruebas en apps móviles
slug: testing-movil
objective: Diseñar la estrategia de pruebas de una app React Native con Jest, React Native Testing Library y flujos E2E con Maestro en la integración continua.
minutes: 55
---

## Situación real

Eres líder técnica de una app de pagos con nueve desarrolladores y un lanzamiento por semana. En el último trimestre, **tres regresiones del flujo de pago llegaron a producción**. La suite end-to-end tiene 140 pruebas, tarda 55 minutos y falla de forma aleatoria en una de cada tres ejecuciones, así que el equipo ha aprendido a ignorar la integración continua en rojo. Dirección te pide que, en un mes, la CI vuelva a ser una señal fiable y que el pago no se rompa más sin que nadie se entere antes del lanzamiento.

## El concepto

Una estrategia de pruebas reparte la confianza en capas, y cada capa responde a una pregunta distinta:

| Capa | Herramienta | Qué demuestra | Coste |
|---|---|---|---|
| **Unitaria** | Jest | La lógica pura es correcta (cálculos, reglas, transformación de datos) | Milisegundos |
| **Componente o integración** | Jest con el preset `jest-expo` y **React Native Testing Library** | Una pantalla se comporta bien cuando la persona interactúa, con la red simulada en el borde | Segundos |
| **End-to-end** | **Maestro** (o Detox) sobre un build real | Los flujos críticos funcionan en un dispositivo con código nativo | Minutos |

Tres principios guían el diseño:

1. **Prueba comportamiento, no implementación.** React Native Testing Library consulta la pantalla como lo haría una persona: por rol, texto o etiqueta accesible (`getByRole('button', { name: 'Pagar' })`). Si refactorizas el estado interno y la pantalla se comporta igual, la prueba no debe romperse. De paso, consultar por rol verifica que la pantalla es accesible.
2. **Simula en el borde.** La red se simula con MSW (en Jest, `msw/node`) y los módulos nativos con los *mocks* del preset `jest-expo`. No simules tus propios *hooks* o casos de uso: estarías probando el *mock*.
3. **Pocas pruebas end-to-end, críticas y estables.** Cada flujo E2E es caro y frágil. Reserva esta capa para lo que, si se rompe, cuesta dinero: inicio de sesión, pago, apertura de una notificación.

Una prueba **inestable** (*flaky*) es la que pasa o falla sin que cambie el código. Su coste crece rápido: si cada uno de 30 flujos falla al azar el 2 % de las veces, la suite completa solo pasa el 0,98³⁰ ≈ **54,5 %** de las ejecuciones.

## Ejemplo trabajado

**Paso 1. Lógica pura con pruebas unitarias.** Las funciones que calculan comisiones, deduplican feeds o deciden reintentos se prueban con tablas de casos en Jest: decenas de pruebas en menos de un segundo.

**Paso 2. La pantalla de pago con React Native Testing Library:**

```tsx
import { render, screen, userEvent } from '@testing-library/react-native';
import { http, HttpResponse } from 'msw';
import { server } from '@/test/msw-server';
import { CheckoutScreen } from '@/features/checkout/checkout-screen';

test('muestra el rechazo del banco y permite reintentar', async () => {
  server.use(
    http.post('*/payments', () =>
      HttpResponse.json({ code: 'card_declined' }, { status: 402 })),
  );
  const user = userEvent.setup();
  render(<CheckoutScreen orderId="48213" />);

  await user.press(screen.getByRole('button', { name: 'Pagar 42,50 €' }));

  expect(await screen.findByText('Tu banco rechazó la tarjeta')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Reintentar' })).toBeEnabled();
});
```

`findByText` espera a que aparezca el mensaje tras la respuesta simulada; nunca uses esperas fijas. Para la navegación, `renderRouter` de `expo-router/testing-library` monta un árbol de rutas en memoria y permite comprobar la ruta actual con `toHavePathname`.

**Paso 3. El flujo crítico con Maestro.** Un flujo es un archivo YAML legible que se ejecuta sobre un build real:

```yaml
appId: com.pagos.app
---
- launchApp:
    clearState: true
- tapOn: "Entrar"
- inputText: "qa+checkout@example.com"
- tapOn:
    id: "login-submit"
- assertVisible: "Mis pedidos"
- tapOn: "Pedido 48213"
- tapOn: "Pagar 42,50 €"
- assertVisible: "Pago confirmado"
```

`assertVisible` espera a que el elemento aparezca, así que el flujo no depende de pausas fijas.

**Paso 4. Reorganizar la CI.** Reduces las 140 pruebas E2E a 12 flujos críticos y mueves el resto a pruebas de componente. En cada *pull request* corren lint, typecheck, Jest (unas 900 pruebas en 4 minutos) y 3 flujos Maestro de humo sobre el build de `preview`. Por la noche, los 12 flujos se ejecutan en dos perfiles de dispositivo. Las pruebas inestables salen a una cuarentena que no bloquea, con un responsable y una fecha para corregirlas.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Probar detalles de implementación | Las pruebas se rompen al refactorizar sin cambiar el comportamiento | Consultar por rol, texto o etiqueta y afirmar lo que ve la persona |
| Snapshots de cientos de líneas | Cambian en cada PR y se aprueban sin leer | Afirmaciones explícitas del comportamiento que importa |
| Simular tus propios *hooks* o casos de uso | Las pruebas pasan y la app falla en producción | Simular solo la red (MSW) y los módulos nativos |
| Esperas fijas (`sleep`) en E2E | Flujos lentos que fallan en dispositivos más lentos | Esperas por condición: `findBy*` en Jest, `assertVisible` en Maestro |
| Reintentar automáticamente las pruebas inestables | La CI «pasa» mientras el fallo real sigue ahí | Cuarentena con responsable y corrección de la causa |
| Todo en E2E | Suites de una hora que nadie espera | Pirámide: la mayoría en unitarias y de componente |

## Criterio profesional

- **La cobertura de líneas es un indicador, no un objetivo.** Un 90 % de cobertura con afirmaciones débiles protege menos que un 60 % centrado en pagos y autenticación.
- **Maestro frente a Detox.** Maestro trata la app como una caja negra, se escribe en YAML y tolera bien las esperas, por lo que el equipo de QA puede mantenerlo. Detox se sincroniza con React Native desde dentro y permite pruebas más profundas en JavaScript, a cambio de más configuración.
- **Dispositivos reales.** Ejecuta los flujos nocturnos también en un Android de gama media y en la versión mínima de iOS que soportas; muchas regresiones solo aparecen allí.
- **La exploración manual sigue existiendo.** Las pruebas automáticas protegen lo conocido; antes de cada lanzamiento grande, una sesión de pruebas exploratorias encuentra lo que nadie había previsto.

## Checklist

- [ ] La lógica de negocio pura tiene pruebas unitarias rápidas.
- [ ] Las pantallas con lógica se prueban con React Native Testing Library consultando por rol, texto o etiqueta.
- [ ] La red se simula en el borde y no hay *mocks* de mis propios casos de uso.
- [ ] Hay entre 5 y 15 flujos E2E críticos, sin esperas fijas.
- [ ] La CI ejecuta un subconjunto de humo en cada PR y la suite completa por la noche.
- [ ] Las pruebas inestables tienen cuarentena, responsable y fecha de corrección.

:::callout[Idea clave]{type="key"}
Una estrategia de pruebas sana pone la mayor parte de la confianza en pruebas rápidas de lógica y de pantallas consultadas como las usa una persona, y reserva pocos flujos end-to-end, estables, para lo que no puede romperse.
:::
