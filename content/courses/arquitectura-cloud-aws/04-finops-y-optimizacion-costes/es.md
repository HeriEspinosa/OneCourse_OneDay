---
title: FinOps y optimización de costes en AWS
slug: finops-y-optimizacion-costes
objective: Diagnosticar desviaciones de factura en AWS y aplicar palancas FinOps de red, dimensionamiento, almacenamiento y gobierno con etiquetas.
minutes: 45
---

## Qué es FinOps y el ciclo Inform → Optimize → Operate

**FinOps** no consiste en recortar servidores a ciegas hasta romper la disponibilidad. Es una práctica operativa (FinOps Foundation) en la que ingeniería, finanzas y producto toman decisiones continuas basadas en **economía unitaria** (coste por pedido, coste por cliente activo o por millón de peticiones). Su ciclo repite tres fases: **Inform** (visibilidad y atribución por equipo), **Optimize** (eliminar desperdicio y ajustar tarifas) y **Operate** (automatizar políticas y presupuestos).

En AWS, la visibilidad empieza combinando cuatro herramientas: **AWS Cost Explorer** (análisis por servicio y *Usage Type*), **Data Exports / CUR 2.0** (detalle granular para analítica), **AWS Budgets** (alertas sobre gasto real y previsto) y **AWS Cost Anomaly Detection** (avisos automáticos en horas ante saltos anómalos).

## Las cuatro fugas clásicas en una factura de AWS

Casi toda factura disparada en producción concentra el sobrecoste en cuatro puntos recurrentes:

| Área | Síntoma típico | Causa raíz habitual | Corrección directa |
|---|---|---|---|
| **Red y NAT** | Pico en `NatGateway-Bytes` o `DataTransfer-Regional-Bytes` | Subredes privadas leyendo TB desde S3/DynamoDB vía NAT o tráfico cruzado entre AZ | **Gateway Endpoints** (gratuitos para S3/DynamoDB) y localidad de tráfico por AZ |
| **Cómputo** | Instancias al 8–15 % de CPU y entornos `dev`/`staging` 24/7 | Sobredimensionamiento, falta de apagado nocturno y uso 100 % On-Demand | **AWS Compute Optimizer**, apagado fuera de horario, **Graviton** y **Compute Savings Plans** |
| **Almacenamiento** | Factura de EBS y S3 creciendo sin nuevos clientes | Volúmenes EBS `available` huérfanos, discos `gp2`, snapshots sin retención, IPs IPv4 públicas sin uso (0,005 USD/h) y cargas multiparte incompletas | Borrar volúmenes huérfanos, migrar `gp2` → `gp3` (~20 % ahorro), reglas **S3 Lifecycle** y liberar EIPs |
| **Gobierno** | 40 % del gasto sin dueño identificable | Recursos creados sin etiquetas obligatorias ni control en CI/IaC | Activar **Cost Allocation Tags** (`env`, `service`, `owner`, `cost-center`) con **Tag Policies** y validación en IaC |

## El orden correcto de optimización

Optimizar en el orden equivocado te encierra en sobrecostes durante años:

- `✗` Comprar **Savings Plans** o **Reserved Instances** a 3 años sobre la factura hinchada de hoy antes de auditar el uso.
- `✗` Mover una base de datos stateful de producción a instancias **EC2 Spot** sin arquitectura tolerante a interrupciones.
- `✓` Seguir la secuencia disciplinada: **1)** atribuir con etiquetas y alertas tempranas → **2)** cortar desperdicio inmediato (NAT hacia S3, volúmenes huérfanos, apagar `dev` nocturno) → **3)** redimensionar (*rightsizing*, migrar a `gp3` y Graviton) → **4)** comprometer solo la línea base estable con **Compute Savings Plans** (flexibles entre EC2, Fargate y Lambda) o **Reserved Instances** para RDS.

:::callout[Primero optimiza el uso, luego compromete la tarifa]{type="key"}
Un descuento del 30 % sobre recursos que no necesitas sigue siendo un 70 % de dinero tirado. Elimina fugas de red y redimensiona tus cargas antes de firmar compromisos de 1 o 3 años.
:::
