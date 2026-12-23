---
title: Cómputo, almacenamiento en S3 y bases de datos gestionadas
slug: computo-almacenamiento-y-datos
objective: Seleccionar servicios de cómputo (EC2, ECS/Fargate, Lambda), clases de S3 y motores RDS o Aurora según carga y SLA.
minutes: 50
---

## Situación real

Julián es responsable técnico de una plataforma de cursos en vídeo. El proceso nocturno que transforma las estadísticas de visualización corre en Lambda y falla una de cada tres noches porque tarda unos 45 minutos y Lambda corta a los 15. Durante los lanzamientos de cursos, la API, también en Lambda, abre hasta 500 conexiones simultáneas contra PostgreSQL en RDS, que empieza a rechazar clientes con `too many connections`.

En el almacenamiento la situación no es mejor. Los 80 TB de vídeos están en S3 Standard aunque el 75 % no se ha reproducido en los últimos seis meses, y el bucket es público porque así «los vídeos cargan más rápido». Julián necesita elegir, para cada pieza, el servicio que encaja con su forma de trabajar, en lugar de usar el mismo para todo.

## El concepto

**Elegir cómputo.** La regla práctica es subir de abstracción mientras la carga no exija control de la máquina:

| Servicio | Unidad | Quién gestiona el SO | Límites y cobro | Caso ideal |
|---|---|---|---|---|
| **EC2** | Máquina virtual | Tú | Sin límite de duración; por segundo, con Savings Plans o Spot | GPU, discos NVMe locales, software heredado o licencias por núcleo |
| **ECS con Fargate** | Contenedor (tarea) | AWS | Sin límite de duración; por vCPU y memoria por segundo | APIs, microservicios y procesos por lotes de más de 15 minutos |
| **Lambda** | Función | AWS | Máximo 15 minutos y 10 GB de memoria; por invocación y GB·ms | Eventos de S3, SQS o EventBridge, webhooks y tráfico intermitente |

En EC2 y Fargate, los procesadores **Graviton** (ARM64) suelen ofrecer mejor relación precio-rendimiento que x86 en cargas Linux modernas. En Lambda hay dos cuellos de botella clásicos: los arranques en frío, que se mitigan con *Provisioned Concurrency* o *SnapStart* (Java, Python y .NET), y el agotamiento de conexiones a bases relacionales, que se resuelve con **RDS Proxy**.

**Clases de S3.** S3 ofrece una durabilidad diseñada de 11 nueves al replicar en al menos tres AZ (salvo *One Zone-IA* y *Express One Zone*). La clase adecuada puede recortar buena parte del gasto:

| Clase | Uso | Condiciones |
|---|---|---|
| Standard | Acceso frecuente | Sin mínimos de duración |
| Intelligent-Tiering | Patrón de acceso desconocido | Mueve objetos de nivel sin coste de recuperación |
| Standard-IA / One Zone-IA | Acceso infrecuente | Cobro por GB recuperado; mínimo 30 días y 128 KB |
| Glacier Instant, Flexible y Deep Archive | Archivo | Mínimos de 90 a 180 días; Deep Archive tarda horas en restaurar |
| Express One Zone | Latencia de un dígito de milisegundo | Una sola AZ; analítica y ML |

Los buckets nuevos llegan con **Block Public Access**, cifrado SSE-S3 y ACL desactivadas. El contenido se sirve con **CloudFront** y **Origin Access Control**, o con URLs prefirmadas, nunca haciendo público el bucket.

**Bases de datos gestionadas.** **RDS** automatiza copias, parches y conmutación **Multi-AZ** para PostgreSQL, MySQL, MariaDB, SQL Server, Oracle y Db2. **Aurora** (compatible con PostgreSQL y MySQL) separa el cómputo de un almacenamiento distribuido que escribe 6 copias en 3 AZ, admite hasta 15 réplicas de lectura sobre el mismo volumen y ofrece **Aurora Serverless v2**, que escala en segundos y puede pausar a 0 ACU sin actividad.

## Ejemplo trabajado

