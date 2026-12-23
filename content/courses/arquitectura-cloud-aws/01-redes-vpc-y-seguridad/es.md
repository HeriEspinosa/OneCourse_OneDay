---
title: Redes VPC, enrutamiento y seguridad perimetral
slug: redes-vpc-y-seguridad
objective: Diseñar la topología de una VPC con subredes, tablas de rutas, VPC Endpoints, Security Groups y balanceo ALB.
minutes: 50
---

## Situación real

Rocío se incorpora como arquitecta cloud a un marketplace de productos artesanales que creció deprisa sobre la VPC por defecto de AWS. Todo vive en subredes públicas: la API, los workers y la base de datos PostgreSQL, que tiene el puerto `5432` abierto a `0.0.0.0/0` «por si acaso». La VPC usa el rango `172.31.0.0/16`, el mismo que la red de la oficina, así que la VPN corporativa no puede conectarse sin conflictos.

Además, la factura muestra 270 USD al mes en procesamiento de NAT Gateway, casi todo por workers que leen imágenes de S3. La empresa va a abrir un segundo país y Rocío tiene que diseñar una red nueva que aísle los datos, no bloquee futuras conexiones con otras redes y no pague por tráfico que podría ir gratis.

## El concepto

Una **Amazon VPC** es tu red aislada dentro de una **Región**, y abarca todas sus **Zonas de Disponibilidad**. Su bloque CIDR IPv4 va de `/16` (65 536 direcciones) a `/28` (16). Hay que elegirlo sin solaparse con otras VPC ni con redes corporativas, o bloquearás futuros enlaces por **VPC Peering** o **Transit Gateway**. Cada **subred** vive en una sola AZ y AWS reserva en ella **5 direcciones**: las cuatro primeras y la última. Una `/24` entrega 251 IPs utilizables, no 254.

Que una subred sea pública o privada lo decide su **tabla de rutas**, no su nombre:

- **Pública:** tiene `0.0.0.0/0` hacia un **Internet Gateway**. Aloja balanceadores y NAT Gateways, casi nunca aplicaciones.
- **Privada:** sin ruta al Internet Gateway; su salida a Internet, si la necesita, va por un **NAT Gateway** situado en una subred pública.
- **Aislada:** sin ruta a Internet; aloja bases de datos y cachés.

La ruta local del CIDR de la VPC siempre gana por *longest prefix match* y no se puede eliminar.

```text
Internet ──▶ IGW ──▶ [Subred pública: ALB + NAT GW]
                          │                  ▲
                    (tráfico HTTPS)    (salida a APIs)
                          ▼                  │
                 [Subred privada: ECS/EC2] ──┘
                          │ (Gateway Endpoint → S3/DynamoDB sin NAT)
                          ▼
                 [Subred aislada: RDS / Aurora]
```

**Salida privada barata.** Mandar tráfico a S3 o DynamoDB por un NAT Gateway cuesta una tarifa horaria más unos 0,045 USD por GB procesado. Los **endpoints** de VPC evitan ese camino:

| Mecanismo | Servicios | Coste y ruta |
|---|---|---|
| **Gateway Endpoint** | S3 y DynamoDB | Gratuito; una entrada en la tabla de rutas |
| **Interface Endpoint** (PrivateLink) | ECR, Secrets Manager, CloudWatch Logs, SQS, STS y muchos más | Coste horario por AZ y por GB, inferior al NAT con mucho volumen |
| **NAT Gateway** | Cualquier destino público | Coste horario por AZ y cargo por GB |

**Perímetro en dos capas.** El **Application Load Balancer** trabaja en capa 7, termina TLS con certificados de ACM y reparte tráfico hacia destinos en subredes privadas de al menos dos AZ. Detrás, dos filtros:

| Característica | Security Group | Network ACL |
|---|---|---|
| Ámbito | Interfaz de red o recurso | Subred completa |
| Estado | Con estado: la respuesta vuelve sola | Sin estado: hay que permitir puertos efímeros `1024-65535` |
| Reglas | Solo `Allow`; se evalúan todas | `Allow` y `Deny` numeradas; gana la primera |
| Origen | CIDR u otro Security Group | Solo CIDR |

