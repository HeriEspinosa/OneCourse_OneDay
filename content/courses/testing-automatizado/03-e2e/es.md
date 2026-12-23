---
title: Pruebas e2e estables con Playwright
slug: pruebas-e2e-estables-con-playwright
objective: Diseñar pruebas e2e con localizadores accesibles, aserciones con reintento y datos aislados para eliminar las pruebas inestables.
minutes: 50
---

## Situación real

Marcos es responsable de calidad en Ferretería Rayo, una tienda en línea de bricolaje. La suite e2e tenía 240 pruebas, tardaba 50 minutos y fallaba en uno de cada cuatro despliegues sin que hubiera ningún error real. El equipo había aprendido a pulsar «reintentar» hasta que salía verde, así que, cuando un error real rompió el pago con tarjetas de empresa, la prueba que lo detectó se ignoró como «otra vez la inestable».

Marcos revisó las veinte pruebas que más fallaban. Encontró los mismos patrones una y otra vez: esperas fijas de varios segundos, selectores que dependían de la posición en el DOM, todas las pruebas compartiendo un mismo usuario y llamadas reales a la pasarela de pago de pruebas, que a veces tardaba en responder. Ninguno era un problema de Playwright, sino de cómo estaban escritas las pruebas.

## El concepto

### Lo que solo una prueba e2e detecta

Una prueba **de extremo a extremo** (e2e) abre un navegador real y recorre la aplicación como una persona: entra, rellena un formulario y paga. Detecta lo que las unitarias no ven: rutas mal configuradas, una API que cambió de formato o un botón tapado por otro elemento. Son más lentas y caras, así que se reservan para los **flujos críticos** del negocio.

**Playwright** controla Chromium, Firefox y WebKit con una sola API y genera trazas (capturas, red y DOM paso a paso) cuando algo falla.

### Localizadores como los usaría una persona

```ts
await page.getByLabel('Correo electrónico').fill('ana@ejemplo.com');
await page.getByRole('button', { name: 'Crear cuenta' }).click();
await expect(page.getByRole('heading', { name: 'Te damos la bienvenida' })).toBeVisible();
```

`getByRole`, `getByLabel` y `getByText` buscan elementos por su **rol y nombre accesible**. La prueba no se rompe si cambia una clase CSS y, además, comprueba la accesibilidad: si no encuentras el botón por su rol, un lector de pantalla tampoco.

### Por qué las pruebas e2e se vuelven inestables

| Causa | Solución |
|---|---|
| `waitForTimeout(3000)` «por si acaso» | Aserciones con reintento: `await expect(locator).toBeVisible()` espera sola hasta que se cumple |
| Datos compartidos entre pruebas | Cada prueba crea sus propios datos (por API o *fixtures*) con identificadores únicos |
| Dependencia del orden | Cada prueba arranca con un contexto de navegador nuevo y limpio |
| Servicios externos reales (pagos, correo) | Entornos de prueba del proveedor, `page.route()` para simular respuestas o un servidor de correo local como Mailpit |
| Selectores frágiles (`div > span:nth-child(3)`) | Localizadores por rol, etiqueta o `data-testid` como último recurso |

### Inestable no es «falla a veces»: es un error

Una prueba que falla de forma intermitente esconde una carrera real o un problema de diseño de la prueba. Los **reintentos automáticos** evitan que la CI se bloquee, pero Playwright marca como *flaky* toda prueba que solo pasa al reintentar: esa marca es una tarea pendiente, no un aprobado.

Desde la versión 1.56 (octubre de 2025), Playwright incluye agentes de IA que planifican, generan y reparan pruebas. Aceleran el trabajo, pero sus pruebas se revisan como cualquier otro código: un agente que «repara» una prueba cambiando la aserción puede ocultar un error real.

## Ejemplo trabajado

Marcos empezó por la prueba más inestable, «añadir al carrito». Sustituyó `click('.btn-primary:nth-child(2)')` por `getByRole('button', { name: 'Añadir al carrito' })` y la espera de dos segundos por `await expect(contador).toHaveText('1')`. La prueba pasó de fallar un 18 % de las veces a no fallar en 500 ejecuciones seguidas.

Después creó una *fixture* que da de alta un usuario por la API con un correo único y lo borra al terminar. Las pruebas pudieron ejecutarse en paralelo en cuatro *workers*. Simuló la pasarela de pago con `page.route()` en todas las pruebas salvo una, que se ejecuta cada noche contra el entorno de pruebas del proveedor.

Por último, revisó qué debía ser e2e. Las 60 combinaciones de descuentos pasaron a pruebas unitarias de la función de cálculo; en e2e quedaron dos compras con descuento. La suite bajó a 90 pruebas y 12 minutos, y en un mes no hubo ningún fallo sin un error real detrás.

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Esperas fijas | Pruebas lentas que aun así fallan en una CI más lenta | Aserciones con reintento |
| Reintentar hasta que pase | El equipo deja de creer en la suite | Investigar cada prueba *flaky* con la traza |
| Un usuario compartido | Choques al ejecutar en paralelo | Datos propios por prueba con identificadores únicos |
| Probar cada regla en e2e | Suites de horas | Reglas en unitarias, flujos críticos en e2e |
| Aceptar sin revisar pruebas generadas por IA | Aserciones débiles que ocultan errores | Revisarlas como cualquier código |

## Criterio profesional

Una suite e2e vale lo que vale la confianza del equipo en ella. Si un fallo no significa «hay un error», nadie actuará cuando lo haya. Por eso la estabilidad tiene prioridad sobre la cantidad: es mejor tener 40 pruebas fiables que 400 que se ignoran.

Coloca cada comprobación en el nivel más barato que la detecte. Usa e2e para comprobar que las piezas encajan en los flujos que generan ingresos, no para probar cada combinación de reglas.

## Checklist

- [ ] Los localizadores usan rol, etiqueta o texto.
- [ ] No hay esperas fijas; uso aserciones con reintento.
- [ ] Cada prueba crea y limpia sus propios datos.
- [ ] Los servicios externos se simulan o usan entornos de prueba.
- [ ] Cada prueba marcada como *flaky* tiene responsable y fecha.
- [ ] Solo los flujos críticos tienen pruebas e2e.

:::callout[Idea clave]{type="key"}
Las pruebas e2e estables usan localizadores accesibles, aserciones con reintento y datos aislados. Una prueba inestable es un error que hay que investigar, y unas pocas pruebas fiables de los flujos críticos protegen más que cientos en las que nadie confía.
:::
