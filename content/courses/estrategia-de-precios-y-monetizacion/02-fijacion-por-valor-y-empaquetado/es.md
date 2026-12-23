---
title: Fijación por valor, empaquetado Good-Better-Best y disposición a pagar
slug: fijacion-por-valor-y-empaquetado
objective: Diseñar planes Good-Better-Best basados en valor, interpretar rangos Van Westendorp y calcular el impacto del precio en margen operativo.
minutes: 50
---

## Situación real

Celia dirige *pricing* en Flotia, un software de gestión de flotas de reparto. El precio se fijó hace años con una regla sencilla: coste por vehículo más un 40 %. Hay tres planes, pero el más barato incluye casi todo, así que el 78 % de las empresas medianas lo elige y el ingreso medio por cuenta lleva dos años estancado. El plan superior esconde la autenticación multifactor, y dos clientes grandes se han quejado por escrito. Cuando el consejo pide subir precios, nadie sabe cuánto están dispuestos a pagar los clientes ni cuánto volumen se puede perder sin perder dinero.

## El concepto

**Tres referencias para fijar precios.** El **coste más margen** solo marca el **suelo**: por debajo se destruye caja. La **paridad competitiva** sitúa el precio en el mercado. La **fijación por valor** usa la disposición a pagar (*willingness to pay*, WTP), que nace del beneficio económico frente a la alternativa actual del cliente, y marca el **techo**. Para cuantificarlo se usa la **Estimación del Valor Económico** (EVE):

> EVE = precio de la alternativa de referencia + valor diferencial positivo − costes de cambio

Un precio competitivo suele capturar entre el 15 % y el 35 % del valor diferencial, dejando un retorno evidente al comprador.

**El apalancamiento del precio.** Con un margen operativo del 20 %, subir un 5 % el precio sin perder volumen eleva el beneficio operativo un 25 % (5 % ÷ 20 %). Y la caída de volumen que se puede tolerar antes de perder margen de contribución tras una subida es:

> caída máxima de volumen = ΔP ÷ (MC + ΔP)

donde ΔP es la subida de precio y MC el margen de contribución, ambos en porcentaje del precio actual.

**Arquitectura Good-Better-Best.** Tres niveles capturan disposiciones a pagar distintas mediante **vallas** (*fences*): límites de la métrica de valor, funciones de colaboración, integraciones, gobierno y niveles de servicio.

| Nivel | Rol | Perfil | Valla |
|---|---|---|---|
| Good | Entrada con poca fricción | Equipos pequeños | Capacidad básica y límites claros |
| Better | Plan ancla donde converge la mayoría | Empresas medianas | Automatizaciones, integraciones, colaboración avanzada |
| Best | Captura de valor en cuentas complejas | Corporativos | Inicio de sesión único, auditoría, permisos finos, niveles de servicio |

La seguridad básica, como la autenticación multifactor, no debe ser un lujo del plan superior.

**Van Westendorp.** El medidor de sensibilidad al precio pregunta a clientes de un mismo segmento por cuatro umbrales: demasiado barato (dudan de la calidad), barato (una ganga), caro (hay que pensarlo) y demasiado caro (descartado). Al cruzar las curvas acumuladas, el rango aceptable va del **punto de baratura marginal** (demasiado barato × caro) al **punto de carestía marginal** (demasiado caro × barato). Mide percepción declarada: se segmenta siempre y se valida con compras reales.

## Ejemplo trabajado

Celia rediseña la oferta para empresas medianas:

1. **Valor.** La alternativa habitual es una hoja de cálculo más un localizador básico de 8 € por vehículo al mes. Flotia ahorra unos 22 € por vehículo y mes en combustible y horas de planificación, con un coste de cambio estimado de 2 € mensuales en el primer año. EVE = 8 + 22 − 2 = **28 €**. El precio actual, 12 €, captura solo el 18 % del valor diferencial.
2. **Van Westendorp.** Con 140 respuestas de empresas medianas, el rango aceptable va de 13 a 19 € por vehículo.
3. **Planes.** Good a 11 € (seguimiento y rutas básicas, hasta 15 vehículos); Better a 16 € (optimización de rutas, integraciones con el ERP, alertas); Best a 21 € (inicio de sesión único, auditoría y niveles de servicio). La autenticación multifactor pasa a todos los planes.
4. **Riesgo de volumen.** Para las cuentas medianas que pasan de 12 a 16 € (ΔP del 33 %) con un margen de contribución del 75 %, la caída máxima tolerable es 33 ÷ (75 + 33) ≈ **31 %**. La previsión de cancelaciones es del 6 %.

Seis meses después, el 61 % de las empresas medianas elige Better y el ingreso medio por cuenta sube un 29 %.

## Errores frecuentes y antipatrones

| Error | Por qué falla | Qué hacer en su lugar |
|---|---|---|
| Fijar el precio con coste más margen | Ignora el valor y deja dinero sin capturar | Coste como suelo; valor como techo |
| Plan básico demasiado completo | La mayoría no sube de plan | Vallas alineadas con perfiles distintos |
| Seguridad básica solo en el plan superior | Daña la confianza | Seguridad básica en todos los planes |
| Mezclar segmentos en Van Westendorp | El rango resultante no sirve | Segmentar antes de preguntar |
| Tratar Van Westendorp como verdad | Mide percepción, no compra | Validar con ofertas reales |
| Subir precio sin calcular el volumen tolerable | Decisiones a ciegas | Usar ΔP ÷ (MC + ΔP) |

## Criterio profesional

Quien fija precios con criterio usa el coste como suelo y el valor como guía. Cuantifica el beneficio frente a la alternativa real del cliente y decide qué parte captura, dejando siempre un retorno visible. Diseña planes para perfiles distintos con vallas claras, y no convierte en lujo lo que es básico, como la seguridad. Mide la disposición a pagar por segmento y la contrasta con comportamiento real. Y antes de cambiar el precio, calcula cuánto volumen puede perder sin perder dinero, porque eso convierte una discusión de opiniones en una decisión.

## Checklist

- [ ] Conozco la alternativa de referencia del cliente y el valor diferencial.
- [ ] He calculado la EVE y la parte del valor que capturo.
- [ ] Cada plan responde a un perfil con necesidades distintas.
- [ ] Las vallas se basan en la métrica de valor, funciones avanzadas o gobierno.
- [ ] La seguridad básica está en todos los planes.
- [ ] He medido la disposición a pagar por segmento.
- [ ] He calculado la caída de volumen tolerable antes de subir el precio.

:::callout[Idea clave]{type="key"}
El coste fija el suelo y el valor fija el techo. Cuantifica el valor frente a la alternativa del cliente, diseña tres planes con vallas claras para perfiles distintos y calcula cuánto volumen puedes perder antes de decidir una subida.
:::
