# Documentación técnica de OneCourse OneDay

> Autor: **Ing. Heri Espinosa** · Última revisión: diciembre de 2026
>
> Decisiones de arquitectura, modelo de datos, convenciones de contenido y guía de escalabilidad. Complementa a [ARCHITECTURE.md](ARCHITECTURE.md) (cómo encajan las piezas) y al [README](../README.md) (cómo ponerlo en marcha).

---

## 1. Stack

| Ámbito              | Tecnología                                                                    |
| ------------------- | ----------------------------------------------------------------------------- |
| Monorepo            | pnpm workspaces + Turborepo                                                   |
| Web                 | Next.js 16 (App Router, Cache Components, Turbopack), React 19                |
| Estilos             | Tailwind CSS con tokens de `@one/ui`                                          |
| Base de datos       | PostgreSQL + Prisma 7 (adaptador `pg`)                                        |
| Autenticación       | Better Auth (enlace mágico, Google y GitHub opcionales)                       |
| Validación          | Zod en Server Actions, API REST y MCP                                         |
| Ejecución de código | Proceso local (desarrollo y CI), Vercel Sandbox (producción), PGlite para SQL |
| Límites anti-abuso  | Upstash Redis (respaldo en memoria)                                           |
| Correo              | Resend (Mailpit en local)                                                     |
| Observabilidad      | MCLog (errores de servidor y navegador, fallos silenciosos)                   |
| Pruebas             | Vitest (unitarias e integración), Playwright (e2e), Lighthouse CI             |

## 2. Decisiones de arquitectura

Cada decisión sigue el formato _contexto → decisión → consecuencia_.

### D1. Modelo de borrador separado del modelo publicado

- **Contexto:** el Studio edita a menudo y el sitio público necesita lecturas rápidas y estables.
- **Decisión:** publicar copia una instantánea desnormalizada (`PublishedCourse`, `PublishedConcept`) tras pasar el ONE Check.
- **Consecuencia:** el sitio lee una sola fila por página y se cachea con `cacheLife('max')`; editar nunca rompe lo publicado.

### D2. Las respuestas nunca salen del servidor

- **Contexto:** una plataforma que certifica debe impedir que la respuesta se lea en el código de la página.
- **Decisión:** la clave de cada práctica vive en `PracticeKey` y `PracticeDraft`. Cada intento genera una variante con semilla propia y se califica en el servidor.
- **Consecuencia:** copiar respuestas de otro intento no sirve; hay pruebas automáticas que buscan fugas en HTML, API y MCP.

### D3. Cache Components con invalidación por etiquetas

- **Contexto:** el catálogo cambia poco y lo personal cambia en cada petición.
- **Decisión:** catálogo con `'use cache'` y `cacheTag`; lo personal dentro de `<Suspense>`.
- **Consecuencia:** el shell estático sale prerenderizado. A cambio, una página no puede cambiar su estado HTTP después de empezar a enviarse (ver D6).

### D4. Contenido como código

- **Contexto:** el catálogo debe revisarse, versionarse y reproducirse en cualquier entorno.
- **Decisión:** `content/` guarda YAML y Markdown; `pnpm content:import` lo importa y publica pasando el ONE Check.
- **Consecuencia:** un curso se revisa como un Pull Request y el mismo comando reconstruye el catálogo en local, CI o producción.

### D5. Certificación basada en evidencia y versionada

- **Contexto:** un certificado solo vale si demuestra dominio real.
- **Decisión:** reglas puras en `packages/core/src/one/certification.ts` con número de versión; cada certificado guarda una instantánea de lo que acreditó.
- **Consecuencia:** si cambian las reglas o la ruta, los certificados antiguos siguen diciendo exactamente lo que acreditaron.

### D6. Estado HTTP de certificados decidido en el Proxy