Julián empieza por el proceso nocturno. Lo empaqueta como contenedor y lo ejecuta como tarea programada de ECS con Fargate en Graviton, con 2 vCPU y 4 GB. Ya no tiene límite de duración, termina en unos 40 minutos y cuesta menos de un dólar por ejecución.

Para la API, coloca **RDS Proxy** entre Lambda y PostgreSQL. El proxy mantiene un pool de 60 conexiones reales que multiplexa entre las invocaciones; en el siguiente lanzamiento, con 500 ejecuciones concurrentes, la base de datos no supera las 60 conexiones y no rechaza ningún cliente. Activa además *Provisioned Concurrency* solo en las funciones de inicio de sesión, que son las que más sufrían los arranques en frío.

Después ordena el almacenamiento. Desactiva el acceso público del bucket y sirve los vídeos con CloudFront y OAC, lo que además los acerca a los alumnos de otros países. Añade una regla de ciclo de vida: los vídeos pasan a Intelligent-Tiering a los 30 días y a Glacier Instant Retrieval a los 180. Con unos 60 TB que pasan de Standard (aproximadamente 0,023 USD por GB al mes) a Glacier Instant Retrieval (aproximadamente 0,004 USD), el ahorro ronda los 60 000 GB × 0,019 USD ≈ 1140 USD al mes, sin que ningún alumno note la diferencia al reproducirlos.

## Errores frecuentes y antipatrones

| Antipatrón | Consecuencia | Alternativa profesional |
|---|---|---|
| Procesos de más de 15 minutos en Lambda | Cortes por timeout y reintentos costosos | ECS con Fargate o AWS Batch |
| Cientos de Lambdas conectando directamente a RDS | Agotamiento de conexiones | RDS Proxy |
| Bucket público para servir contenido | Exposición de datos y sin control de acceso | CloudFront con OAC o URLs prefirmadas |
| Todo en S3 Standard | Pagar precio de acceso frecuente por datos fríos | Reglas de ciclo de vida o Intelligent-Tiering |
| Pasar a IA o Glacier objetos pequeños o de vida corta | Los mínimos de tamaño y duración encarecen el cambio | Revisar tamaño y vida media antes de cambiar de clase |
| Aurora para cualquier base de datos pequeña | Coste mayor sin aprovechar sus ventajas | RDS o Aurora Serverless v2 según el patrón de uso |

## Criterio profesional

Elige el servicio por la forma de la carga, no por costumbre. Pregúntate cuánto dura cada ejecución, cuán predecible es el tráfico, cuánto control necesitas sobre la máquina y quién va a operar el sistema. Lambda brilla con eventos cortos e irregulares; Fargate, con servicios continuos y procesos largos; EC2, cuando necesitas hardware o control que los demás no ofrecen.

En almacenamiento, el patrón de acceso decide la clase. Mide antes de mover: S3 Storage Lens y los informes de acceso muestran qué datos están fríos de verdad. Ten presentes los mínimos de duración y tamaño, porque mover a una clase de archivo datos que vas a borrar en un mes sale más caro.

Para bases de datos, empieza por lo gestionado y elige el motor según el modelo de datos y la escala real. Las conexiones son un recurso limitado: cuando el cómputo escala de forma elástica, pon un proxy o un pool delante.

## Checklist

- [ ] Ningún proceso que pueda superar los 15 minutos corre en Lambda.
- [ ] Las funciones que acceden a bases relacionales pasan por RDS Proxy.
- [ ] Ningún bucket es público; el contenido se sirve con CloudFront y OAC.
- [ ] Los buckets grandes tienen reglas de ciclo de vida basadas en el acceso medido.
- [ ] Las bases de datos de producción son Multi-AZ y su motor está justificado.

:::callout[Idea clave]{type="key"}
Elige el cómputo por la duración y el patrón de la carga, la clase de S3 por la frecuencia de acceso medida y la base de datos por el modelo de datos y la escala. Delante de una base relacional con cómputo elástico, pon siempre un proxy de conexiones.
:::
