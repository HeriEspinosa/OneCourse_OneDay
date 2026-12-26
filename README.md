# OneCourse OneDay

**Un concepto. Una práctica. Un día.**

Plataforma de cursos rápidos y prácticos construida sobre una filosofía propia: el **Método ONE**.

## El Método ONE

| Ley              | Qué significa                                             | Cómo lo hace cumplir el sistema                      |
| ---------------- | --------------------------------------------------------- | ---------------------------------------------------- |
| **Un concepto**  | Cada unidad enseña una sola idea.                         | 3–8 conceptos por curso, máximo 60 min por concepto. |
| **Una práctica** | Ningún concepto termina sin que el estudiante lo ejecute. | Todo concepto exige exactamente una práctica.        |
| **Un día**       | Cada curso se completa en un día.                         | Duración total ≤ 360 min.                            |

Cada concepto sigue el ciclo **O·N·E**:

- **O, Objetivo:** una frase verificable con verbo de acción. Se rechazan "entender" o "conocer".
- **N, Noción:** la explicación mínima, en Markdown, video, PDF o animación.
- **E, Ejecución:** quiz, código (JavaScript, TypeScript, Python, SQL, HTML/CSS, Rust, Go o C#) o simulación, calificado en el servidor.

El **ONE Check** (`packages/core/src/one`) es el validador de publicación. Un curso que incumple el método, el SEO, la accesibilidad o los idiomas **no se puede publicar**.

## Certificación ONE

Un certificado ONE se gana con **evidencia**: solo cuentan intentos calificados en el servidor. Las reglas viven en `packages/core/src/one/certification.ts` (puras y con tests) y están versionadas (`CERTIFICATION_RULES.version`); cada certificado guarda la versión con la que se emitió.

| Certificado                        | Requisitos                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **De Ruta** (`ONE-R-…`)            | 1. **Dominio total:** todos los conceptos de la ruta aprobados (umbral de cada práctica, 80 % por defecto). 2. **Excelencia:** dominio medio ≥ 85 % (mejor nota por concepto). 3. **Integridad:** al menos una aprobación limpia (sin señales de integridad) por concepto. 4. **Ritmo ONE:** tantos días ONE distintos con aprobaciones de la ruta como cursos tiene. |
| **De Especialización** (`ONE-E-…`) | 1. **Rutas certificadas:** todas las rutas de la especialización. 2. **Excelencia:** dominio medio ≥ 85 % en toda la especialización. 3. **Consolidación:** por cada ruta, un concepto vuelto a aprobar (variante nueva) 7 días o más después de certificarla (práctica de recuperación espaciada).                                                                   |

- Se emiten **solos** al aprobar la práctica que completa el último requisito, y desde «Mi aprendizaje» (botón «Emitir mis certificados») para quien terminó antes. Sin nombre en la cuenta no se emite: el certificado es público.
- Cada certificado guarda una **instantánea** (títulos por idioma, cursos, competencias, evidencia): si la ruta cambia después, sigue diciendo lo que acreditó.
- Verificación pública en `/es/certificados/<código>` (`/en/certificates/<código>`), con JSON-LD `EducationalOccupationalCredential`, impresión a PDF y botón «Añadir a LinkedIn». Las páginas no se indexan (llevan el nombre de una persona).
- Revocar (fraude comprobado o error de emisión): `pnpm cert:revoke <código> <motivo>`. La verificación lo muestra como revocado.

## Catálogo

Todo el contenido vive en `content/` y se publica con `pnpm content:import`, pasando el ONE Check: **72 cursos** en español e inglés, de 5 a 6 conceptos cada uno y entre 265 y 320 minutos. Están organizados en **5 ramas** (`tecnologia`, `negocios`, `diseno`, `producto` y `liderazgo-y-operaciones`), **43 rutas** y **23 especializaciones profesionales**.

Los datos que cambian con el tiempo se contrastaron con fuentes oficiales en diciembre de 2026: Next.js 16, React 19.2, Node.js 26/24/22 LTS, Zod 4, RFC 9457, Tailwind CSS v4, W3C Design Tokens (DTCG 2025.10), React Native / Expo SDK 55+ (Nueva Arquitectura obligatoria), FastAPI + Pydantic v2, dbt Core v2.0 / Fusion, pandas 3.0, PostgreSQL 18, Redis 8 / Valkey, OpenTofu 1.10+ (cifrado de estado y bloqueo nativo en S3), OpenTelemetry + W3C Trace Context, Vitest 4, el retiro de `ingress-nginx` y Gateway API, MCP 2026-07-28 bajo la Agentic AI Foundation, el AI Act con el Digital Omnibus, OWASP Top 10:2025, OWASP Top 10 para LLM 2025, OWASP ASVS 5.0, OAuth 2.1, NIST SP 800-63B-4, SLSA v1.2, EPSS v4, Core Web Vitals (LCP/INP/CLS), Google Search JSON-LD, WCAG 2.2, las 5 métricas DORA (incluido _Deployment Rework Rate_), Scrum Guide 2020, Compose Specification y la guía de uso seguro de GitHub Actions.

| Rama / Área                                    | Cursos                                                                                                                                                                                                                                                                                                                                                            |
| ---------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tecnología · Web, frontend y móvil             | `html-css-esencial`, `css-moderno-y-tailwind`, `javascript-esencial`, `typescript-esencial`, `accesibilidad-web`, `react-esencial`, `nextjs-app-router`, `rendimiento-web-y-core-web-vitals`, `react-native-y-expo`, `testing-automatizado`                                                                                                                       |
| Tecnología · Backend, arquitectura y seguridad | `apis-rest-http`, `nodejs-backend-profesional`, `fastapi-y-apis-en-python`, `arquitectura-de-software`, `sistemas-distribuidos-y-colas`, `diseno-de-sistemas-y-escalabilidad`, `seguridad-web-owasp`, `autenticacion-y-autorizacion`, `devsecops-y-seguridad-en-la-nube`                                                                                          |
| Tecnología · Cloud, DevOps y SRE               | `git-en-un-dia`, `linux-terminal`, `docker-y-ci-cd`, `arquitectura-cloud-aws`, `infraestructura-como-codigo`, `kubernetes-esencial`, `observabilidad-y-sre`                                                                                                                                                                                                       |
| Tecnología · Datos e ingeniería de datos       | `sql-esencial`, `sql-intermedio`, `postgresql-avanzado`, `python-esencial`, `pandas-para-analisis`, `modelado-dimensional-y-dbt`, `estadistica-aplicada-a-datos`, `visualizacion-y-storytelling-datos`                                                                                                                                                            |
| Tecnología · Inteligencia artificial           | `machine-learning-esencial` → `deep-learning-y-transformers` → `ia-generativa` → `agentes-de-ia` → `ia-en-produccion`                                                                                                                                                                                                                                             |
| Diseño (UX/UI y sistemas de diseño)            | `ux-research-y-usabilidad`, `diseno-ui-y-fundamentos-visuales`, `sistemas-de-diseno-y-tokens`, `ux-writing-y-diseno-de-interaccion`, `prototipado-y-validacion-de-diseno`                                                                                                                                                                                         |
| Producto (PM, discovery y experimentación)     | `product-management-esencial`, `product-discovery-continuo`, `analitica-de-producto-y-retencion`, `experimentacion-y-tests-ab`                                                                                                                                                                                                                                    |
| Negocios (finanzas, growth y ventas)           | `contabilidad-y-estados-financieros`, `finanzas-para-emprendedores`, `finanzas-corporativas-y-valuacion`, `estrategia-de-precios-y-monetizacion`, `seo-y-marketing-de-contenidos`, `metricas-de-marketing`, `excel-para-analisis`, `descubrimiento-de-clientes`, `objeciones-de-precio`, `negociacion-b2b`, `ventas-enterprise-y-cuentas-clave`, `scrum-esencial` |
| Liderazgo y operaciones                        | `comunicacion-ejecutiva-y-escritura-clara`, `liderazgo-y-gestion-de-equipos`, `liderazgo-tecnico-y-engineering-management`, `estrategia-y-okr`, `operaciones-lean-y-mejora-continua`, `customer-success-y-retencion`                                                                                                                                              |

| Especialización (`specializations.yaml`)      | Rutas (`paths.yaml`)                                                                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Fundamentos de desarrollo de software         | `desarrollador-web-junior` · `backend-y-apis` · `calidad-de-software`                                                         |
| Desarrollo web full stack                     | `desarrollador-web-junior` · `frontend-profesional` · `frontend-moderno` · `backend-y-apis`                                   |
| Ingeniería de software moderna                | `frontend-moderno` · `devops-esencial` · `ia-para-desarrolladores`                                                            |
| Ingeniería frontend y móvil profesional       | `frontend-profesional` · `frontend-moderno` · `frontend-de-alto-rendimiento` · `desarrollo-movil-react-native`                |
| Arquitectura y desarrollo backend senior      | `backend-y-apis` · `backend-nodejs-y-arquitectura` · `bases-de-datos-profesional` · `sre-y-observabilidad`                    |
| Backend con Python e IA aplicada              | `backend-python-y-apis` · `ia-para-desarrolladores` · `agentes-y-ia-en-produccion`                                            |
| Ingeniería Cloud, DevOps y SRE                | `devops-esencial` · `arquitectura-cloud-y-iac` · `kubernetes-en-produccion` · `sre-y-observabilidad`                          |
| Ingeniería de plataforma y calidad            | `calidad-de-software` · `kubernetes-en-produccion` · `sre-y-observabilidad`                                                   |
| Ciberseguridad aplicada y AppSec              | `backend-y-apis` · `seguridad-de-aplicaciones-y-nube` · `devops-esencial`                                                     |
| Análisis de datos con SQL y Python            | `analista-de-datos-junior` · `analisis-de-datos-intermedio` · `estadistica-y-narrativa-de-datos`                              |
| Ingeniería de datos (Data Engineering)        | `datos-con-python` · `ingenieria-de-datos-moderna` · `arquitectura-cloud-y-iac`                                               |
| Ciencia de datos                              | `datos-con-python` · `bases-de-datos-profesional` · `estadistica-y-narrativa-de-datos` · `fundamentos-de-ia`                  |
| Inteligencia artificial de principio a fin    | `fundamentos-de-ia` · `ia-para-desarrolladores` · `agentes-y-ia-en-produccion`                                                |
| Diseño de producto UX/UI y sistemas de diseño | `investigacion-y-estrategia-ux` · `diseno-ui-y-sistemas-de-diseno` · `diseno-a-codigo`                                        |
| Product Management profesional                | `product-management-profesional` · `investigacion-y-estrategia-ux` · `producto-basado-en-datos`                               |
| Growth, producto y monetización digital       | `growth-seo-y-monetizacion` · `producto-basado-en-datos` · `analisis-de-negocio`                                              |
| Crecimiento basado en datos                   | `analisis-de-negocio` · `growth-seo-y-monetizacion` · `ventas-consultivas`                                                    |
| Finanzas corporativas y dirección financiera  | `finanzas-empresariales` · `analisis-de-negocio` · `negociacion-rentable`                                                     |
| Emprendimiento y gestión                      | `emprendedor-en-accion` · `ventas-consultivas` · `finanzas-empresariales`                                                     |
| Ventas de alto valor                          | `ventas-consultivas` · `negociacion-rentable`                                                                                 |
| Dirección comercial y ventas B2B enterprise   | `ventas-consultivas` · `negociacion-rentable` · `ventas-enterprise-y-retencion`                                               |
| Liderazgo técnico y Engineering Management    | `arquitectura-de-sistemas-senior` · `liderazgo-y-comunicacion` · `direccion-tecnica-de-ingenieria`                            |
| Dirección de operaciones y Customer Success   | `operaciones-y-excelencia` · `experiencia-y-exito-del-cliente` · `liderazgo-y-comunicacion` · `ventas-enterprise-y-retencion` |

Las claves (`key`) de cursos, rutas y especializaciones son estables: los certificados emitidos las referencian, así que no se renombran una vez publicadas.

## Arquitectura

```
apps/web          Next.js 16: sitio, Studio, API REST /api/v1, servidor MCP /mcp, embeds
packages/core     Leyes ONE, ONE Check, grafo de recomendaciones (TS puro, sin frameworks)
packages/practice Motor anti-trampa: quiz parametrizado, código y SQL con tests ocultos, HTML/CSS con requisitos ocultos, simulaciones
packages/content  Markdown + directivas → HTML saneado, importadores de HTML y PDF
packages/db       Prisma 7 + PostgreSQL: borrador ↔ modelo publicado, publicación, intentos
packages/contracts Esquemas Zod compartidos por la API (OpenAPI) y el MCP
packages/ui       Tokens DTCG (paleta WCAG AA), identidad «Impulso O·1» y sello de certificados
tools/cli         Contenido como código: importar, publicar, roles, API keys
content/          Catálogo como código: 72 cursos bilingües, 5 ramas, 43 rutas y 23 especializaciones (ver «Catálogo»)
```

**Principio de seguridad:** el navegador nunca recibe respuestas. Lo secreto (respuestas, tests ocultos, grafos de simulación) vive solo en `PracticeDraft` y `PracticeKey`, y lo lee únicamente el calificador. Hay pruebas automáticas que lo verifican en el HTML, la API, el MCP y el modelo publicado.

## Puesta en marcha (local)

Requisitos: Node 22.12+, pnpm 12, Docker y, opcionalmente, Python 3 (ejercicios en Python).

```bash
pnpm install
cp .env.example .env            # genera BETTER_AUTH_SECRET y REVALIDATE_SECRET
pnpm db:up                      # Postgres :5440, Redis + REST de Upstash :8079, Mailpit :8026
pnpm db:deploy                  # migraciones
pnpm content:import             # importa el catálogo y lo publica pasando el ONE Check
pnpm dev                        # http://localhost:3000
```

> Si editas `next.config.ts` con `pnpm dev` en marcha, reinicia el servidor: el reinicio automático de Next 16.4 puede dejar las páginas recargándose en bucle.

- **Entrar:** usa cualquier correo. El enlace mágico llega a Mailpit, en http://localhost:8026.
- **Studio:** `pnpm admin:grant tu@correo.com ADMIN` y luego abre `/es/studio`.
- **API key para empresas:** `pnpm api:key acme intranet`.

## Scripts

| Comando                                                                                                       | Qué hace                                                                                                        |
| ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `pnpm dev` / `pnpm build` / `pnpm start`                                                                      | Web en desarrollo / build de producción / servidor de producción                                                |
| `pnpm lint` · `pnpm typecheck`                                                                                | ESLint · TypeScript en todos los paquetes                                                                       |
| `pnpm test`                                                                                                   | Pruebas unitarias y de integración (Vitest; `db` requiere la base levantada)                                    |
| `pnpm test:e2e`                                                                                               | Playwright: sitio, prácticas con sesión real, Studio, API y MCP                                                 |
| `pnpm content:import [carpeta] [--only=curso] [--no-publish] [--force] [--docker[=imagen]] [--concurrency=N]` | Contenido como código. `--docker` comprueba Rust, Go y C# en la imagen de producción, sin instalar compiladores |
| `pnpm db:migrate` · `pnpm db:studio`                                                                          | Migraciones en desarrollo · Prisma Studio                                                                       |
| `pnpm cert:revoke <código> <motivo>`                                                                          | Revoca un certificado ONE                                                                                       |
| `pnpm brand:assets`                                                                                           | Regenera los SVGs del brand kit, `favicon.ico` e iconos PWA/iOS desde la geometría «Impulso O·1»                |

## Crear cursos

**Desde el Studio** (`/es/studio`): plantilla O·N·E, Markdown con vista previa en vivo y menú `/` para insertar directivas (notas, video, PDF, Lottie, Rive, código, tablas…), conceptos que se reordenan arrastrando, importación de HTML y PDF, subida de imágenes, PDF, Lottie, Rive y video (Cloudflare Stream), prácticas en YAML o con editores visuales, historial de versiones de cada concepto (comparar y restaurar) y publicación con el ONE Check.

**Flujo editorial:** editores (`EDITOR`) y administradores (`ADMIN`) publican directamente, siempre que el curso pase el ONE Check. La revisión es una segunda mirada opcional: «Enviar a revisión» avisa al equipo, y cualquier miembro puede aprobar y publicar, o pedir cambios con una nota obligatoria que devuelve el curso a borrador. Cada paso queda en la actividad del curso. Mientras se revisa, la versión publicada sigue en línea, y el panel indica si hay cambios sin publicar.

**Como código** (`content/courses/<curso>/`):

```
course.yaml                 nivel, nodos del grafo, relaciones, títulos/slugs por idioma
01-concepto/es.md · en.md   frontmatter: title, slug, objective (O), minutes · cuerpo: Noción (N)
01-concepto/practice.yaml   Ejecución (E): QUIZ | CODE | SIMULATION
```

**Ejercicios SQL:** el estudiante escribe una consulta de solo lectura que se ejecuta en PostgreSQL real (PGlite, WebAssembly) contra datasets aleatorios generados por intento. Se definen con `language: sql`, `sql.schema`, `visibleTests[].data` y `hidden.data` (generadores `index`, `date`, `pick`, `float`…). Las escrituras, las funciones de sistema y las sentencias múltiples se rechazan, y cada consulta tiene un tiempo límite duro. Para probar, el navegador usa el mismo motor.

**Ejercicios HTML/CSS:** el HTML del estudiante se **analiza, nunca se ejecuta** (linkedom en el servidor, DOMParser en el navegador), así que se califica sin sandbox. La vista previa va en un iframe `sandbox` sin permisos. Se definen con `language: html`, `html.checks` (visibles: se cumplen en vivo mientras escribe) y `hidden.checks` (requisitos del enunciado que no se listan; al fallar solo se revela el nombre del primero). Cada comprobación es de estructura (`selector` + `count`, `text`, `textIncludes`, `attr`) o de estilo (`css: { selector, property, value | valueIncludes | not, state: hover, media: max-width }`). Las de estilo resuelven una mini-cascada (especificidad, orden, `!important`, estilos en línea, herencia y colores equivalentes), así que vale cualquier selector correcto. Al publicar se exige que la referencia cumpla todo y que el código inicial no.

Directivas de la Noción: `::video[Título]{youtube="ID"}`, `::video{asset="…"}`, `::pdf{asset="…" pages="3-5"}`, `::lottie[alt]{asset="…" loop}`, `::rive[alt]{asset="…"}`, `:::callout[Título]{type="tip|info|warning|key"} … :::` y `:kbd[Ctrl+S]`.

## Distribución

- **REST API v1:** `/api/v1` (OpenAPI 3.1 en `/api/v1/openapi.json`, documentación interactiva en `/api/v1/docs`). CORS, ETag, límites por IP o por API key.
- **MCP:** `/mcp` (Streamable HTTP). Tools de búsqueda, cursos, conceptos, grafo, rutas y recomendaciones; prompts `plan_de_aprendizaje` y `disenar_curso_one`.
  ```bash
  claude mcp add --transport http onecourse https://<dominio>/mcp --header "Authorization: Bearer one_live_..."
  ```
- **Embeds y oEmbed:** `/<idioma>/embed/courses/<curso>` y `/api/oembed?url=…`.

## SEO

- URLs localizadas (`/es/cursos/…` · `/en/courses/…`) con `hreflang`, `x-default` y canonical.
- Una página indexable por concepto, generada en el build. Un concepto inexistente responde 404 real.
- Títulos de hasta 60 caracteres siempre que el nombre de la página lo permite (`apps/web/src/lib/seo-text.ts`): el curso y la marca se añaden solo si caben. Las descripciones se ajustan a 160 caracteres sin partir palabras.
- Al renombrar el slug de un concepto publicado, añade el anterior a `apps/web/src/lib/renamed-concepts.ts`: genera la redirección permanente que conserva el posicionamiento.
- En los YAML de contenido, escribe entre comillas los textos con comas dentro de `{ … }`. La importación se detiene si detecta alguno cortado.
- Páginas de intersección profesión × tecnología, sección o industria (`/es/profesiones/desarrollador-web/tecnologias/javascript`). Solo existen si tienen al menos 2 cursos y no duplican la página de la profesión ni la del tema, para evitar contenido pobre o duplicado. Aparecen solas en el sitemap y en las páginas de faceta a medida que crece el catálogo.
- JSON-LD de Course, LearningResource, Quiz, VideoObject, BreadcrumbList, ItemList, Organization, WebSite + SearchAction y DefinedTerm (Método ONE).
- Sitemap con alternates y videos, `robots.txt`, `llms.txt`, imágenes OG dinámicas e IndexNow al publicar.

## Despliegue en producción (Vercel)

En producción, la app **no arranca** si falta configuración crítica (`src/instrumentation.ts`). El error lista qué falta y para qué sirve.

| Servicio                       | Variables                                                                                                         | Notas                                                                                                        |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Postgres (Neon)                | `DATABASE_URL` (URL con `-pooler`), `DIRECT_URL` (URL directa)                                                    | Las migraciones usan `DIRECT_URL`. Activa la recuperación a un punto en el tiempo (backups)                  |
| Sitio                          | `NEXT_PUBLIC_SITE_URL`                                                                                            | `https://` y mismo origen que `BETTER_AUTH_URL`                                                              |
| Better Auth                    | `BETTER_AUTH_SECRET` (≥ 32 caracteres), `BETTER_AUTH_URL`, Google/GitHub opcionales                               | Callbacks OAuth: `https://TU-DOMINIO/api/auth/callback/google` (y `/github`)                                 |
| Correo (Resend)                | `RESEND_API_KEY`, `EMAIL_FROM`                                                                                    | Verifica el dominio en Resend (SPF, DKIM y DMARC) o los enlaces irán a spam                                  |
| Límites anti-abuso (Upstash)   | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`                                                              | Compartidos entre instancias: búsqueda, API, envíos y enlaces de acceso                                      |
| Tests ocultos (Vercel Sandbox) | `CODE_RUNNER=vercel-sandbox`                                                                                      | Usa el OIDC de Vercel; revisa límites y costo por ejecución de tu plan                                       |
| Archivos (R2) / video (Stream) | `R2_*`, `CF_STREAM_*`                                                                                             | Opcionales: sin ellos Studio no sube archivos/videos (solo YouTube)                                          |
| Publicación y tareas           | `REVALIDATE_SECRET`, `CRON_SECRET`, `INDEXNOW_KEY`                                                                | El cron diario limpia sesiones, tokens e intentos caducados                                                  |
| Errores y logs (MCLog)         | `MCLOG_URL`, `MCLOG_API_KEY` (scope `ingest`), `MCLOG_RELEASE` opcional                                           | Ver «Seguimiento de errores» abajo                                                                           |
| Donaciones (Stripe · opcional) | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, opcionales `STRIPE_DONATION_PRODUCT_ID`, `STRIPE_DONATION_PRICE_ID` | Toda la plataforma y cursos son 100 % gratis; webhook de donaciones en `/api/webhooks/stripe` con firma HMAC |
| Buscadores                     | `GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`                                                              | Solo si verificas por meta etiqueta; con verificación DNS no hacen falta                                     |

**Orden de lanzamiento**

1. Proyecto en Vercel con _Root Directory_ `apps/web` (el `vercel.json` ya define build y cron, y omite el despliegue si solo cambian `tools/`, `docs/` o `content/`). Variables de arriba en _Production_.
2. Dominio propio y redirección `www` ↔ raíz hacia **una** sola URL, la de `NEXT_PUBLIC_SITE_URL`.
3. Primer despliegue: el build de _Production_ aplica las migraciones (`pnpm db:deploy`); los _previews_ no las tocan.
4. Contenido y equipo, desde tu equipo con las variables de producción: `pnpm content:import ./content --docker` y `pnpm admin:grant tu@correo.com ADMIN`.
5. Verifica los textos legales (ya configurados bajo jurisdicción de República Dominicana, Ley núm. 172-13, en `packages/core/src/brand.ts` y editables desde Studio → **Sitio**).
6. Monitoreo y PWA: apunta tu monitor de disponibilidad a `/api/health` (chequeo ligero: no toca la base de datos). Para vigilar también PostgreSQL y Upstash Redis usa `/api/health/ready`, con poca frecuencia (p. ej. cada hora) porque cada llamada despierta la base de Neon; el Service Worker (`public/sw.js`) habilita lectura sin conexión de nociones visitadas y la página `/offline`.
7. Buscadores: en **Google Search Console** crea una propiedad de **dominio** (verificación con un registro TXT en el DNS) y envía `https://TU-DOMINIO/sitemap.xml`. En **Bing Webmaster Tools**, «Importar desde Google Search Console» trae el sitio y el sitemap en un paso. Activa también _Speed Insights_ y _Web Analytics_ en Vercel.
8. Prueba de humo en producción: entrar con enlace mágico, aprobar una práctica de cada tipo (quiz, código, SQL, HTML/CSS, simulación) y publicar un curso desde Studio.

### Seguimiento de errores (MCLog)

Con `MCLOG_URL` y `MCLOG_API_KEY` configuradas, todo llega a MCLog con la aplicación `onecourse-oneday`, el entorno (`production`, o `staging` en los previews) y el commit desplegado como _release_:

- **Errores del servidor** (render, rutas API, server actions): `onRequestError` en `src/instrumentation.ts`. El `digest` es el mismo «ref» que ve el usuario en la página de error.
- **Errores del navegador** (límites de error de React, `window.onerror`, promesas sin capturar): pasan por `/api/log`, que valida, limita por IP y reenvía. La API key nunca llega al navegador.
- **Fallos silenciosos**: envío de correos (enlace de acceso y avisos de Studio), IndexNow, caída de Upstash (como mucho un aviso por minuto) y el resumen del cron diario.

Nunca se envían correos, IPs, cookies ni query strings. Sin las variables no se envía nada (local y CI).

> `CODE_RUNNER=local-unsafe` es solo para desarrollo y CI: ejecuta el código del estudiante en un proceso local **sin aislamiento**. En producción la plataforma no arranca con ese valor.

## Documentación

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): capas, flujos y diagramas.
- [docs/TECHNICAL.md](docs/TECHNICAL.md): decisiones técnicas, modelo de datos y guía de escalabilidad.
- [docs/USER_MANUAL.md](docs/USER_MANUAL.md): guía para estudiantes, editores y administradores, y solución de problemas.
- [docs/BRAND.md](docs/BRAND.md): identidad visual «Impulso O·1», tokens DTCG, auditoría WCAG AA y assets PWA.

