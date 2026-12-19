---
title: Comité de compra y multithreading en cuentas enterprise
slug: comite-de-compra-y-multihilo
objective: Mapear el comité de compra enterprise, validar un campeón real y ejecutar multithreading para eliminar el riesgo de contacto único.
minutes: 45
---

## Por qué fracasan las ventas enterprise de un solo hilo

En ventas transaccionales decide una persona con tarjeta corporativa. En una cuenta enterprise —contratos anuales de decenas o cientos de miles de dólares—, la decisión recae en un **comité de compra** de entre 6 y 10 perfiles de negocio, finanzas, tecnología, seguridad, compras y legal. Cada área evalúa un riesgo distinto y varias poseen poder de veto aunque no controlen el presupuesto.

Depender de un único contacto (*single-threading*) es la causa más frecuente de tratos estancados o perdidos sin explicación: si esa persona cambia de puesto, pierde prioridad interna o no sabe defender el caso frente al director financiero, toda la oportunidad se detiene en silencio.

## Mapa de poder: roles clave del comité

En marcos enterprise como **MEDDPICC**, cada rol del comité cumple una función específica y exige evidencia adaptada a sus incentivos:

| Rol en el comité | Poder real | Qué le importa | Riesgo si lo ignoras |
|---|---|---|---|
| **Comprador económico (EB)** | Aprueba, crea o reasigna presupuesto; da el sí definitivo | Retorno financiero, plazo de recuperación y riesgo sobre prioridades ejecutivas | El proyecto muere en comité de inversión por falta de patrocinio |
| **Campeón real** | Influencia interna, acceso a dirección y venta activa cuando tú no estás | Resolver un problema ligado a sus objetivos y ganar visibilidad positiva | Crees tener tracción cuando nadie defiende tu propuesta por dentro |
| **Simpatizante (Coach)** | Ninguno o muy limitado; aporta contexto pero no gasta capital político | Evitar conflictos y explorar soluciones interesantes | Te da optimismo falso y te aísla de quienes realmente deciden |
| **Evaluadores técnicos y usuarios** | Validan encaje operativo, integraciones y carga de migración | Flujos sin fricción, adopción real y menor trabajo manual | Veto técnico por deuda operativa o resistencia al cambio |
| **Seguridad (InfoSec) y TI** | Poder de veto técnico y regulatorio | Protección de datos, SOC 2/ISO 27001, SSO/SAML, DPA y subprocesadores | Bloqueo tardío de 4 a 8 semanas por hallazgos de cumplimiento |
| **Compras y Legal** | Controlan condiciones comerciales, riesgo contractual y emisión de PO | Precio, tope de responsabilidad, SLA, plazos de pago y cláusulas de salida | Redlines eternos y presión de descuento unilateral al cierre |

## Campeón real frente a simpatizante y ejecución multihilo

Un error habitual consiste en llamar «campeón» a cualquier contacto amable que responde rápido tus correos. Un campeón real supera tres pruebas verificables: tiene **interés personal y profesional** en el resultado, posee **credibilidad interna** y **vende activamente por ti** en reuniones cerradas.

- ✗ **Confiar en «envíame la propuesta y yo la paso al CFO»**: un simpatizante reenvía un PDF sin contexto financiero; la dirección ve solo un coste y descarta el proyecto.
- ✗ **Dejar Seguridad, Legal y Compras para el final**: tratar a estos equipos como trámite administrativo garantiza deslizamientos de trimestre.
- ✓ **Probar al campeón con compromisos reales**: pídele co-escribir el caso de negocio con métricas internas, explicar el circuito de aprobación y facilitar una llamada breve con el comprador económico.
- ✓ **Practicar multithreading con propósito**: construye 3 o 4 hilos activos en paralelo (negocio, dirección financiera, ingeniería/seguridad y compras), adaptando el mensaje al indicador de cada rol y conectando pares (tu ingeniero de soluciones con su arquitecto; tu directivo con su VP).

:::callout[Nunca saltes por encima de tu campeón]{type="warning"}
Hacer multithreading no significa escribir a escondidas al CFO para presionar a tu contacto principal. Pide siempre acceso conjunto presentando la sesión ejecutiva como una forma de proteger el proyecto del campeón: «Preparemos un resumen financiero de una página y validemos en 15 minutos con tu CFO las métricas que espera ver el comité».
:::
