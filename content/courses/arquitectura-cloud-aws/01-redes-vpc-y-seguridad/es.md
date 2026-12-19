---
title: Redes VPC, enrutamiento y seguridad perimetral
slug: redes-vpc-y-seguridad
objective: Diseñar la topología de una VPC con subredes, tablas de rutas, VPC Endpoints, Security Groups y balanceo ALB.
minutes: 45
---

## Anatomía de una VPC y direccionamiento CIDR

Una **Amazon VPC** (Virtual Private Cloud) es tu red aislada dentro de una única **Región** de AWS y abarca todas sus **Zonas de Disponibilidad (AZ)**. Su bloque CIDR IPv4 admite desde `/16` (65 536 direcciones) hasta `/28` (16 direcciones). Antes de crearla, planifica bloques sin solapamiento con otras VPC ni con redes corporativas para no bloquear futuros enlaces por **VPC Peering** o **Transit Gateway**.

Cada **subred** vive en una sola AZ. AWS reserva **5 direcciones IP** en toda subred: las cuatro primeras (red, router de la VPC, DNS interno y una reservada) más la última (difusión). Por eso una subred `/24` (256 direcciones) entrega **251 IPs utilizables**, no 254.

## Subredes públicas, privadas y tablas de rutas

Que una subred sea pública o privada no depende de su nombre, sino de su **tabla de rutas**:

- **Subred pública:** contiene una ruta por defecto `0.0.0.0/0` hacia un **Internet Gateway (IGW)**. Aquí viven balanceadores de carga y NAT Gateways, casi nunca aplicaciones ni bases de datos.
- **Subred privada:** carece de ruta directa al IGW. Sus cargas no reciben IP pública ni tráfico entrante desde Internet. Cuando necesitan salida (descargar paquetes o llamar a APIs externas), la ruta `0.0.0.0/0` apunta a un **NAT Gateway** situado en una subred pública.
- **Subred privada aislada:** sin ruta a Internet ni al NAT; aloja bases de datos y caches internas.

El enrutamiento sigue *longest prefix match*: la ruta local del CIDR de la VPC siempre manda sobre cualquier ruta más amplia y nunca puede eliminarse.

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

## NAT Gateway frente a VPC Endpoints

Enviar tráfico a **Amazon S3** o **DynamoDB** a través de un NAT Gateway desperdicia dinero: pagas tarifa horaria por cada NAT y ~0,045 USD por cada GB procesado, además de enrutar tráfico fuera de la ruta privada directa.

| Mecanismo | Servicios soportados | Coste y ruta |
|---|---|---|
| **Gateway Endpoint** | Amazon S3 y DynamoDB | Gratuito (entrada en tabla de rutas); tráfico 100 % privado |
| **Interface Endpoint (PrivateLink)** | ECR, Secrets Manager, CloudWatch Logs, SQS, STS y decenas más | ENI privada con coste horario por AZ y por GB (muy inferior al NAT en alto volumen) |
| **NAT Gateway** | Cualquier destino público en Internet | Coste horario por AZ más cargo por GB procesado |

:::callout[Un NAT Gateway por AZ en producción]{type="warning"}
Compartir un único NAT Gateway entre dos AZ introduce un punto único de fallo y genera cargos por transferencia entre AZ. Despliega un NAT por cada AZ con tabla de rutas privada propia, y añade siempre Gateway Endpoints para S3 y DynamoDB.
:::

## Security Groups, Network ACLs y balanceo ALB

Un **Application Load Balancer (ALB)** opera en **Capa 7 (HTTP/HTTPS/gRPC)**, termina TLS con certificados gestionados en ACM y distribuye tráfico hacia *target groups* en subredes privadas de al menos dos AZ. El perímetro se refuerza en dos capas distintas:

| Característica | Security Group (SG) | Network ACL (NACL) |
|---|---|---|
| Ámbito | Interfaz de red (ENI) o recurso | Subred completa |
| Estado | **Con estado** (*stateful*): la respuesta pasa automáticamente | **Sin estado** (*stateless*): requiere permitir puertos efímeros `1024-65535` |
| Reglas | Solo `Allow` (denegación implícita); evalúa todas | `Allow` y `Deny` numeradas; gana la primera coincidencia |
| Origen | CIDR o referencia directa a otro Security Group | Solo rangos CIDR |

- `✗` Abrir el puerto `5432` a `0.0.0.0/0` o alojar la base de datos en una subred pública.
- `✓` Encadenar referencias de Security Groups: `ALB-SG` acepta `443` desde Internet, `App-SG` solo acepta tráfico desde `ALB-SG` y `DB-SG` solo acepta `5432` desde `App-SG`.