- **Contexto:** con Cache Components la página de certificado envía el shell con estado 200 y un `notFound()` posterior no puede devolver 404 (la documentación de Next.js 16 lo indica en _loading.js → Status codes_).
- **Decisión:** `src/proxy.ts` comprueba el código con una consulta ligera (`certificates.exists`) antes de renderizar. Responde 308 a la forma canónica, 404 reescribiendo al verificador o deja pasar.
- **Consecuencia:** códigos inexistentes devuelven un 404 real sin coste para el resto de páginas, porque el `matcher` solo incluye esas rutas. Si la base de datos falla, el Proxy deja pasar y la página muestra la interfaz de no encontrado.

### D7. Ejecución de código del estudiante aislada

- **Decisión:** `CODE_RUNNER=vercel-sandbox` en producción; `local-unsafe` solo en desarrollo y CI. `src/instrumentation.ts` impide arrancar en producción con el ejecutor local.
- **Consecuencia:** ningún código de terceros corre en el proceso de la aplicación en producción.

### D8. Paginación en servidor para tablas sin límite, en cliente para listas acotadas

- **Contexto:** Usuarios, Certificados, Donaciones, Feedback y las bitácoras crecen sin límite; el directorio de cursos, Analítica, Grafo y Rutas ya cargan la lista completa para filtrar al instante.
- **Decisión:** las tablas sin límite se paginan en la base de datos (`count` + `skip`/`take`, 20 por página, 10 en las bitácoras) con la página y los filtros en la URL. Las listas acotadas se paginan en memoria con `usePagination`, que vuelve a la página 1 cuando cambia `resetKey` (los filtros). Ambas usan la misma barra `Pagination` y la misma lógica pura de `lib/pagination.ts`, con pruebas unitarias.
- **Consecuencia:** las vistas administrativas cargan siempre una página y se pueden compartir o recargar sin perder el estado. Una página fuera de rango (por ejemplo, tras resolver el último reporte) muestra la última existente. Si una lista acotada creciera mucho, migrarla a servidor solo requiere cambiar el origen de datos, no la interfaz.

### D9. Navegación definida una sola vez y secciones plegables recordadas

- **Contexto:** la barra lateral y la paleta `Ctrl+K` declaraban las mismas rutas por separado, lo que provocó enlaces duplicados.
- **Decisión:** `lib/studio-nav.ts` construye zonas y grupos a partir del rol; ambos componentes lo consumen. Las secciones y grupos plegables guardan su estado por navegador con `usePersistentToggle` (`localStorage` + `useSyncExternalStore`) y todo arranca abierto por defecto.
- **Consecuencia:** añadir una pantalla es un único cambio. Como el estado inicial es «abierto», el HTML del servidor coincide con la hidratación y las pruebas e2e (contextos de navegador limpios) ven siempre todo el contenido.

### D10. Valoración de la plataforma: una por persona y promedio público con umbral

- **Contexto:** se necesita medir la satisfacción con OneCourse OneDay sin que el spam ni una o dos opiniones distorsionen la imagen pública.
- **Decisión:** `PlatformRating` guarda una fila por usuario (`userId @unique`) mediante `upsert`; solo se valora con sesión (Server Action `savePlatformRatingAction` con Zod, sesión fresca y límite de 5 envíos / 10 min por usuario). La regla de negocio (estrellas válidas, promedio a un decimal, umbral público de 5 valoraciones) vive en `@one/core` (`feedback/platform-rating.ts`) sin dependencias de framework. La base de datos añade un `CHECK (stars BETWEEN 1 AND 5)` como defensa en profundidad. El promedio público se lee con `'use cache'` (`getPublicPlatformRating`, etiqueta `platformRatingTag`) y cada valoración lo invalida con `revalidateTag`. Se guarda el origen (`RatingSource`: botón flotante, pie o curso terminado) para medir qué ubicación funciona mejor.
- **Consecuencia:** las cifras son confiables (una persona, un voto) y la home no muestra promedios con muestras mínimas. Los comentarios son privados (solo Studio), así que no requieren moderación pública. No se publica `AggregateRating` en JSON-LD: Google no admite reseñas propias de una organización sobre sí misma (_self-serving reviews_). El formulario del pie no usa `usePathname` (suspendería el layout en rutas con parámetros dinámicos y no ve la URL reescrita por `proxy.ts`): la rama «Entrar para valorar» solo se pinta en el cliente y lee `window.location`. La valoración se incluye en la exportación de datos personales y se borra en cascada con la cuenta.

