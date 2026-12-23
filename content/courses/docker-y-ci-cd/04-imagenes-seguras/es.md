---
title: Imágenes seguras y cadena de suministro
slug: imagenes-seguras-y-cadena-de-suministro
objective: Detectar malas prácticas en un Dockerfile y proteger la cadena de suministro con escaneo, SBOM, firmas y procedencia.
minutes: 50
---

## Situación real

Un cliente bancario exige, antes de firmar, que la fintech demuestre qué contiene cada imagen que despliega, que no tiene vulnerabilidades críticas sin corregir y que nadie puede sustituirla por otra en el registro. Hoy nadie sabe responder: hay 60 imágenes, cada equipo usa una base distinta, algunas no se reconstruyen desde hace un año y la auditoría interna encontró secretos y procesos como root. Te piden un proceso que convierta la seguridad de las imágenes en algo verificable.

## El concepto

**La cadena de suministro.** Tu imagen no es solo tu código: incluye una imagen base, paquetes del sistema y cientos de dependencias de terceros. Un atacante puede entrar por cualquiera de ellos. Protegerla tiene cinco piezas, que se aplican en el pipeline.

**1. Revisar el Dockerfile.** Un *linter* detecta malas prácticas antes de construir: imágenes sin versión, secretos en `ENV` o `ARG`, `ADD` en lugar de `COPY`, procesos como root o capas mal ordenadas. Herramientas como **hadolint** o `docker build --check` lo hacen en segundos. En tu práctica escribirás un linter con reglas de este tipo.

**2. Partir de una base mínima y mantenida.** Cuantos menos paquetes, menos vulnerabilidades. Las imágenes **distroless** o las **endurecidas** reducen la base a lo imprescindible. Desde diciembre de 2025, Docker ofrece su catálogo de Docker Hardened Images de forma gratuita y con licencia abierta, con SBOM y procedencia incluidos. Lo importante no es la marca, sino que la base sea mínima, se actualice y se reconstruya a menudo.

**3. Escanear.** Un escáner, como **Trivy**, **Grype** o **Docker Scout**, compara los paquetes de la imagen con bases de datos de vulnerabilidades conocidas (CVE). En CI se define una **política**, por ejemplo bloquear el merge si hay vulnerabilidades críticas con corrección disponible. Bloquear todo lo que tenga cualquier CVE genera ruido y acaba ignorado; no bloquear nada no sirve.

**4. Inventariar con un SBOM.** El **SBOM** (*Software Bill of Materials*) es la lista de componentes y versiones de la imagen, en formatos estándar como SPDX o CycloneDX. Con BuildKit se genera al construir:

```bash
docker buildx build --sbom=true --provenance=mode=max -t registry.example.com/api:1.4.3 --push .
```

Cuando se publica una vulnerabilidad nueva, el SBOM permite responder en minutos qué imágenes la contienen, en lugar de revisarlas una por una.

**5. Firmar y atestiguar la procedencia.** La **procedencia** (*provenance*) registra qué commit, qué pipeline y qué pasos produjeron la imagen; el marco **SLSA** define niveles de garantía. La **firma**, por ejemplo con **Sigstore cosign** en modo *keyless* usando la identidad OIDC del pipeline, permite que el entorno de producción verifique, antes de ejecutar una imagen, que salió de tu pipeline y no se alteró. Además, se despliega por **digest**, no por etiqueta, porque una etiqueta del registro puede reasignarse.

## Ejemplo trabajado

**Paso 1. Unificar bases.** Las 60 imágenes pasan a tres bases mínimas aprobadas: Node.js, Python y estática para Go.

**Paso 2. Linter en CI.** Cada Pull Request que toca un Dockerfile pasa el linter. En la primera semana se corrigen 41 avisos, incluidos 6 secretos en `ENV` que se rotan.

**Paso 3. Escaneo con política.** Trivy bloquea el merge si hay vulnerabilidades críticas con corrección disponible. Una reconstrucción semanal programada recoge los parches de la base.

**Paso 4. SBOM y procedencia.** Cada build publica la imagen con su SBOM y su atestación de procedencia.

**Paso 5. Verificar al desplegar.** El clúster solo admite imágenes firmadas por el pipeline y referenciadas por digest. Al cliente bancario se le entrega el SBOM y el informe de escaneo de cada versión.

## Errores frecuentes y antipatrones

| Error | Cómo detectarlo | Cómo corregirlo |
|---|---|---|
| Bases distintas y sin mantener | Imágenes sin reconstruir en meses | Bases mínimas aprobadas y reconstrucción periódica |
| Escanear sin política | Informes que nadie lee | Bloquear críticas con corrección disponible |
| Bloquear cualquier CVE | Excepciones constantes y ruido | Política por severidad y explotabilidad |
| No saber qué contiene cada imagen | Horas para responder a una alerta | SBOM en cada build |
| Desplegar por etiqueta | Imágenes sustituidas sin aviso | Desplegar por digest |
| Confiar en cualquier imagen del registro | Imágenes sin origen verificable | Firma y verificación al desplegar |

## Criterio profesional

- **Verificable antes que confiable.** Cada afirmación sobre una imagen debe poder comprobarse con un SBOM, un informe o una firma.
- **Políticas que se cumplen.** Una política estricta que todo el mundo salta es peor que una razonable que se aplica.
- **Reconstruir es parchear.** Una imagen que no se reconstruye acumula vulnerabilidades aunque tu código no cambie.
- **Automatiza en el pipeline.** Revisar, escanear, firmar y verificar son pasos de CI/CD, no tareas manuales.

## Checklist

- [ ] Los Dockerfiles pasan un linter en cada Pull Request.
- [ ] Las imágenes parten de bases mínimas aprobadas.
- [ ] El escaneo bloquea según una política clara.
- [ ] Cada build genera SBOM y procedencia.
- [ ] Las imágenes se firman y producción verifica la firma.
- [ ] Se despliega por digest y se reconstruye de forma periódica.

:::callout[Idea clave]{type="key"}
La seguridad de una imagen se demuestra, no se supone: Dockerfile revisado, base mínima, escaneo con política, SBOM, procedencia y firma verificada al desplegar por digest. Todo ello ocurre en el pipeline, en cada build.
:::
