---
title: Stickiness (DAU/MAU), churn, GRR y NRR en SaaS
slug: stickiness-churn-y-nrr
objective: Calcular e interpretar stickiness (DAU/MAU), churn de logos frente a ingresos, GRR y NRR para evaluar la salud de un producto SaaS.
minutes: 45
---

## Stickiness: qué mide realmente la razón DAU/MAU

El **stickiness** mide con qué intensidad los usuarios mensuales regresan cada día: `DAU / MAU × 100 %`, donde **DAU** es el promedio de usuarios activos diarios del mes y **MAU** son los usuarios activos únicos del mismo mes. Un stickiness del 20 % significa que el usuario mensual promedio utiliza el producto unos 6 días al mes; un 50 % equivale a unos 15 días.

Para que el indicador sirva, debes definir **usuario activo** por una acción que entregue valor (enviar un mensaje, editar un documento, ejecutar una consulta), nunca por abrir una notificación o iniciar sesión automáticamente. Además, evalúa siempre la cifra frente a la **frecuencia natural** del problema: en mensajería diaria o redes sociales un 50 % es habitual; en software B2B de uso frecuente un 20–30 % es sólido; en una herramienta de impuestos anuales un DAU/MAU del 4 % es normal y conviene usar **WAU/MAU** o tasa de renovación anual.

- ✗ **Comparar DAU/MAU entre categorías distintas:** exigir el ratio de un chat corporativo a un software de nómina mensual conduce a decisiones erróneas.
- ✗ **Inflar el DAU con eventos pasivos:** contar aperturas de correo o refrescos automáticos en segundo plano destruye la señal de hábito real.
- ✓ **Ajustar la métrica a la cadencia natural y a la acción central:** combinar `DAU/MAU` (o `WAU/MAU`) con distribución de días activos (curva L7/L28).

## Churn de logos frente a churn de ingresos

El **churn de logos** (*customer churn*) mide el porcentaje de cuentas activas al inicio del periodo que cancelan: `clientes_cancelados / clientes_iniciales × 100 %` (los clientes nuevos adquiridos en el mes quedan fuera). El **churn bruto de ingresos** (*gross MRR churn*) mide los ingresos recurrentes perdidos por cancelaciones y contracciones (*downgrades*) sobre el MRR inicial.

Comparar ambos expone asimetrías críticas. Un churn de logos alto con churn de ingresos bajo indica fuga en cuentas pequeñas (fricción de onboarding en autoservicio). Al revés —pocos logos perdidos pero alto churn de ingresos— advierte que se marchan clientes grandes de alto valor y amenaza el núcleo del negocio. Recuerda también el efecto compuesto: un churn mensual del 5 % no equivale a perder el 60 % en un año, pero sí elimina casi el **46 %** de la base anual (`1 − (1 − 0,05)^12 = 45,96 %`).

## GRR y NRR: durabilidad frente a expansión de ingresos

Tanto **GRR** (*Gross Revenue Retention*) como **NRR** (*Net Revenue Retention*) siguen exclusivamente la **cohorte de clientes que ya pagaba al inicio del periodo**, excluyendo siempre el MRR de clientes nuevos.

| Métrica | Fórmula sobre la cohorte inicial | Techo | Qué diagnostica | Referencia SaaS B2B |
|---|---|---|---|---|
| **GRR** | `(MRR_ini − Contracción − Cancelación) / MRR_ini × 100` | 100 % | Durabilidad pura del ingreso base sin ayuda de ventas adicionales | 85–95 %+ |
| **NRR** | `(MRR_ini + Expansión − Contracción − Cancelación) / MRR_ini × 100` | Sin techo | Crecimiento neto de la base instalada (*net negative churn* si supera 100 %) | 100–120 %+ |

Superar el 100 % de NRR significa que la expansión (más licencias, uso adicional o *upsells*) compensa con creces bajas y contracciones: el negocio crece incluso con cero ventas nuevas. Sin embargo, un NRR alto nunca autoriza ignorar un GRR en caída: unas pocas cuentas grandes expandiéndose pueden maquillar una fuga severa del resto de la cartera hasta que la expansión se frena.

:::callout[Nunca mezcles clientes nuevos en GRR ni NRR]{type="warning"}
Incluir el MRR de clientes recién adquiridos dentro del numerador convierte una métrica de retención en una tasa de crecimiento global y oculta por completo si tu base actual se está vaciando.
:::
