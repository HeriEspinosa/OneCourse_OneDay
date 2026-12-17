---
title: Pruebas e2e estables con Playwright
slug: pruebas-e2e-estables-con-playwright
objective: Diseñar pruebas e2e con localizadores accesibles, aserciones con reintento y datos aislados para eliminar las pruebas inestables.
minutes: 45
---

## Lo que solo una prueba e2e detecta

Una prueba **de extremo a extremo** (e2e) abre un navegador real y recorre la aplicación como una persona: entra, rellena un formulario, paga. Detecta lo que las unitarias no ven: rutas mal configuradas, una API que cambió de formato, un botón tapado por otro elemento. Son más lentas y caras, así que se reservan para los **flujos críticos** del negocio.

**Playwright** controla Chromium, Firefox y WebKit con una sola API y genera trazas (capturas, red y DOM paso a paso) cuando algo falla.

## Localizadores como los usaría una persona

```ts
await page.getByLabel('Correo electrónico').fill('ana@ejemplo.com');
await page.getByRole('button', { name: 'Crear cuenta' }).click();
await expect(page.getByRole('heading', { name: 'Bienvenida, Ana' })).toBeVisible();
```

`getByRole`, `getByLabel` y `getByText` buscan elementos por su **rol y nombre accesible**. Así la prueba no se rompe si cambia una clase CSS, y además comprueba la accesibilidad: si no encuentras el botón por su rol, un lector de pantalla tampoco.

## Por qué las pruebas e2e se vuelven inestables

| Causa | Solución |
|---|---|
| `waitForTimeout(3000)` «por si acaso» | Aserciones web con reintento: `await expect(locator).toBeVisible()` espera sola hasta que se cumple |
| Datos compartidos entre pruebas | Cada prueba crea sus propios datos (por API o fixtures) con identificadores únicos |
| Dependencia del orden | Cada prueba arranca con un contexto de navegador nuevo y limpio |
| Servicios externos reales (pagos, correo) | Entornos de prueba del proveedor o un servidor de correo local como Mailpit |
| Selectores frágiles (`div > span:nth-child(3)`) | Localizadores por rol, etiqueta o `data-testid` como último recurso |

## Inestable no es «falla a veces»: es un error

Una prueba que falla de forma intermitente esconde una carrera real o un problema de diseño de la prueba. Los **reintentos automáticos** ayudan a que la CI no se bloquee, pero si una prueba solo pasa al segundo intento hay que investigarla con la traza, no ignorarla. Una suite en la que nadie confía deja de proteger el producto.

:::callout[Pocas, pero críticas]{type="tip"}
Unas pocas pruebas e2e de los flujos que generan ingresos (registro, compra, acceso) aportan más que cientos de pruebas e2e de detalles que una prueba unitaria cubriría mejor.
:::
