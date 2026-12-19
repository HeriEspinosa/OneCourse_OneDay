---
title: Cadena de suministro de software, SBOM y SLSA v1.2
slug: cadena-de-suministro-y-slsa
objective: Diseñar controles de cadena de suministro con SBOM, hashes SHA fijados, SLSA v1.2 y firma de artefactos frente a OWASP A03:2025.
minutes: 45
---

## OWASP A03:2025: el riesgo vive antes de producción

En el **OWASP Top 10:2025** (noviembre de 2025), **A03:2025 — Software Supply Chain Failures** consolidó los ataques sobre dependencias transitivas, acciones de CI comprometidas, imágenes base modificadas y pipelines manipulados. Un equipo puede escribir código impecable y desplegar malware si un tercero repunta una etiqueta o inyecta código en el paso de compilación.

## Fijación inmutable por hash SHA

Las etiquetas (`@v4`, `:24-alpine`, `@main`) son punteros mutables: cualquiera que comprometa el repositorio origen puede moverlas a un commit malicioso sin cambiar tu archivo de configuración. La defensa exige fijar digests criptográficos e instalar con lockfiles estrictos:

- **GitHub Actions:** referencia cada acción por su **SHA completo de 40 caracteres** y comenta la versión legible; automatiza las actualizaciones con Dependabot o Renovate.
- **Imágenes base:** fija el digest `@sha256:...` en el `Dockerfile` para garantizar los mismos bytes en cada build.
- **Dependencias:** versiona el lockfile y ejecuta `pnpm install --frozen-lockfile` en CI para fallar si el árbol de resolución cambia inesperadamente.

## SBOM: inventario verificable de componentes

Un **SBOM** (*Software Bill of Materials*) lista de forma legible por máquina todas las dependencias directas y transitivas, sus versiones, licencias y hashes. Sin él, responder a un cero-día exige rastrear decenas de repositorios a mano.

| Estándar | Mantenido por | Fortaleza principal |
|---|---|---|
| **CycloneDX** | OWASP | Enfoque de seguridad, integración nativa con VEX y formato compacto |
| **SPDX** | Linux Foundation (ISO/IEC 5962) | Cumplimiento legal, trazabilidad de licencias y gobernanza corporativa |

Genera el SBOM **durante el build** a partir del artefacto compilado y adjúntalo como atestación firmada; un archivo estático subido a Git caduca en la primera actualización.

## SLSA v1.2: Build Track y el nuevo Source Track normativo

**SLSA v1.2** (aprobado a finales de 2025) formaliza dos pistas complementarias para probar integridad desde el repositorio hasta el artefacto final:

| Pista y nivel | Qué garantiza en la práctica |
|---|---|
| **Build L1** | Proceso automatizado que genera proveniencia (*provenance*) del artefacto |
| **Build L2** | Servicio de build alojado que emite **proveniencia firmada** resistente a alteraciones |
| **Build L3** | Plataforma de build endurecida y efímera: aísla claves de firma de pasos controlados por el usuario |
| **Source L1–L2** | Historial bajo control de versiones (**L1**) e historial inmutable sin *force-push* e identidad verificable (**L2**) |
| **Source L3** | **Revisión obligatoria de dos personas** y controles técnicos que impiden saltársela, respaldados por atestaciones firmadas |

La promoción del **Source Track** en SLSA v1.2 cierra el hueco previo al build: una compilación perfecta no sirve de nada si alguien fusionó código malicioso sin revisión.

## Firma criptográfica y verificación al desplegar

Con **Sigstore (Cosign + Fulcio + Rekor)** el pipeline firma sin gestionar claves privadas de larga duración: intercambia su token OIDC por un certificado efímero vinculado al workflow exacto, firma el digest de la imagen y registra la prueba en el log de transparencia Rekor.

```yaml
permissions:
  contents: read
  id-token: write
  attestations: write
steps:
  - uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2
  - uses: actions/attest-build-provenance@1c608d11d69870c2092266b3f9a6f3abbf170022 # v2.2.0
    with:
      subject-name: ghcr.io/org/payments-api
      subject-digest: ${{ steps.build.outputs.digest }}
```

## Antipatrones frecuentes

- ✗ **Fijar acciones con `@v4` o contenedores con `:latest`** → ✓ Fijar por SHA completo y digest `@sha256:...`.
- ✗ **Firmar imágenes pero desplegar sin comprobar la firma** → ✓ Exigir verificación criptográfica y de emisor OIDC en el controlador de admisión del clúster.
- ✗ **Generar un SBOM anual manual** → ✓ Emitir SBOM CycloneDX o SPDX firmado en cada build de CI.

:::callout[Firmar sin verificar no bloquea ningún despliegue]{type="warning"}
La firma criptográfica y la proveniencia SLSA solo protegen producción cuando el clúster (por ejemplo mediante Kyverno o Policy Controller) rechaza cualquier imagen cuyo digest, firma o identidad de workflow no coincida con tu política.
:::
