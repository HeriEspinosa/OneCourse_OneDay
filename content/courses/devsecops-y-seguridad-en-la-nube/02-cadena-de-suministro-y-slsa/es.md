---
title: Cadena de suministro de software, SBOM y SLSA v1.2
slug: cadena-de-suministro-y-slsa
objective: Diseñar controles de cadena de suministro con SBOM, hashes SHA fijados, SLSA v1.2 y firma de artefactos frente a OWASP A03:2025.
minutes: 50
---

## Situación real

Un lunes por la mañana, Gonzalo, responsable de plataforma en una empresa con 40 microservicios, lee que una versión de una librería muy popular de npm se publicó comprometida durante el fin de semana: al instalarse, roba los tokens de los entornos de CI y se propaga a otros paquetes. La primera pregunta de la dirección es sencilla: «¿nos afecta?». Nadie sabe responder. Cada equipo revisa sus *lockfiles* a mano y, dos días después, todavía hay servicios sin revisar.

Al investigar, Gonzalo descubre otros problemas: los *workflows* usan acciones de terceros por etiqueta (`@v4`), las imágenes se construyen en máquinas de desarrolladores en algunos equipos y nada impide desplegar una imagen que no salió del *pipeline* oficial. La organización depende de miles de piezas de código ajeno y no puede demostrar de dónde viene ninguna.

## El concepto

**El riesgo.** El OWASP Top 10 de 2025 dedica una categoría propia, **A03:2025 Software Supply Chain Failures**, a dependencias comprometidas, *pipelines* secuestrados e imágenes alteradas. Un atacante no necesita romper tu aplicación si puede colarse en algo que tu aplicación instala o en la máquina que la construye.

**SBOM.** Un *Software Bill of Materials* es el inventario legible por máquina de todos los componentes de un artefacto, directos y transitivos, con versión y hash. Los formatos estándar son **CycloneDX** (OWASP) y **SPDX** (ISO/IEC 5962). Se genera automáticamente en cada *build* y se guarda junto al artefacto: así, «¿nos afecta?» se responde con una consulta.

**Fijar lo que ejecutas.** Una etiqueta como `@v4` o una imagen `:latest` es mutable: alguien puede repuntarla a código malicioso. Las acciones de CI se fijan por el **SHA completo del commit** y las imágenes por **digest**; las dependencias, con *lockfile* y una instalación que lo respete (`pnpm install --frozen-lockfile`, `npm ci`). Un periodo mínimo antes de adoptar versiones recién publicadas, como `minimumReleaseAge` en pnpm, reduce la exposición a paquetes comprometidos que se retiran en horas.

**SLSA v1.2.** *Supply-chain Levels for Software Artifacts* define niveles verificables. Publicada en noviembre de 2025, la versión 1.2 añade un **Source Track** a la pista de *build*:

| Pista | Nivel | Qué garantiza |
|---|---|---|
| Build | L1 | Existe proveniencia que describe cómo se construyó |
| Build | L2 | La proveniencia la genera y firma una plataforma de *build* alojada |
| Build | L3 | La plataforma aísla cada *build* y el código no puede falsificar la proveniencia |
| Source | L1–L4 | Código versionado, historial y proveniencia conservados, controles técnicos continuos y, en L4, revisión por dos personas |

**Firma y verificación.** Con **Sigstore**, el *pipeline* firma el artefacto sin claves estáticas: obtiene un certificado efímero ligado a su identidad OIDC, firma con `cosign` y registra la firma en el registro público de transparencia **Rekor**. La firma solo sirve si alguien la **verifica**: en el despliegue, una política de admisión rechaza imágenes sin firma válida o cuya proveniencia no venga del repositorio y la rama esperados.

**Contexto regulatorio.** En la Unión Europea, la Ley de Ciberresiliencia (CRA) obliga desde el 11 de septiembre de 2026 a los fabricantes de productos con elementos digitales a notificar las vulnerabilidades explotadas activamente a través de la plataforma única de ENISA, y sus requisitos principales se aplican desde el 11 de diciembre de 2027. Un inventario de componentes al día deja de ser opcional.

## Ejemplo trabajado

Gonzalo prioriza por impacto. Primero, el inventario: añade a cada *pipeline* un paso que genera un SBOM CycloneDX y lo publica junto a la imagen. En una semana, los 40 servicios tienen SBOM. Cuando aparece la siguiente alerta de un paquete comprometido, una consulta sobre los SBOM localiza la versión afectada en 7 servicios en quince minutos.

Después cierra lo mutable: un *bot* sustituye las referencias `@v4` por SHA completos y abre PR de actualización cuando hay versiones nuevas; las imágenes base se fijan por digest y la organización configura un periodo mínimo de un día antes de instalar versiones nuevas de dependencias.

Por último, la integridad del *build*. Todas las imágenes se construyen en *runners* efímeros del CI, que generan proveniencia SLSA Build L3 y firman con Sigstore usando la identidad OIDC del *workflow*. En el clúster, una política de admisión verifica que cada imagen esté firmada por un *workflow* de la organización desde la rama principal. La primera semana bloquea dos despliegues: imágenes construidas en el portátil de alguien «para probar rápido».

## Errores frecuentes y antipatrones

| Error | Consecuencia | Alternativa |
|---|---|---|
| Acciones y imágenes por etiqueta mutable | Código distinto al revisado en tu CI | SHA completo y digest |
| SBOM generado a mano o una sola vez | Inventario desactualizado el día que importa | SBOM automático en cada *build* |
| Firmar sin verificar al desplegar | La firma no protege nada | Política de admisión que exige firma y proveniencia |
| *Builds* en máquinas personales | Artefactos sin origen demostrable | *Runners* efímeros con proveniencia |
| Instalar versiones publicadas hace minutos | Exposición máxima a paquetes comprometidos | Periodo mínimo antes de adoptar |

## Criterio profesional

Asume que alguna de tus dependencias se verá comprometida y diseña para responder rápido: saber dónde está cada componente, poder bloquear una versión en toda la organización y reconstruir desde un estado conocido.

Avanza por niveles. Inventario primero, porque sin él no puedes ni evaluar el impacto; después, fijar referencias; finalmente, proveniencia y verificación obligatoria. SLSA da un lenguaje para fijar objetivos realistas por equipo y medir el progreso.

Recuerda que cada control tiene un punto de aplicación. Un SBOM que nadie consulta, una firma que nadie verifica o un *lockfile* que el CI ignora son decoración. Pregunta siempre dónde se comprueba cada garantía y qué ocurre si falla.

## Checklist

- [ ] Cada *build* genera un SBOM CycloneDX o SPDX guardado con el artefacto.
- [ ] Las acciones de CI se fijan por SHA y las imágenes por digest.
- [ ] El CI instala respetando el *lockfile* y con un periodo mínimo para versiones nuevas.
- [ ] Los artefactos se construyen en *runners* efímeros con proveniencia SLSA.
- [ ] El despliegue verifica la firma y la proveniencia antes de admitir una imagen.

:::callout[Idea clave]{type="key"}
No puedes defender lo que no sabes que ejecutas: genera un SBOM en cada *build*, fija dependencias y acciones por hash, construye en plataformas que producen proveniencia SLSA y verifica la firma antes de desplegar.
:::