### D11. Cierre de sesión por 5 días de inactividad

- **Contexto:** las sesiones duraban 30 días; una sesión olvidada en un equipo compartido quedaba abierta demasiado tiempo.
- **Decisión:** expiración deslizante de Better Auth en `apps/web/src/lib/auth.ts`: `expiresIn` de 5 días (`SESSION_IDLE_SECONDS`) y `updateAge` de 1 hora (`SESSION_REFRESH_SECONDS`). Cada uso renueva la caducidad a 5 días, como mucho una vez por hora, en la base de datos y en la cookie (la renovación de la cookie ocurre en `/api/auth/get-session`, que el menú de usuario llama en cada página; en Server Components Better Auth la omite porque ahí no se pueden escribir cookies). La pista `one_auth` vive 365 días (`SESSION_HINT_MAX_AGE_SECONDS`) para que un usuario activo nunca se vea como anónimo; si sobrevive a la sesión, el cliente la borra en la primera consulta.
- **Consecuencia:** la sesión se cierra entre 4 días y 23 horas y 5 días después del último uso, con como máximo una escritura por hora y usuario activo. Las sesiones creadas antes del cambio con caducidad a 30 días pasan a 5 días en su siguiente renovación; las que no vuelvan a usarse caducan en su fecha original y el cron diario las limpia.

### D12. Rust, Go y C# con firma tipada y puente generado

- **Contexto:** los ejercicios de código se comunican con el ejecutor en JSON: argumentos de entrada y valor de salida. En JavaScript y Python eso es directo; en Rust, Go y C# hace falta conocer el tipo de cada parámetro para convertir el JSON antes de llamar a la función, y estos lenguajes no pueden ejecutarse en el navegador.
- **Decisión:** cada ejercicio en esos lenguajes declara `signature` (`params` y `returns`) con una gramática mínima: `int` (64 bits), `float`, `bool`, `string`, `T[]` y `map<T>` con claves de texto (`packages/practice/src/code/signature.ts`). A partir de ella, `compiled.ts` genera un programa con el código del estudiante primero (los números de línea de los errores coinciden con el editor) y un puente que lee los casos, aplica un tiempo máximo por caso, captura pánicos o excepciones y escribe el resultado. Solo usa la biblioteca estándar, porque la microVM no tiene red: en Rust incluye un lector JSON mínimo y en C# lectores tipados sin reflexión (las «file-based apps» desactivan la serialización por reflexión). La compilación tiene su propio presupuesto de tiempo (`COMPILE_BUDGET_MS`). En producción, el runner usa una imagen propia del Vercel Container Registry (`infra/sandbox-images/compiled`, variable `SANDBOX_IMAGE_COMPILED`). El botón «Probar» de estos lenguajes llama a la acción `runCode`, que ejecuta solo los tests visibles en el servidor, no califica ni consume el intento y tiene su propio límite (10 por minuto).
- **Consecuencia:** al importar, los datos del ejercicio (tests visibles, casos borde y número de generadores) se validan contra la firma, así que un error de autoría aparece en la importación y no como un fallo del estudiante. Sin la variable de la imagen, esos lenguajes responden con un mensaje claro y el resto de la plataforma no se ve afectado. Añadir otro lenguaje compilado es añadir su generador y su imagen, sin cambiar la calificación.

### D13. Ejecución de código en defensa en profundidad

