---
title: Cómputo, almacenamiento en S3 y bases de datos gestionadas
slug: computo-almacenamiento-y-datos
objective: Seleccionar servicios de cómputo (EC2, ECS/Fargate, Lambda), clases de S3 y motores RDS o Aurora según carga y SLA.
minutes: 45
---

## Elegir cómputo: EC2, ECS/Fargate o Lambda

Escoger la capa de cómputo equivocada dispara la factura operativa o te encierra en límites duros. La regla práctica es subir de abstracción mientras la carga no exija control de máquina:

| Servicio | Unidad | Gestión de SO | Límite / Cobro | Caso ideal |
|---|---|---|---|---|
| **Amazon EC2** | Máquina virtual | Tú gestionas SO y parches | Sin límite; por segundo (On-Demand, Savings Plans, Spot) | GPUs, discos NVMe locales, software legacy o licencias por núcleo |
| **ECS con Fargate** | Contenedor (Task) | AWS gestiona nodos y kernel | Sin límite; por vCPU y RAM por segundo | APIs HTTP, microservicios y tareas batch mayores a 15 min |
| **AWS Lambda** | Función | Totalmente gestionado | **Máx. 15 min**, hasta 10 GB RAM; por invocación y ms·GB | Eventos (S3, SQS, EventBridge), webhooks y tráfico muy intermitente |

En EC2 y Fargate, los procesadores **AWS Graviton (ARM64)** mejoran la relación precio-rendimiento frente a x86 en cargas Linux modernas. En **Lambda**, vigila dos cuellos de botella clásicos: los arranques en frío (*cold starts*, mitigables con *Provisioned Concurrency* o *SnapStart* en Java, .NET y Python) y el agotamiento de conexiones en bases relacionales, que se resuelve interponiendo **Amazon RDS Proxy**.

## Amazon S3: clases de almacenamiento y seguridad

**Amazon S3** ofrece una durabilidad diseñada de **11 nueves (99,999999999 %)** al replicar objetos en al menos tres Zonas de Disponibilidad (excepto *One Zone-IA* y *Express One Zone*, que viven en una sola AZ). Elegir la clase correcta recorta hasta un 80 % del gasto:

- **S3 Standard:** acceso frecuente con milisegundos de latencia.
- **S3 Intelligent-Tiering:** mueve objetos automáticamente entre niveles según patrón real sin coste de recuperación; excelente cuando desconoces la frecuencia de acceso.
- **S3 Standard-IA / One Zone-IA:** acceso infrecuente; cobra por GB recuperado y aplica mínimo de **128 KB** y **30 días**.
- **S3 Glacier (Instant, Flexible y Deep Archive):** archivo de largo plazo con duraciones mínimas de **90 a 180 días**; *Deep Archive* es la opción más económica para retención regulatoria con horas de restauración.
- **S3 Express One Zone:** latencia de un dígito de milisegundo en una sola AZ para analítica o entrenamiento ML.

Por defecto, todo bucket nuevo activa **Block Public Access**, cifrado **SSE-S3 (AES-256)** y desactiva ACLs (*Bucket Owner Enforced*). Cuando necesites auditoría de acceso por clave en CloudTrail y rotación controlada, usa **SSE-KMS** junto con **S3 Bucket Keys** para reducir las llamadas a KMS.

:::callout[Nunca hagas público un bucket S3 para servir assets]{type="tip"}
Mantén Block Public Access siempre activo y sirve contenido estático o descargas a través de **Amazon CloudFront** con **Origin Access Control (OAC)**, o mediante URLs prefirmadas de corta duración.
:::

## Bases de datos gestionadas: RDS frente a Aurora

**Amazon RDS** automatiza copias de seguridad, parches y conmutación **Multi-AZ** para PostgreSQL, MySQL, MariaDB, SQL Server, Oracle y Db2. En *Multi-AZ DB Instance* mantiene una réplica síncrona en otra AZ solo para failover; en *Multi-AZ DB Cluster* ofrece un escritor y dos lectores con menor latencia.

**Amazon Aurora** (compatible con PostgreSQL y MySQL) desacopla el cómputo de un almacenamiento distribuido que escribe **6 copias en 3 AZ** de forma automática y auto-reparable hasta 128 TiB, soporta hasta 15 réplicas de lectura de baja latencia sobre el mismo volumen y ofrece **Aurora Serverless v2**, capaz de escalar elásticamente en segundos e incluso pausar a 0 ACUs tras inactividad.

- `✗` Ejecutar un ETL de 45 minutos en Lambda o conectar 500 Lambdas concurrentes directo a RDS PostgreSQL.
- `✓` Ejecutar el ETL en ECS Fargate bajo demanda y colocar RDS Proxy frente a RDS o Aurora para multiplexar conexiones.
