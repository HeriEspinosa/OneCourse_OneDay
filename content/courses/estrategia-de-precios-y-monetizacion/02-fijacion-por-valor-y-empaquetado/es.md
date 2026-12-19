---
title: Fijación por valor, empaquetado Good-Better-Best y disposición a pagar
slug: fijacion-por-valor-y-empaquetado
objective: Diseñar planes Good-Better-Best basados en valor, interpretar rangos Van Westendorp y calcular el impacto del precio en margen operativo.
minutes: 50
---

## Fijación basada en valor frente a coste más margen

Existen tres referencias para fijar precios: **coste más margen** (*cost-plus*), **paridad competitiva** y **fijación basada en valor**. El coste marca únicamente tu **piso** (por debajo destruyes caja); la disposición a pagar (*willingness to pay*, WTP) derivada del beneficio económico diferencial frente a la alternativa actual del cliente fija el **techo**.

Para cuantificar ese techo, usa la **Estimación de Valor Económico (EVE)**:

> EVE = precio de referencia + valor diferencial positivo − costes de cambio

Un precio competitivo suele capturar entre un **15 % y un 35 %** del valor diferencial sobre la referencia, dejando un retorno evidente al comprador. Además, el precio ejerce el mayor apalancamiento operativo del estado de resultados: en una empresa con 20 % de margen operativo, subir precios un 5 % sin perder volumen eleva la utilidad operativa un **25 %** (`5 % ÷ 20 %`). Y cuando evalúas una subida, el descenso máximo de volumen tolerable para empatar margen de contribución sigue la relación `ΔP ÷ (MC % + ΔP)`.

## Arquitectura Good-Better-Best sin canibalización

Empaquetar en tres niveles (*Good*, *Better*, *Best*) captura distinta disposición a pagar mediante **vallas de versión** (*fences*): umbrales de tu métrica de valor, flujos colaborativos, integraciones clave, gobernanza y acuerdos de nivel de servicio (SLA).

| Nivel | Rol comercial | Perfil objetivo | Valla recomendada |
|---|---|---|---|
| **Good** (*Starter*) | Puerta de entrada con mínima fricción | Equipos pequeños o tiendas únicas | Capacidad básica y límites claros de uso |
| **Better** (*Growth*) | Plan ancla donde converge la mayoría | Empresas medianas con operación repetible | Automatizaciones, integraciones y colaboración avanzada |
| **Best** (*Enterprise*) | Captura de valor en cuentas complejas | Corporativos con cumplimiento y escala | SSO/SAML, registros de auditoría, permisos granulares y SLA |

- ✗ **Sobrecargar el plan Good**: si el 80 % de los compradores medianos resuelve todo en el plan más barato, sufres canibalización hacia abajo y estancas el ingreso medio por cuenta (ARPA).
- ✗ **Esconder seguridad básica tras el plan Best**: bloquear la autenticación multifactor (MFA) o el cifrado elemental como lujo corporativo daña la confianza y contradice estándares modernos de seguridad.
- ✓ **Alinear cada nivel a un perfil con necesidades distintas**: el salto de *Good* a *Better* responde a productividad de equipo, y el salto a *Best* responde a control, cumplimiento y escala.

## Medir disposición a pagar con Van Westendorp

El **Medidor de Sensibilidad de Precios de Van Westendorp (PSM)** pregunta a clientes del mismo segmento cuatro umbrales sobre una oferta bien definida: **demasiado barato** (dudas de la calidad), **barato** (buena ganga), **caro** (exige pensarlo, pero aún aceptable) y **demasiado caro** (descartado).

Al graficar las frecuencias acumuladas, dos cruces delimitan el **Rango de Precios Aceptables**: el **Punto de Baratura Marginal (PMC)** (cruce de *demasiado barato* con *caro*) marca el límite inferior, y el **Punto de Carestía Marginal (PME)** (cruce de *demasiado caro* con *barato*) marca el límite superior. El cruce de *demasiado barato* con *demasiado caro* señala el **Punto de Precio Óptimo (OPP)** de mínima resistencia percibida.

:::callout[Segmenta antes de cruzar curvas Van Westendorp]{type="info"}
Van Westendorp mide percepción declarada, no compras reales. Si mezclas autónomos y empresas de 500 empleados en una sola muestra obtendrás un corredor inservible; segmenta siempre por perfil ideal, complementa con análisis *conjoint* cuando compares atributos entre planes y valida el precio final con ofertas reales.
:::