- **Contexto:** el código del estudiante es código arbitrario. La microVM de Vercel Sandbox (efímera, sin red) es la frontera principal, pero su usuario por defecto (`ubuntu`) tiene sudo sin contraseña. Además, ese código se compila y ejecuta dentro de la misma VM que lee el resultado.
- **Decisión:** se aplican capas independientes. Cada una frena el ataque aunque otra falle.
  1. **VM efímera y sin red.** Hay una VM por ejecución, con `networkPolicy: 'deny-all'` fijo en el adaptador (`vercel-micro-vm.ts`; no es configurable) y vida máxima acotada. La VM no contiene secretos, y la referencia y el estudiante se ejecutan en VMs distintas.
  2. **Usuario sin privilegios.** `prepareCommand` (como root) hace lo siguiente:
     - crea `student`, que no está en sudoers;
     - le entrega `/tmp/one` con permisos 700;
     - comprueba que, tras el cambio de usuario, el proceso no es root ni puede usar sudo.

     Si algo falla, no se ejecuta nada: falla cerrado.

  3. **`setpriv --no-new-privs`.** Cada comando del estudiante, ya sea compilar o ejecutar, cambia a `student`, limpia sus grupos y activa `no_new_privs`, con lo que ningún binario setuid (sudo, su…) puede devolverle privilegios.
  4. **Límites duros (`ulimit`) que el proceso no puede subir.** Se fijan:
     - CPU;
     - tamaño de archivo: 256 MiB al compilar, 4 MiB al ejecutar y 1 MiB en intérpretes;
     - procesos e hilos: 512 / 256 / 128, contra las «fork bombs»;
     - volcados de núcleo desactivados;
     - memoria: `ulimit -v` de 1 GiB en Rust y Python, un tope duro del montón de 512 MiB en .NET (`DOTNET_GCHeapHardLimit`), `GOMEMLIMIT` en Go y `--max-old-space-size=512` en Node. En todos los casos la memoria total de la VM es el límite final.
  5. **Salida acotada dentro de la VM.** Se recortan los 64 KiB del compilador y los 4 MiB del resultado sin romper la tubería, así que un programa que imprime sin parar no llena la memoria del servidor.
  6. **Lectura como `student`.** `result.json` y `stderr.log` se leen con los permisos de `student`, así que un enlace simbólico hacia `/etc/shadow` no sirve para filtrar archivos del sistema.
  7. **Sin ejecución en tiempo de compilación.** En C# se rechazan las directivas `#:` de las «file-based apps», que podrían inyectar propiedades de MSBuild. Rust se compila con `rustc` suelto (sin build.rs ni crates externas) y Go se compila con cgo desactivado.
  8. **PATH mínimo y explícito** en la imagen compilada (`/usr/local/bin:/usr/bin:/bin`).

  El reloj (`AbortSignal`) corta el comando. Los casos ya escritos se conservan y los demás se marcan como interrumpidos.

- **Pruebas:** el runner depende del puerto `MicroVm` (`runners/micro-vm.ts`). En producción lo implementa Vercel; en las pruebas, un contenedor Docker sin red con la misma imagen (`runners/docker-micro-vm.ts`). `micro-vm.docker.test.ts` verifica de punta a punta:
  - que el código corre sin root, con `NoNewPrivs: 1`, sin sudo, sin acceso a `/etc/shadow` y sin red;
  - que una «fork bomb» se frena;
  - que escribir un archivo enorme se corta;
  - que se rechaza la memoria excesiva;
  - que el truco del enlace simbólico no funciona;
  - que el tiempo se corta por caso;
  - que se rechazan las directivas `#:`.

  Se activa con `ONE_SANDBOX_IMAGE`.

- **Verificación de contenido con Docker (`content:import --docker`):** al publicar, el ONE Check ejecuta la solución de referencia de cada práctica. Con `--docker`, Rust, Go y C# se ejecutan en la imagen de producción y los demás lenguajes, en la máquina (`runners/docker-runner.ts`). Así se publica desde un equipo sin compiladores y con las mismas versiones que en producción. Decisiones:
  - **De uno en uno.** Los contenedores de Docker comparten kernel, y `ulimit -u` cuenta los hilos por usuario en todo el kernel. Varios contenedores a la vez agotan juntos el límite de `student`, y .NET falla al arrancar. En Vercel no ocurre: cada ejecución tiene su propia microVM.
  - **Sin repetir.** La referencia y los casos son los mismos en español y en inglés, así que cada práctica se compila una sola vez.
  - **Falla antes de empezar.** Si Docker o la imagen no están disponibles, no se escribe nada en la base de datos.
  - **Solo para contenido del repositorio.** El código de los estudiantes se ejecuta siempre en Vercel Sandbox.

