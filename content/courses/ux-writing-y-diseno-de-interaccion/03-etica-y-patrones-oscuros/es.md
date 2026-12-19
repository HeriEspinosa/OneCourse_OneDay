---
title: Ética de interacción y rechazo de patrones oscuros
slug: etica-y-patrones-oscuros
objective: Detectar patrones oscuros y presentar al negocio alternativas transparentes que reduzcan riesgo legal y mejoren la retención.
minutes: 50
---

## Taxonomía operativa de patrones oscuros

Un **patrón oscuro** (*deceptive pattern*, taxonomía de Harry Brignull) es una decisión intencionada de interfaz que empuja a la persona a aceptar, comprar o permanecer contra su interés explícito mediante fricción asimétrica, culpa u ocultamiento. No se trata de persuasión legítima —como destacar beneficios reales o mostrar reseñas verificadas—, sino de ingeniería diseñada para nublar la elección libre.

| Patrón oscuro | Señal en la interfaz (✗) | Alternativa transparente (✓) |
|---|---|---|
| **Confirmshaming** | «No gracias, prefiero perder dinero y clientes» | «No, gracias» o «Continuar con el plan gratuito» |
| **Cancelación oculta (obstruction)** | Alta en 2 clics online; baja solo llamando en horario laboral | Cancelación online en pasos equivalentes + opción visible de pausar plan |
| **Preselección (preselection)** | Casilla premarcada para añadir un seguro de pago o boletines comerciales | Casilla desmarcada por defecto con precio y beneficio claros |
| **Interferencia visual** | Botón llamativo «Aceptar todo» frente a enlace gris de bajo contraste «Rechazar» | Jerarquía visual simétrica con contraste **WCAG 2.2 AA** (≥ `4,5:1`) |
| **Urgencia falsa** | Temporizador que se reinicia al recargar la página o escasez inventada | Fechas reales de promoción y disponibilidad verificable |

## Coste real para el negocio y marco regulatorio

Los patrones oscuros suelen inflar una métrica a corto plazo (como conversión diaria o cancelaciones retenidas el día 1) mientras destruyen resultados sostenibles en dos o tres trimestres: disparan **disputas bancarias (*chargebacks*)**, encarecen las comisiones de la pasarela de pago, saturan soporte con clientes enfadados y hunden la **retención neta (NRR)**, las recomendaciones y las reactivaciones futuras.

Además, hoy conllevan riesgo regulatorio directo:

- **Unión Europea — DSA (Art. 25) y RGPD:** la Ley de Servicios Digitales prohíbe interfaces que engañen o dificulten decisiones libres; bajo el RGPD y las directrices del CEPD, rechazar cookies no esenciales debe ser tan sencillo como aceptarlas.
- **Estados Unidos — FTC, ROSCA y legislación estatal:** la FTC sanciona flujos de suscripción engañosos y cargos ocultos bajo la Sección 5 y **ROSCA**; en paralelo, la **CPRA** de California invalida el consentimiento obtenido mediante patrones oscuros y las leyes estatales de renovación automática exigen cancelaciones sencillas.

## Cómo rechazar un patrón oscuro ante negocio

Decir únicamente «esto no es ético» suele bloquear la conversación con dirección o crecimiento. Un diseñador senior argumenta en cuatro pasos concretos:

1. **Validar el objetivo legítimo de negocio** (reducir abandono, elevar adopción de complementos o mejorar retención) separándolo de la táctica manipuladora.
2. **Nombrar el patrón y cuantificar su riesgo** en disputas, carga de soporte, cumplimiento legal (DSA/RGPD/CPRA/ROSCA) y deterioro de confianza.
3. **Proponer una alternativa transparente respaldada por datos** —por ejemplo, sustituir una cancelación laberíntica por una pantalla opcional de **pausa temporal (1–3 meses)** o cambio a un plan menor, con microcopy neutral en todos los idiomas del producto.
4. **Acordar un cuadro de métricas equilibrado** a 60–90 días: ingresos retenidos netos, reactivaciones, *chargebacks* y tickets de facturación, nunca solo clics retenidos el primer día.

:::callout[La prueba rápida de simetría]{type="key"}
Compara los clics, el contraste visual y la claridad del texto necesarios para suscribirse o aceptar frente a cancelar o rechazar. Si salir cuesta sensiblemente más esfuerzo o legibilidad que entrar, estás ante un patrón oscuro y no ante una decisión válida de UX.
:::