## Calidad verificada

- Pruebas unitarias y de integración con Vitest, y 30 e2e con Playwright (certificados: 404 real para códigos inexistentes, verificación, imagen Open Graph y revocación; errores del navegador hacia MCLog; privacidad: exportar y borrar la cuenta; presupuestos de rendimiento: sin petición de sesión para visitantes anónimos y CSS cacheable; incluidas prácticas SQL y HTML/CSS, editores visuales de práctica, flujo editorial de revisión, autoría con arrastrar y menú `/`, e importación de PDF de punta a punta). En local, los e2e usan 3 workers contra `pnpm dev`.
- Lighthouse en escritorio: rendimiento 99–100 (LCP 0,74–0,80 s, TBT < 50 ms), accesibilidad 100, buenas prácticas 100, SEO 100.
- Lighthouse en móvil (simulado, medido en local, mediana de 3): rendimiento 73–82, SEO y accesibilidad 100. El resto es el costo base de React y Next (≈125 KB de JS de framework de un total de 150 KB) bajo la CPU 4× más lenta que simula Lighthouse. En un Chromium real, el primer pintado y el LCP llegan a ~0,3 s. Conviene confirmarlo con PageSpeed Insights y los datos de campo una vez desplegado.
- Payload por página: HTML 17–26 KB gzip, CSS 11 KB gzip (un archivo cacheado para todo el sitio) y JS 150–156 KB gzip. La búsqueda usa índices GIN (texto completo y trigramas): con 20 000 documentos responde en ~54 ms (antes, ~3,1 s).
- El pipeline de CI (`.github/workflows/ci.yml`) ejecuta lint, tipos, pruebas, build, e2e y Lighthouse CI.

---

Autor: **Ing. Heri Espinosa**

# Next.js_onecourse_oneday