- **Consecuencia:** un ejercicio calificado tiene que ser ligero. Los laboratorios pesados (servidores, bases de datos, concurrencia, dependencias externas, red) se documentan en la Noción como «Práctica en tu máquina» (`docs/CONTENT_PRO_PLAN.md`, §6.2). El ejercicio de la plataforma se queda con el núcleo lógico.

## 3. Modelo de datos

```mermaid
erDiagram
  User ||--o{ Attempt : realiza
  User ||--o{ ConceptProgress : avanza
  User ||--o{ Enrollment : se_matricula
  User ||--o{ Certificate : obtiene
  Course ||--|{ Concept : contiene
  Concept ||--|| Practice : exige
  Practice ||--|| PracticeDraft : autoria
  Practice ||--o{ PracticeKey : clave_por_idioma
  Practice ||--o{ Attempt : se_intenta
  Course }o--o{ TaxonomyTerm : clasifica
  Course ||--o{ CourseRelation : relaciona
  Path ||--|{ PathCourse : ordena
  PathCourse }o--|| Course : incluye
  Specialization ||--|{ SpecializationPath : agrupa
  SpecializationPath }o--|| Path : incluye
  Certificate }o--o| Path : acredita
  Certificate }o--o| Specialization : acredita
  Course ||--o{ PublishedCourse : publica_por_idioma
  Concept ||--o{ PublishedConcept : publica_por_idioma
```

| Grupo                           | Modelos                                                                                                             | Notas                                                                                                                                                                                                             |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identidad                       | `User`, `Session`, `Account`, `Verification`                                                                        | Tablas de Better Auth. `User.role`: `LEARNER`, `EDITOR` o `ADMIN`                                                                                                                                                 |
| Taxonomía                       | `TaxonomyTerm`, `TaxonomyTermTranslation`                                                                           | Ramas, secciones, profesiones, industrias y tecnologías; `key` estable y slugs por idioma                                                                                                                         |
| Autoría                         | `Course`, `Concept`, `Practice`, `PracticeDraft`, `PracticeLocale`, `PracticeKey`, `ContentRevision`, `CourseEvent` | Borrador, historial de versiones y actividad editorial                                                                                                                                                            |
| Publicado                       | `PublishedCourse`, `PublishedConcept`, `SearchDocument`                                                             | Lectura rápida e índice de búsqueda (GIN de texto completo y trigramas)                                                                                                                                           |
| Aprendizaje                     | `Attempt`, `Enrollment`, `ConceptProgress`, `ActivityDay`                                                           | Intentos calificados, mejor nota por concepto y días ONE                                                                                                                                                          |
| Rutas                           | `Path`, `PathCourse`, `Specialization`, `SpecializationPath`                                                        | Secuencias de cursos y de rutas                                                                                                                                                                                   |
| Certificación                   | `Certificate`                                                                                                       | Código único, instantánea JSON, versión de reglas, revocación                                                                                                                                                     |
| Empresas                        | `Organization`, `ApiKey`                                                                                            | Acceso a la API REST y al MCP                                                                                                                                                                                     |
| Archivos                        | `Asset`                                                                                                             | Imágenes, PDF, Lottie, Rive y video (R2 y Cloudflare Stream)                                                                                                                                                      |
| Sitio y auditoría               | `SiteSetting`, `LegalOverride`, `AuditLog`                                                                          | Banner global, personalizaciones legales en Markdown y bitácora administrativa (migración `20261219170000_studio_admin`)                                                                                          |
| Retención, equipos y donaciones | `ReminderLog`, `ConceptFeedback`, `ConceptNote`, `OrganizationMember`, `OrganizationPathAssignment`, `Donation`     | Recordatorios 7 días ONE-E, feedback de conceptos, notas/marcadores, equipos gratuitos y donaciones voluntarias vía Stripe (migraciones `20261220063000_product_growth_suite` y `20261220075000_donations_model`) |
| Valoración de la plataforma     | `PlatformRating`                                                                                                    | 1–5 estrellas + comentario opcional, una por usuario (`userId` único), con idioma y origen (`RatingSource`) (migración `20261222164312_platform_rating`)                                                          |

