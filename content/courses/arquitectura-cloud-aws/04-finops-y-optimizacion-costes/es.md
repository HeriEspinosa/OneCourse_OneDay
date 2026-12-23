---
title: FinOps y optimización de costes en AWS
slug: finops-y-optimizacion-costes
objective: Diagnosticar desviaciones de factura en AWS y aplicar palancas FinOps de red, dimensionamiento, almacenamiento y gobierno con etiquetas.
minutes: 50
---

## Situación real

Óscar recibe una llamada de la directora financiera: la factura de AWS de la empresa de logística ha pasado de 38 000 a 61 000 USD en dos meses, sin que haya crecido el número de clientes. Nadie sabe explicar el salto. El equipo de ingeniería sospecha del nuevo servicio de rutas; el de producto, de los entornos de pruebas. Un proveedor ya ha llamado para ofrecer un plan de ahorro a tres años «con un 40 % de descuento inmediato».

Óscar sabe que firmar un compromiso sobre una factura que nadie entiende sería congelar el problema. Antes necesita responder tres preguntas: en qué se gasta, quién lo gasta y qué parte del gasto no aporta valor. Esta lección recorre el método que aplica, del diagnóstico al compromiso de tarifas.

## El concepto

**FinOps** no consiste en recortar servidores hasta romper la disponibilidad. Es una práctica en la que ingeniería, finanzas y producto toman decisiones continuas basadas en **economía unitaria**: coste por pedido, por cliente activo o por millón de peticiones. Su ciclo tiene tres fases: **Inform** (visibilidad y atribución por equipo), **Optimize** (eliminar desperdicio y ajustar tarifas) y **Operate** (automatizar políticas y presupuestos).

En AWS, la visibilidad se apoya en **Cost Explorer** (análisis por servicio y tipo de uso), **Data Exports / CUR 2.0** (detalle granular para analítica), **Budgets** (alertas sobre gasto real y previsto) y **Cost Anomaly Detection** (avisos en horas ante saltos anómalos).

Casi toda factura disparada concentra el sobrecoste en cuatro áreas:

| Área | Síntoma | Causa habitual | Corrección |
|---|---|---|---|
| **Red y NAT** | Pico en `NatGateway-Bytes` o `DataTransfer-Regional-Bytes` | Subredes privadas leyendo de S3 o DynamoDB por el NAT; tráfico entre AZ | Gateway Endpoints y localidad del tráfico por zona |
| **Cómputo** | Instancias al 8–15 % de CPU; `dev` y `staging` encendidos 24/7 | Sobredimensionamiento, sin apagado y todo On-Demand | Compute Optimizer, apagado fuera de horario, Graviton y Savings Plans |
| **Almacenamiento** | EBS y S3 crecen sin nuevos clientes | Volúmenes huérfanos, discos `gp2`, snapshots sin retención, IPv4 públicas sin uso (0,005 USD/h), cargas multiparte incompletas | Limpieza, `gp2` → `gp3` (~20 % de ahorro), reglas de ciclo de vida |
| **Gobierno** | Gran parte del gasto sin dueño | Recursos sin etiquetas ni control en la IaC | Etiquetas de asignación de costes, *tag policies* y validación en el pipeline |

El orden de las palancas importa: **1)** atribuir con etiquetas y alertas, **2)** cortar el desperdicio evidente, **3)** redimensionar y **4)** solo entonces comprometer tarifa con **Compute Savings Plans** (flexibles entre EC2, Fargate y Lambda) o **Reserved Instances** para RDS, cubriendo la línea base estable.

## Ejemplo trabajado

Óscar empieza por Cost Explorer agrupado por tipo de uso. Tres partidas explican casi todo el salto: 9 200 USD al mes en procesamiento de NAT Gateway, 6 800 USD en instancias de los entornos `dev` y `staging` y 3 100 USD en EBS. Además, el 40 % del gasto no tiene etiqueta `owner`, así que nadie puede confirmar a quién pertenece.

El NAT tiene una causa clara: el nuevo servicio de rutas descarga mapas de S3 desde subredes privadas, unos 200 TB al mes. Un Gateway Endpoint para S3 elimina esa partida casi por completo. Los entornos de pruebas estaban encendidos 168 horas a la semana; programarlos para funcionar de 8:00 a 20:00 en días laborables los deja en 60 horas, un 64 % menos. En EBS aparecen 140 volúmenes `available` sin instancia asociada y discos `gp2` que se migran a `gp3`.

Con esos cambios y el redimensionamiento que propone Compute Optimizer, la factura baja a unos 41 000 USD en seis semanas. Solo entonces Óscar analiza la línea base de cómputo que nunca baja de 18 000 USD al mes y compra un Compute Savings Plan a un año que cubre el 80 % de esa base, dejando el resto en On-Demand para absorber cambios. Activa también Cost Anomaly Detection por servicio y un presupuesto por equipo, para que el próximo salto se detecte en horas y no en la factura.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Comprar Savings Plans a tres años sobre la factura actual | Se congela el desperdicio durante años | Optimizar el uso primero y comprometer solo la base estable |
| Mover bases de datos con estado a Spot | Interrupciones y posible pérdida de datos | Spot solo para cargas tolerantes a interrupciones |
| Recortar sin medir el impacto | Caídas de rendimiento o disponibilidad | Redimensionar con métricas y verificar después |
| Entornos de pruebas encendidos 24/7 | Pagar horas que nadie usa | Apagado programado fuera de horario |
| Gasto sin etiquetas | Imposible atribuir costes y responsables | Etiquetas obligatorias validadas en la IaC |
| Revisar la factura una vez al mes | Los saltos se descubren semanas tarde | Detección de anomalías y presupuestos con alertas |

## Criterio profesional

Empieza siempre por la visibilidad. Sin atribución, cualquier optimización es una apuesta y cualquier conversación sobre costes acaba en suposiciones. Cuando cada partida tiene dueño, los equipos pueden decidir con datos.

Después, optimiza el uso antes que la tarifa. Un descuento del 30 % sobre recursos que no necesitas sigue siendo dinero tirado. Las palancas de uso (endpoints, apagados, limpieza, redimensionamiento) son reversibles y rápidas; los compromisos de tarifa duran uno o tres años, así que se aplican al final y solo sobre lo que sabes que seguirá existiendo.

Por último, mide en términos de negocio. Un coste por pedido que baja mientras el volumen crece es una buena noticia aunque la factura total suba; un coste por pedido que sube es una señal de diseño que merece investigación.

## Checklist

- [ ] Todo el gasto relevante tiene etiquetas de responsable y centro de coste.
- [ ] Tengo alertas de anomalías y presupuestos por equipo o servicio.
- [ ] S3 y DynamoDB se alcanzan sin pasar por NAT Gateway.
- [ ] Los entornos de pruebas se apagan fuera de horario.
- [ ] Solo comprometo tarifa sobre la línea base estable, después de optimizar el uso.

:::callout[Idea clave]{type="key"}
Primero atribuye, después elimina desperdicio y redimensiona, y solo al final compromete tarifa sobre la base estable. Un descuento sobre recursos que no necesitas sigue siendo dinero tirado.
:::
