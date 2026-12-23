---
title: Comité de compra y multithreading en cuentas enterprise
slug: comite-de-compra-y-multihilo
objective: Mapear el comité de compra enterprise, validar un campeón real y ejecutar multithreading para eliminar el riesgo de contacto único.
minutes: 50
---

## Situación real

Andrés, ejecutivo de cuentas en AtlasGrid, lleva cuatro meses trabajando una oportunidad de 240.000 USD anuales con Grupo Meridian. Su único contacto es Javier, jefe de proyectos de operaciones: responde rápido, asiste a todas las demos y dice que «al director financiero le va a encantar». Andrés tiene la oportunidad en el forecast con un 80 % de probabilidad. Un lunes, Javier no contesta. Una semana después, Andrés se entera por LinkedIn de que Javier ha cambiado de empresa. Nadie más en Meridian conoce la propuesta, y el director financiero nunca la vio.

## El concepto

**Por qué falla el hilo único.** En una venta transaccional decide una persona. En una cuenta enterprise, con contratos anuales de decenas o cientos de miles de dólares, decide un **comité de compra**: según Gartner, en una compra B2B compleja suelen participar entre 6 y 10 personas de negocio, finanzas, tecnología, seguridad, compras y legal. Varias pueden vetar aunque no controlen el presupuesto.

Depender de un único contacto (*single-threading*) es una de las causas más frecuentes de oportunidades estancadas o perdidas: si esa persona cambia de puesto, pierde prioridad o no sabe defender el caso ante finanzas, la oportunidad se detiene en silencio.

**El mapa de poder.** Marcos de calificación como **MEDDPICC** obligan a identificar a cada rol y lo que le importa:

| Rol | Poder real | Qué le importa | Riesgo si se ignora |
|---|---|---|---|
| Comprador económico | Aprueba o reasigna el presupuesto; da el sí final | Retorno, plazo de recuperación, riesgo | El proyecto muere en el comité de inversión |
| Campeón | Influencia interna y vende cuando no estás | Resolver un problema ligado a sus objetivos | Crees tener apoyo y nadie defiende la propuesta |
| Simpatizante (*coach*) | Aporta contexto, no gasta capital político | Evitar conflictos | Optimismo falso y aislamiento |
| Evaluadores técnicos y usuarios | Validan el encaje operativo | Adopción, integraciones, menos trabajo manual | Veto técnico o resistencia al cambio |
| Seguridad y TI | Veto técnico y regulatorio | SOC 2, ISO 27001, SSO, DPA | Bloqueo tardío de 4 a 8 semanas |
| Compras y legal | Condiciones, riesgo contractual y orden de compra | Precio, responsabilidad, SLA, pagos | Negociaciones eternas y presión de descuento |

**Campeón real frente a simpatizante.** Un contacto amable que responde rápido no es necesariamente un campeón. Un campeón real supera tres pruebas: tiene **interés personal y profesional** en el resultado, **credibilidad interna** y **vende activamente** en reuniones donde no estás. La forma de comprobarlo es pedir compromisos:

- Coescribir el caso de negocio con métricas internas.
- Explicar el circuito de aprobación y quién firma.
- Facilitar una reunión con el comprador económico.

Si la persona evita estos compromisos, probablemente es un simpatizante.

**Multihilo con propósito.** Se construyen 3 o 4 relaciones activas en paralelo (negocio, finanzas, tecnología y seguridad, compras), con un mensaje adaptado a cada rol, y se conectan pares: el ingeniero de soluciones con su arquitecto, la dirección de AtlasGrid con la de Meridian.

**Sin saltarse al campeón.** Multihilo no es escribir a escondidas al director financiero. Se pide acceso conjunto, presentando la reunión como una forma de proteger el proyecto del campeón: «Preparemos un resumen financiero de una página y validemos en 15 minutos con tu director financiero las métricas que espera el comité».

## Ejemplo trabajado

Andrés recupera la oportunidad y cambia su forma de trabajar.

1. **Mapa.** Con la ayuda de un antiguo compañero de Javier, identifica a Lucía (vicepresidenta de operaciones y dueña del problema), a Carlos (director financiero y comprador económico), a la responsable de seguridad y al equipo de compras.
2. **Prueba de campeón.** Pide a Lucía que coescriba el caso de negocio. Lucía aporta un dato interno: la auditoría regulatoria del año pasado costó 380.000 USD en horas extra y multas. Acepta presentar el caso a Carlos.
3. **Acceso al comprador económico.** Lucía y Andrés presentan a Carlos un resumen de una página: retorno en 9 meses y reducción del riesgo de la próxima auditoría.
4. **Hilos paralelos.** El ingeniero de soluciones se reúne con seguridad; la responsable de éxito de clientes con los usuarios clave; Andrés, con compras, para conocer el proceso de alta de proveedores.
5. **Forecast honesto.** Mientras no se valida el acceso a Carlos, la oportunidad baja de *Commit* a *Pipeline*.

La oportunidad se firma tres semanas más tarde de lo previsto inicialmente, pero con cuatro hilos activos y sin sorpresas.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Un solo contacto | Si se va, la oportunidad muere | 3–4 hilos activos |
| Confundir simpatía con apoyo | Optimismo falso | Probar al campeón con compromisos |
| «Envíame la propuesta y la paso al director financiero» | El PDF llega sin contexto | Presentar juntos al comprador económico |
| Seguridad, legal y compras al final | Retrasos de semanas | Involucrarlos desde la evaluación |
| Saltarse al campeón | Rompe la confianza | Pedir acceso conjunto |
| Mismo mensaje para todos | No conecta con cada rol | Adaptar al indicador de cada rol |

## Criterio profesional

Quien vende a cuentas enterprise con criterio mapea el comité de compra desde el principio, distingue al campeón real del simpatizante mediante compromisos concretos y construye varios hilos con mensajes adaptados a cada rol. Consigue el acceso al comprador económico a través del campeón, no a sus espaldas, y refleja en el forecast el riesgo real de cada oportunidad.

## Checklist

- [ ] El comité de compra está mapeado con nombres y roles.
- [ ] Se conoce al comprador económico y el circuito de aprobación.
- [ ] El campeón ha superado pruebas de compromiso.
- [ ] Hay al menos 3 hilos activos.
- [ ] Seguridad, legal y compras participan desde la evaluación.
- [ ] Cada rol recibe un mensaje adaptado.
- [ ] El acceso al comprador económico es conjunto con el campeón.
- [ ] El forecast refleja el riesgo de un solo hilo.

:::callout[Idea clave]{type="key"}
Una oportunidad enterprise con un solo contacto es una oportunidad en riesgo. Mapea el comité, prueba al campeón con compromisos reales y construye varios hilos, sin saltarte nunca a quien te abrió la puerta.
:::