Las migraciones están en `packages/db/prisma/migrations` y se aplican con `pnpm db:deploy`. Nunca se edita una migración ya aplicada.

### Etiquetas de caché del sitio (`site:*`)

Además de las etiquetas del catálogo (`catalog`, `course:<id>`, `graph`, `search`), las lecturas cacheadas de `apps/web/src/lib/site-content.ts` utilizan:

- `site:announcement` (`cacheLife('minutes')`): configuración del banner global en `SiteSetting` (`key = 'announcement'`). Se invalida al guardar desde Studio → **Sitio**.
- `site:legal` (`cacheLife('max')`): personalizaciones de `LegalOverride` (`PRIVACY` / `TERMS` × `es` / `en`). Al guardar o restaurar, se compilan con `compileNotion` (HTML saneado) y se invalida la etiqueta.

### Formato del paquete portable de curso

El esquema canónico vive en `packages/contracts/src/course-package.ts` (`CoursePackageSchema`) y es idéntico para exportación (`/api/studio/courses/[id]/export?format=yaml|json`) e importación (`/api/studio/import`): `key`, `level`, `terms[]`, `relations[]`, `translations.{es,en}` y `concepts[]` (cada uno con `key`, `minutes`, `translations.{es,en}`, `practice` y `practiceSource`). La plantilla de ejemplo descargable vive en `packages/content/src/course-package.ts` (`COURSE_PACKAGE_TEMPLATE_YAML`).

## 4. Convenciones del contenido

Estructura de un curso en `content/courses/<clave>/`:

```
course.yaml                 nivel, términos de taxonomía, relaciones y textos por idioma
01-concepto/es.md · en.md   frontmatter (title, slug, objective, minutes) + Noción en Markdown
01-concepto/practice.yaml   práctica: QUIZ, CODE o SIMULATION
```

Reglas que el ONE Check aplica o que conviene respetar:

| Regla                | Detalle                                                                                                                                                                                                                                                               |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conceptos y duración | 3–8 conceptos, ≤ 60 min por concepto, ≤ 360 min por curso                                                                                                                                                                                                             |
| Objetivo             | ≤ 160 caracteres y empieza por un verbo de acción (en inglés, de la lista `EN_ACTION_VERBS` de `objective.ts`)                                                                                                                                                        |
| Noción               | ≥ 40 palabras; con menos de 200 (sin contar código) hay aviso SEO                                                                                                                                                                                                     |
| SEO                  | Título 15–60 caracteres; resumen 70–160 caracteres                                                                                                                                                                                                                    |
| Relaciones           | `PREREQUISITE` se declara en el curso que **es** prerrequisito (`from` habilita a `to`); también `NEXT` y `RELATED`. `content-relations.test.ts` detecta los invertidos                                                                                               |
| Quiz numérico        | Las expresiones se validan con todas las variables en 1,5: protege las restas en divisores con `max(…, 1)`                                                                                                                                                            |
| Simulación           | La nota es la del **final** alcanzado (aprueba con 0,7): las malas decisiones deben llevar a finales con nota baja                                                                                                                                                    |
| YAML                 | Los textos con `: ` van entre comillas                                                                                                                                                                                                                                |
| Finales de línea     | LF (`.gitattributes` con `eol=lf`)                                                                                                                                                                                                                                    |
| Claves               | Las `key` de cursos, rutas y especializaciones no se renombran: los certificados las referencian                                                                                                                                                                      |
| Datasets SQL         | Las tablas se insertan según las claves foráneas del `schema` (primero las referenciadas), no según el orden del YAML: la práctica se guarda como `jsonb` y Postgres reordena las claves de los objetos                                                               |
| Orden de claves      | El resultado de un ejercicio de código no puede depender del orden de las claves de un objeto: `jsonb` las reordena (por longitud y luego por bytes, así `dark` queda antes que `light`). Ordena en la solución de referencia y dilo en el enunciado, o usa una lista |