## Ejemplo trabajado

Rocío elige `10.40.0.0/16` para la nueva VPC, un rango que no usa ninguna otra red de la empresa, y reserva `10.41.0.0/16` para el segundo país. La reparte en tres AZ con tres tipos de subred: públicas `/24` para el ALB y los NAT Gateways, privadas `/20` para los contenedores de la aplicación (4091 IPs utilizables cada una, margen para crecer) y aisladas `/24` para la base de datos.

Despliega un NAT Gateway por AZ, cada uno con su propia tabla de rutas privada, para que la caída de una zona no deje sin salida a las demás y no haya cargos por tráfico entre zonas. Añade un Gateway Endpoint para S3 y Interface Endpoints para ECR y Secrets Manager. Los workers leían unos 6 TB al mes de S3 a través del NAT: 6000 GB × 0,045 USD ≈ 270 USD al mes que desaparecen con el endpoint gratuito.

Para el perímetro, encadena Security Groups por referencia: `alb-sg` acepta `443` desde Internet, `app-sg` solo acepta el puerto de la aplicación desde `alb-sg` y `db-sg` solo acepta `5432` desde `app-sg`. La base de datos pasa a una subred aislada sin IP pública. En la migración, un escaneo externo confirma que el único puerto visible desde Internet es el `443` del balanceador, y la VPN de la oficina ya puede conectarse sin conflictos de direcciones.

## Errores frecuentes y antipatrones

| Antipatrón | Riesgo | Alternativa profesional |
|---|---|---|
| Usar la VPC por defecto en producción | Subredes públicas por diseño y rangos que se solapan | VPC propia con CIDR planificado |
| CIDR que se solapa con otras redes | Imposible conectar con peering, Transit Gateway o VPN | Plan de direccionamiento de toda la organización |
| Base de datos en subred pública o abierta a `0.0.0.0/0` | Exposición directa a ataques desde Internet | Subred aislada y Security Group por referencia |
| Leer S3 desde subredes privadas a través del NAT | Cargos por GB innecesarios | Gateway Endpoint gratuito |
| Un único NAT Gateway para todas las AZ | Punto único de fallo y tráfico entre zonas | Un NAT por AZ con su propia tabla de rutas |
| Reglas por IP entre capas de la aplicación | Se rompen al escalar y son difíciles de auditar | Referencias entre Security Groups |

## Criterio profesional

Diseña la red pensando en dentro de tres años, no en hoy. El rango CIDR es casi imposible de cambiar sin migrar; planifica el direccionamiento de toda la organización y deja huecos para nuevas regiones, entornos y adquisiciones.

Coloca cada componente en la subred más restrictiva que le permita funcionar: solo lo que debe recibir tráfico de Internet va en subredes públicas, y lo que guarda datos no debería tener salida a Internet. Expresa las relaciones entre capas con Security Groups que se referencian, porque describen la intención («la app habla con la base de datos») y no direcciones que cambian.

Revisa la factura de red como una señal de diseño. Un coste alto de NAT o de transferencia entre zonas suele indicar tráfico que va por el camino equivocado.

## Checklist

- [ ] La VPC tiene un CIDR que no se solapa con ninguna otra red de la organización.
- [ ] Hay subredes públicas, privadas y aisladas en al menos dos AZ.
- [ ] Cada AZ tiene su NAT Gateway y su tabla de rutas privada.
- [ ] S3 y DynamoDB se alcanzan con Gateway Endpoints.
- [ ] Los Security Groups se encadenan por referencia y la base de datos no tiene IP pública.

:::callout[Idea clave]{type="key"}
La tabla de rutas decide si una subred es pública, privada o aislada. Planifica CIDR sin solapes, pon cada componente en la subred más restrictiva posible, usa endpoints para no pagar NAT hacia S3 y encadena Security Groups por referencia.
:::
