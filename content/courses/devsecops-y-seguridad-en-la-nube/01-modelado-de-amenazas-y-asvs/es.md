---
title: Modelado de amenazas con STRIDE y OWASP ASVS 5.0
slug: modelado-de-amenazas-y-owasp-asvs
objective: Modelar amenazas con STRIDE sobre cambios de arquitectura y mapear controles verificables al nivel adecuado de OWASP ASVS 5.0.
minutes: 45
---

## Modelado incremental sobre fronteras de confianza

El modelado de amenazas fracasa cuando se reduce a un documento anual que nadie vuelve a abrir. En un equipo DevSecOps se ejecuta de forma **incremental** en cada RFC, ADR o Pull Request que altera una **frontera de confianza**: un nuevo endpoint público, un flujo de autenticación, una integración con terceros, un cambio de permisos IAM o un nuevo almacén de datos.

El marco de las **cuatro preguntas** estructura una sesión de 30 minutos:

1. **¿Qué estamos construyendo?** Dibuja un diagrama de flujo de datos (DFD) con procesos, almacenes, actores externos y las fronteras de confianza donde cambia el nivel de privilegio.
2. **¿Qué puede salir mal?** Recorre cada flujo que cruza una frontera aplicando **STRIDE**.
3. **¿Qué vamos a hacer al respecto?** Mitigar con un control concreto, evitar el diseño riesgoso, transferir o aceptar el riesgo con responsable y fecha de revisión.
4. **¿Lo hicimos suficientemente bien?** Comprueba que cada mitigación llegó a una prueba automatizada o a una regla de CI y revisa el modelo tras cada incidente.

## STRIDE aplicado a sistemas en la nube

| Letra | Amenaza | Propiedad rota | Ejemplo real en nube y CI/CD |
|---|---|---|---|
| **S** | Suplantación (*Spoofing*) | Autenticación | Webhook con firma no verificada o token OIDC sin validar emisor |
| **T** | Manipulación (*Tampering*) | Integridad | Imagen de contenedor alterada o payload de cola modificado en tránsito |
| **R** | Repudio (*Repudiation*) | No repudio | Escalado de permisos IAM sin registro inmutable en CloudTrail |
| **I** | Divulgación (*Information Disclosure*) | Confidencialidad | SSRF hacia metadatos cloud (`169.254.169.254`) o logs con tokens |
| **D** | Denegación de servicio (*DoS*) | Disponibilidad | Endpoint costoso sin límite de tasa ni cuota por inquilino |
| **E** | Elevación de privilegios (*EoP*) | Autorización | Acceso a recursos ajenos (IDOR) o rol IAM con `iam:PassRole` abierto |

## Traducir amenazas a requisitos con OWASP ASVS 5.0

Identificar amenazas sin criterios de verificación genera tickets ambiguos como «asegurar el API». **OWASP ASVS 5.0** (publicado el 30 de mayo de 2025) ofrece un catálogo verificable de controles de ingeniería. Esta versión reestructuró capítulos, eliminó requisitos obsoletos y añadió secciones dedicadas a **OAuth/OIDC** y **tokens autocontenidos (JWT)**, alineando la verificación con arquitecturas distribuidas.

| Nivel | Alcance y tipo de aplicación | Método de verificación |
|---|---|---|
| **L1** | Base mínima para cualquier aplicación web o API | Verificable por pruebas de caja negra sin revisar código fuente |
| **L2** | Estándar recomendado para aplicaciones en producción con datos sensibles o negocio crítico | Requiere revisar arquitectura, código, configuración y pruebas automatizadas |
| **L3** | Sistemas de alta criticidad (banca core, salud, infraestructura crítica) | Defensa en profundidad, aislamiento estricto y modelado formal continuo |

```yaml
# Ejemplo: traza en un RFC de webhook de pagos
threat: "S/T — Atacante envía webhook falsificado o reenvía un evento antiguo"
asvs_level: L2
controls:
  - "Validar firma HMAC-SHA256 con comparación en tiempo constante"
  - "Rechazar marcas de tiempo con desvío > 300 s y almacenar idempotency_key"
verification: "tests/webhook-signature.spec.ts (bloquea merge en CI)"
```

## Antipatrones frecuentes

- ✗ **Modelar una vez al año antes de la auditoría** → ✓ Revisar STRIDE en cada cambio que cree o modifique una frontera de confianza.
- ✗ **Exigir ASVS L3 a herramientas internas de bajo riesgo** → ✓ Asignar L1, L2 o L3 por componente según clasificación de datos y exposición.
- ✗ **Cerrar una amenaza con una nota en la wiki** → ✓ Enlazar cada control a un requisito ASVS 5.0 y a una prueba ejecutable en CI.

:::callout[Un control no verificado es solo una intención]{type="key"}
Una amenaza no queda mitigada cuando alguien escribe el requisito en un ticket, sino cuando existe una prueba automatizada o una política de CI que falla si el control desaparece en un commit futuro.
:::