### Importación y rendimiento

`pnpm content:import` escribe contra la base que indique `DATABASE_URL`. Contra una base remota (Neon) el costo dominante es la latencia de red de cada consulta, no el volumen de datos. Por eso la importación es **incremental** y **concurrente**.

**Incremental.** Antes de escribir, `courseSyncState` (`packages/db/src/services/authoring.ts`) compara cada curso de `content/` con su borrador en la base. Un curso se salta (ni se reescribe ni se republica) solo si se cumplen las tres condiciones:

1. Su borrador es idéntico al contenido: textos, términos, conceptos y prácticas. Las prácticas se comparan con las claves ordenadas, porque `jsonb` no conserva el orden.
2. Está `PUBLISHED`.
3. No tiene cambios del borrador posteriores a esa publicación (`hasUnpublishedChanges`). Así, un curso cuya última publicación fue RECHAZADA se vuelve a intentar aunque su contenido no haya cambiado.

Las relaciones entre cursos se comparan aparte: si solo cambian ellas, se reescriben sin republicar el curso. Usa `--force` para reprocesar todos los cursos cuando cambie la plataforma y no el contenido (cómo se compilan las Nociones, las reglas del ONE Check o el calificador).

**Concurrente.** Los cursos, los nodos de taxonomía, las rutas, las especializaciones y el índice de búsqueda se escriben en paralelo, limitados al pool de conexiones:

- Por defecto se procesan `DB_POOL_MAX − 1` cursos a la vez (4 con el pool por defecto de 5); la conexión restante queda libre para consultas sueltas.
- `--concurrency=N` lo reduce (`--concurrency=1` vuelve al modo secuencial, útil para depurar). Para subirlo, aumenta `DB_POOL_MAX` solo en la ejecución de la CLI.
- Los resultados del ONE Check se imprimen a medida que termina cada curso, así que su orden puede variar entre ejecuciones.
- Para corregir un único curso usa `--only=<curso>`.

### Transferencia de la base de datos

Neon limita los datos que salen de la base (5 GB al mes en el plan gratuito) y suspende el proyecto al agotarlos (`SQLSTATE 53000`). Un build prerenderiza unas 2 000 páginas, así que una consulta pesada repetida por página se multiplica. Reglas que mantienen bajo el consumo:

- **Lecturas compartidas.** `createCatalog(db, shared)` acepta tres lecturas que recorren el catálogo entero (`cards`, `terms` y `graph`). `apps/web/src/lib/data.ts` le pasa versiones con `'use cache'`, de modo que cada proceso las descarga una vez y no una vez por página. Comparten las etiquetas `catalog` y `graph` con quienes las consumen, y publicar las invalida juntas.
- **Sin `data` en los listados.** `PublishedConcept.data` contiene la Noción compilada (unos 50 KB por fila). El sitemap y `llms.txt` leen solo columnas y extraen los videos dentro de PostgreSQL.
- **Medido el 26-12-2026** con 72 cursos y 856 conceptos publicados (es + en): el build pasó de 406 MB a 70 MB. Unos 43 MB son el contenido de cada concepto, que crece con el catálogo.
- **Builds omitidos.** `ignoreCommand` (`apps/web/vercel.json`) cancela el despliegue si, desde el último despliegue **exitoso** de la rama (`VERCEL_GIT_PREVIOUS_SHA`), solo cambiaron `tools/`, `docs/` o `content/`. El build no lee `content/`: los cursos se publican con `pnpm content:import`, que también invalida la caché del sitio. No compara con el commit anterior porque, tras un despliegue fallido, se perderían cambios de la app. Compila siempre que haya duda: primer despliegue de una rama, _redeploy_ del mismo commit o SHA fuera del clon parcial de Vercel (10 commits). Los builds omitidos aparecen como `CANCELED` y siguen contando para el límite de despliegues de Vercel, pero no leen la base de datos.

## 5. Calidad

| Comprobación                                                    | Comando                                                                                                                                                         |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tipos                                                           | `pnpm typecheck`                                                                                                                                                |
| Lint                                                            | `pnpm lint`                                                                                                                                                     |
| Pruebas unitarias e integración (requieren la base local)       | `pnpm test`                                                                                                                                                     |
| Auditoría de dependencias                                       | `pnpm audit --audit-level=high` (obligatoria en CI; overrides en `pnpm-workspace.yaml`)                                                                         |
| Pruebas unitarias web                                           | `pnpm --filter @one/web test` (Vitest en `apps/web/src`, incluida en CI)                                                                                        |
| Prácticas de código de `content/`                               | `pnpm --filter @one/web test content-practices` (sin base de datos; aplica el orden de claves de `jsonb` y ejecuta cada solución de referencia; incluida en CI) |
| e2e (Playwright desktop y móvil contra `pnpm dev`, con Mailpit) | `pnpm test:e2e`                                                                                                                                                 |
| Formato                                                         | `pnpm format:check` (activo en CI; excluye `content/` y activos binarios en `.prettierignore`)                                                                  |

> **Atención:** `packages/db/vitest.config.ts`, el CLI y `apps/web/next.config.ts` cargan el `.env` de la raíz. Las pruebas de `@one/db` están protegidas: `packages/db/src/test-database-guard.ts` detiene la corrida completa, antes de abrir ninguna conexión, si `DATABASE_URL` no apunta a `localhost`, `127.0.0.1`, `::1` o un socket Unix (también revisa el parámetro `?host=`). No hay variable para saltarse la guarda. Sin `DATABASE_URL`, las pruebas de integración se omiten. El CLI y la web **no** tienen esta guarda. Antes de ejecutar `pnpm --filter @one/db test` (o el CLI) en local, fija la base local en la propia terminal, que tiene prioridad sobre el archivo: `DATABASE_URL="postgresql://one:one@localhost:5440/onecourse" NEXT_PUBLIC_SITE_URL="" REVALIDATE_SECRET="" pnpm --filter @one/db test`.

Los helpers de prueba que simulan evidencia o clonan cursos viven en `packages/db/src/testing.ts` y se importan como `@one/db/testing`; nunca desde el código de la aplicación.

## 6. Guía de escalabilidad

| Presión                           | Primera respuesta                                               | Siguiente paso                                                                                            |
| --------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Más visitas al catálogo           | Ya cacheado con `cacheLife('max')` e invalidación por etiquetas | CDN de Vercel; caché remota (`'use cache: remote'`) si se necesitan entradas compartidas entre instancias |
| Más intentos de práctica          | Índices por `userId` y `conceptId`; el calificador es puro      | Cola para la ejecución de código y más concurrencia en Vercel Sandbox                                     |
| Catálogo grande (miles de cursos) | Búsqueda con índices GIN (≈ 54 ms con 20 000 documentos)        | Motor de búsqueda dedicado si se necesitan facetas complejas                                              |
| Conexiones a PostgreSQL           | URL con _pooler_ (`DATABASE_URL`) y `DB_POOL_MAX`               | Réplicas de lectura para el modelo publicado                                                              |
| Abuso o picos de tráfico          | Límites de Upstash por IP y por API key                         | Reglas del firewall de Vercel                                                                             |
| Nuevos idiomas                    | `LOCALES` en `@one/core` y mensajes en `apps/web/src/i18n`      | El ONE Check exige que cada curso tenga todos los idiomas publicados                                      |
