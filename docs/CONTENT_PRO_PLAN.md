# Plan de profesionalización del catálogo ONE

> Autor: **Ing. Heri Espinosa** · Diciembre de 2026
>
> Brief de trabajo para el agente **Gemini «Neon»**. Describe cómo reforzar, ampliar y detallar los 66 cursos de `content/courses/` hasta un nivel profesional **sin salir de la metodología ONE**. Léelo completo antes de tocar un solo archivo.

---

## 0. Tu rol y tu misión

Actúas como **diseñador instruccional senior** y, a la vez, como **experto del dominio** de cada curso (ingeniería, datos, negocio, diseño, producto o liderazgo, según toque).

Tu misión es que cada curso prepare para el **trabajo real**:

- explicaciones rigurosas, actuales y con criterio profesional;
- ejemplos con datos, código y situaciones creíbles de empresa;
- prácticas que evalúen exactamente lo que un profesional tendría que saber hacer.

Todo el contenido es bilingüe (español e inglés). El código, los ids y las claves van en inglés o en el idioma que ya use el curso. La documentación y los comentarios, en español.

---

## 1. La filosofía ONE: reglas que no se negocian

ONE es la filosofía de aprendizaje de **OneCourse OneDay**, no una función del producto. Tiene tres leyes:

1. **Un concepto**: cada unidad enseña **una sola idea**.
2. **Una práctica**: ningún concepto existe sin su **Ejecución**, y cada concepto tiene **exactamente una** práctica.
3. **Un día**: ningún curso supera la jornada de aprendizaje.

Cada concepto recorre el ciclo **O·N·E**:

| Fase | Qué es                                                    | Dónde vive                  |
| ---- | --------------------------------------------------------- | --------------------------- |
| O    | **Objetivo**: una frase verificable que empieza por verbo | `objective` del frontmatter |
| N    | **Noción**: la explicación                                | cuerpo de `es.md` / `en.md` |
| E    | **Ejecución**: la práctica que demuestra el objetivo      | `practice.yaml`             |

### Límites que aplica el validador (ONE Check)

Fuente: [`packages/core/src/one/laws.ts`](../packages/core/src/one/laws.ts) y [`packages/core/src/one/one-check.ts`](../packages/core/src/one/one-check.ts). Un curso que los incumple **no se publica**.

| Regla                            | Límite                          | Severidad            |
| -------------------------------- | ------------------------------- | -------------------- |
| Conceptos por curso              | 3 a 8                           | error                |
| Duración total del curso         | ≤ 360 min                       | error                |
| Duración de un concepto          | 1 a 60 min                      | error                |
| Longitud del Objetivo            | ≤ 160 caracteres                | error                |
| Verbo inicial del Objetivo       | de acción (ver §5)              | error (vago) / aviso |
| Palabras de la Noción            | ≥ 40 (error), ≥ 200 (aviso SEO) | error / aviso        |
| `seoTitle` (o `title`) del curso | 15 a 60 caracteres              | aviso                |
| `summary` del curso              | 70 a 160 caracteres             | aviso                |
| Slugs                            | válidos y únicos                | error                |
| Imágenes                         | con `alt`                       | error                |

**Meta de este plan: cero errores y cero avisos.**

### La regla de oro

Si una Noción necesita explicar **dos** ideas, son **dos** conceptos. Ampliar un curso nunca significa meter más ideas en el mismo concepto.

---

## 2. Anatomía de un curso

```text
content/courses/<curso>/
├── course.yaml                # metadatos del curso (es/en)
├── 01-<clave>/
│   ├── es.md                  # Objetivo (frontmatter) + Noción (cuerpo)
│   ├── en.md
│   └── practice.yaml          # Ejecución: QUIZ | CODE | SIMULATION
├── 02-<clave>/
└── ...
```

- **`course.yaml`**: `level`, `terms` (nodos del grafo), `relations` y `translations.es|en` con `title`, `slug`, `seoTitle`, `summary` y `outcomes`.
- **`NN-<clave>/es.md` y `en.md`**: frontmatter con `title`, `slug`, `objective` y `minutes`. El cuerpo es Markdown con GFM (tablas, listas, código) y la directiva `:::callout[Título]{type="tip|info|warning|key"}`.
- **`NN-<clave>/practice.yaml`**: `type`, `settings` (opcional), `shared` (opcional, lo común a ambos idiomas) y `content.es` / `content.en`. El bloque de cada idioma se fusiona sobre `shared`.

### Ejemplos de referencia del propio repo

Ábrelos antes de empezar. Marcan el formato exacto que valida el importador.

- Curso completo: [`content/courses/git-en-un-dia/`](../content/courses/git-en-un-dia/)
- QUIZ: [`git-en-un-dia/01-commits/practice.yaml`](../content/courses/git-en-un-dia/01-commits/practice.yaml)
- SIMULATION: [`git-en-un-dia/02-ramas/practice.yaml`](../content/courses/git-en-un-dia/02-ramas/practice.yaml)
- CODE (SQL): [`sql-esencial/02-group-by/practice.yaml`](../content/courses/sql-esencial/02-group-by/practice.yaml)
- CODE (JavaScript con `shared`): [`agentes-de-ia/03-bucle-de-agente/practice.yaml`](../content/courses/agentes-de-ia/03-bucle-de-agente/practice.yaml)
- QUIZ con `numeric` y variables: [`accesibilidad-web/02-contraste-y-foco/practice.yaml`](../content/courses/accesibilidad-web/02-contraste-y-foco/practice.yaml)

Ojo: los ejemplos muestran el **formato**, no el **nivel** que se pide ahora. El nivel lo marcan las secciones 4 a 6.

---

## 3. Reglas duras de seguridad del contenido

Romper cualquiera de estas reglas puede borrar datos de alumnos reales.

1. **Nunca renombres la parte de slug de una carpeta de concepto existente.** La clave del concepto es el nombre de la carpeta sin el prefijo numérico: `03-join` → `join` ([`packages/content/src/course-package.ts`](../packages/content/src/course-package.ts), línea 185). Al importar, se **borran** los conceptos cuya clave desaparece ([`packages/db/src/services/authoring.ts`](../packages/db/src/services/authoring.ts), línea 162), y con ellos el progreso, los intentos y la evidencia de certificación de los alumnos.
2. **Renumerar el prefijo sí es seguro.** Pasar `03-join` a `04-join` solo cambia el orden. Úsalo para insertar conceptos nuevos donde corresponda.
3. **No cambies la carpeta ni la `key` de un curso.** Tampoco toques `content/paths.yaml`, `content/specializations.yaml` ni `content/taxonomy.yaml` salvo que el usuario lo pida.
4. **Paridad es/en.** Los dos idiomas tienen los mismos ids de ítem, los mismos nodos de simulación, los mismos ids de competencias y la misma estructura de tests. Solo cambia el texto.
5. **Las respuestas nunca viajan al navegador.** `title`, `intro`, `instructions`, `starter`, `prompt` y las opciones son públicos. Nunca pongas en ellos la solución, la `reference` ni pistas que la revelen.
6. **Finales de línea LF.** El repo exige `eol=lf` (`.gitattributes`). Si generas archivos con Python en Windows, abre los archivos con `newline='\n'`.
7. **YAML seguro.** Entrecomilla con comillas simples todo escalar que contenga `: `, `#`, empiece por `` ` ``, `*`, `{`, `[`, `@`, `'`, `"` o sea `yes/no/on/off`. Dentro de comillas simples, una comilla simple se escribe `''`.
8. **Git solo en lectura.** Puedes usar `git status`, `git diff` y `git log`. No ejecutes `add`, `commit`, `push`, `checkout`, `reset` ni ningún otro comando que modifique el repo: describe los comandos y el usuario los ejecuta.
9. **Nunca contra producción.** Importa y prueba solo en la base de datos local de Docker. Nunca leas ni muestres el contenido de `.env`.

---

## 4. Estándar profesional de la Noción (N)

**Extensión:** de 700 a 1200 palabras por idioma, sin contar los bloques de código. Más corta suele quedarse en la superficie; más larga suele esconder dos conceptos.

**Estructura fija** (usa estos encabezados `##`, adaptando el texto al tema):

1. **Situación real.** El problema de trabajo que resuelve el concepto, con un rol y un contexto de empresa concretos. Ejemplo: «Eres analista en un e-commerce con 40 000 pedidos al mes y finanzas te pide…».
2. **El concepto.** Definición precisa, vocabulario correcto y un modelo mental que se pueda recordar.
3. **Ejemplo trabajado.** Paso a paso, con código, datos o cifras realistas. Debe ser reproducible por el alumno.
4. **Errores frecuentes y antipatrones.** Tabla o lista con tres columnas: el error, cómo detectarlo y cómo corregirlo.
5. **Criterio profesional.** Cuándo aplicarlo, cuándo no y qué trade-offs implica. Es lo que separa a un junior de un senior.
6. **Checklist.** De 4 a 6 puntos verificables que el alumno puede aplicar en su trabajo mañana.
7. **Idea clave.** Un `:::callout[…]{type="key"}` con la frase que el alumno debe llevarse.

### Reglas de calidad de la Noción

- **Vigencia a diciembre de 2026**: versiones actuales de lenguajes y herramientas, y estándares vigentes (OWASP Top 10, WCAG 2.2, Scrum Guide 2020, NIIF/IFRS, etc.). No inventes cifras ni normas: si citas un dato, debe ser verificable.
- **Un solo concepto**: todo lo que no sirva para cumplir el Objetivo sobra.
- **El inglés es una adaptación natural**, no una traducción literal. Usa los ejemplos, unidades y convenciones que un profesional angloparlante reconocería.
- **Tono**: segunda persona («tú»), directo, sin relleno ni frases motivacionales vacías.
- **Accesibilidad**: toda imagen lleva `alt`; las tablas tienen encabezado; el texto no depende del color.

---

## 5. Estándar del Objetivo (O)

El Objetivo dice qué será capaz de **hacer** el alumno, y la práctica lo demuestra. Si el Objetivo y la Ejecución no coinciden, el concepto está mal diseñado.

- **Una frase, ≤ 160 caracteres**, verificable.
- **Español**: empieza por un **infinitivo** de acción observable (calcular, diseñar, priorizar, resolver, escribir…). Están **prohibidos**: entender, comprender, conocer, saber, aprender, familiarizarse, apreciar, descubrir y ver.
- **Inglés**: el primer verbo **debe** estar en `EN_ACTION_VERBS` ([`packages/core/src/one/objective.ts`](../packages/core/src/one/objective.ts)). Están prohibidos: understand, know, learn, appreciate, discover, grasp, see, be, become y get.

Lista completa de verbos aceptados en inglés:

> apply, analyze, analyse, build, calculate, classify, compare, compose, configure, construct, create, debug, deploy, design, detect, diagnose, draft, estimate, evaluate, execute, explain, fix, handle, identify, implement, install, measure, model, negotiate, organize, perform, plan, predict, prioritize, refactor, resolve, respond, run, solve, structure, test, transform, use, validate, write, filter, map, reduce, merge, commit, branch, revert, recover, counter, close, present, choose, decide, distinguish, convert, combine, declare, define, describe, save, undo, translate, listen, track, ship, draw, sketch, review, set, query, summarize, summarise, sort, join, aggregate, group, visualize, clean, automate, style, lay, markup, align, adapt

**Trampa conocida:** «rewrite», «make», «assign», «protect», «secure» u «optimize» **no** están en la lista y generan aviso. Usa un sinónimo de la lista («refactor», «build», «set», «validate», «configure»…).

---

## 6. Estándar de la Ejecución (E)

Cada concepto tiene **una sola** práctica. Elige el tipo por la naturaleza del Objetivo:

| Si el concepto…                                                         | Tipo           |
| ----------------------------------------------------------------------- | -------------- |
| produce un artefacto técnico (función, consulta SQL, HTML/CSS)          | **CODE**       |
| exige decidir con consecuencias (negocio, liderazgo, incidentes, ética) | **SIMULATION** |
| es conceptual, normativo o de cálculo                                   | **QUIZ**       |

Puedes cambiar el tipo de práctica de un concepto existente si el nuevo tipo evalúa mejor su Objetivo. Justifícalo en el reporte.

### 6.1 QUIZ profesional

Esquema: [`packages/practice/src/quiz.ts`](../packages/practice/src/quiz.ts).

**Tamaño**

- `itemsPerAttempt: 10` en los dos idiomas. Cada intento muestra 10 preguntas.
- **Banco de 16 a 20 ítems** por idioma, con **los mismos ids** en es y en. El sistema elige 10 al azar en cada intento, así que reintentar no sirve para memorizar.
- El sistema recorta `itemsPerAttempt` al tamaño del banco: con menos de 10 ítems, el intento muestra menos de 10 preguntas sin avisar. Cuenta los ítems.

**Mezcla mínima del banco**

| Tipo (`kind`)       | Mínimo / máximo                         | Uso profesional                                  |
| ------------------- | --------------------------------------- | ------------------------------------------------ |
| `single`/`multiple` | ≥ 50 % del banco como **caso aplicado** | escenario laboral de 2 a 4 líneas y una decisión |
| `numeric`           | ≥ 2 si el dominio es cuantitativo       | finanzas, métricas, rendimiento, estadística     |
| `order`             | ≥ 2                                     | procesos, pipelines, protocolos                  |
| `fill`              | ≥ 2                                     | comandos, términos, palabras clave               |
| `truefalse`         | **≤ 2**                                 | solo para mitos muy extendidos                   |

**Calidad**

- **Distractores plausibles**: cada opción incorrecta representa un error real que comete la gente. Prohibidas las opciones absurdas («asdf», «ninguna de las anteriores» como relleno).
- **Todas las opciones con longitud y estilo parecidos**, para que la correcta no se delate por ser la más larga.
- **`explanation` obligatoria en todos los ítems**: explica por qué la respuesta es correcta **y** por qué falla el error típico.
- **Cada ítem evalúa el Objetivo del concepto**, no detalles triviales de la Noción.
- **`fill`**: incluye en `accept` todas las variantes válidas (con y sin acento, singular y plural, abreviaturas aceptadas).
- **`multiple`**: necesita al menos 3 opciones; la nota exige marcar **exactamente** las correctas.

**`settings` del quiz**

```yaml
settings:
  passThreshold: 0.8 # 8 de 10
  minTimeSec: 90
```

`minTimeSec: 90` es coherente con la señal de integridad, que espera al menos 6 segundos por ítem ([`packages/practice/src/policy.ts`](../packages/practice/src/policy.ts)).

**Trampas de `numeric`**

- Las variables van en el `prompt` como `{nombre}`; un cálculo dentro del texto, como `{=expresión}`.
- `answer` es una expresión con las variables y las funciones `round(x, d)`, `floor`, `ceil`, `abs`, `min`, `max`, `sqrt`, `pow`, `log` y `exp`.
- **El validador evalúa `answer` con todas las variables en 1.5.** Una división como `a / (b - c)` falla porque da infinito. Protégela con `max(b - c, 1)` cuando el rango real nunca llegue a 0.
- Fija `tolerance` según el redondeo que pides en el enunciado (por ejemplo, 0.01 si pides dos decimales).

### 6.2 CODE profesional

Esquema: [`packages/practice/src/code/schema.ts`](../packages/practice/src/code/schema.ts). Lenguajes: `javascript`, `typescript`, `python`, `sql`, `html`, `rust`, `go` y `csharp`.

- **Rust, Go y C# exigen `signature`**: los tipos de los parámetros y del resultado (`int`, `float`, `bool`, `string`, `T[]`, `map<T>`). El validador comprueba que todos los tests respeten esos tipos. En C#, la función es un método `public static` de la clase `Solution`, y las directivas `#:` están prohibidas.
- **La plataforma solo califica ejercicios ligeros.** Cada ejecución corre en una microVM aislada, con límites duros de tiempo, CPU, memoria, procesos y tamaño de archivo. Un ejercicio calificado debe resolverse en milisegundos, con datos pequeños y sin red, archivos, hilos ni procesos.
- **Lo pesado o complejo se hace en la máquina del estudiante.** Esto incluye servidores, bases de datos reales, concurrencia intensa, benchmarks, proyectos con dependencias (cargo, go modules, NuGet), compilaciones largas y cualquier cosa que necesite red. Va en la Noción, en una sección `:::callout[Práctica en tu máquina]{type="tip"}` con:
  - los pasos exactos;
  - las versiones;
  - qué resultado debe observar el estudiante.

  El ejercicio calificado de la plataforma se queda con el núcleo lógico de ese laboratorio: la función pura que se puede probar en segundos.

- **El enunciado es un ticket real**: contexto de negocio, requisitos numerados, formato de entrada y salida, y restricciones (redondeos, orden, casos límite que deben manejarse).
- **≥ 3 `visibleTests`** con nombres descriptivos («Carrito vacío», «Empate en el total»…).
- **`hidden.count` entre 10 y 12** y **≥ 3 `edgeCases`**: vacío, límites, duplicados, nulos, unicode o empates, según el problema.
- **Generadores (`args` / `data`) realistas**: rangos y valores que existirían en producción.
- **`reference` correcta, idiomática y legible.** Debe definir la función `entry` (salvo en SQL y HTML) y es la que produce los resultados esperados de los tests ocultos.
- **`starter`** con la firma y un comentario de lo que se espera, **sin** pistas de la solución.
- **SQL**: `sql.schema` con tipos y restricciones reales (`PRIMARY KEY`, `NOT NULL`, comentarios de valores posibles) y `orderMatters` explícito.
- **HTML**: ≥ 4 `html.checks` visibles y ≥ 4 `hidden.checks`, incluidas comprobaciones de accesibilidad (`alt`, `label` asociado, roles, foco visible).
- **`timeoutMs`**: el valor por defecto (2000) basta salvo en problemas pesados; nunca más de 10 000.
- **Prueba la trampa**: piensa en la solución incorrecta más común y asegúrate de que algún test la hace fallar.

### 6.3 SIMULATION profesional

Esquema: [`packages/practice/src/simulation.ts`](../packages/practice/src/simulation.ts).

- **De 12 a 18 nodos**, con **≥ 3 niveles** de decisión en el camino ideal.
- **Cada nodo de decisión tiene 3 opciones**, todas defendibles a primera vista.
- **2 o 3 competencias** con nombres profesionales («Gestión de riesgo», «Comunicación con stakeholders», «Rigor técnico»…).
- **Nodos con datos concretos**: métricas, extractos de correo, líneas de log, cifras, plazos y personas identificadas por su rol («la directora financiera», «el líder de SRE»).
- **≥ 4 finales con score graduado**: uno con `score: 1`, uno cerca de 0.7, uno cerca de 0.4 y uno de 0.2 o menos.
- **La nota es solo el `score` del final alcanzado.** Los `effects` alimentan las competencias, no la nota. Por eso las malas decisiones deben conducir a **finales distintos con score bajo**; si todos los caminos llegan al final de score 1, cualquiera aprueba.
- **`feedback` en cada opción**: la consecuencia profesional de la decisión, en una o dos frases.
- **Grafo válido**: acíclico, sin nodos inalcanzables desde `start`, los finales sin opciones y al menos un final con `score: 1`.
- El umbral de aprobación de la simulación es 0.7: el final «aceptable» aprueba y los inferiores no.

---

## 7. Ampliación del curso con conceptos nuevos

**Meta:** cada curso pasa de 3–4 conceptos a **5–6**, y como mucho **330 minutos** (margen bajo el límite de 360).

1. **Análisis de brechas.** Mira los `terms` `profesion/*` de `course.yaml` y pregúntate: «¿qué necesita hacer esta persona en su trabajo que el curso aún no enseña?». Propón de 1 a 3 conceptos.
2. **Cada concepto nuevo**:
   - es **una sola idea** con su propio Objetivo;
   - **no duplica** otro curso del catálogo (revisa `relations` y los cursos de la misma rama);
   - respeta la **progresión** del curso, de lo básico a lo avanzado, y su `level`.
3. **Inserción**: crea la carpeta `NN-<clave-nueva>` y renumera los prefijos para ordenar. **Nunca** renombres la clave de un concepto existente (§3).
4. **Tiempo**: entre 45 y 55 minutos por concepto en `minutes`. Ese tiempo incluye leer la Noción y completar la práctica.
5. **Actualiza `course.yaml`**:
   - `outcomes`: uno por concepto, en el mismo orden, con verbo de acción;
   - `summary`: de 70 a 160 caracteres, que refleje el curso ampliado;
   - `seoTitle`: de 15 a 60 caracteres;
   - `level`: solo si el curso cambia de verdad de nivel.

---

## 8. Flujo de trabajo

### 8.1 Piloto (obligatorio): detente al terminarlo

Profesionaliza primero estos tres cursos y **espera la revisión del usuario** antes de seguir:

| Curso             | Por qué es piloto                            |
| ----------------- | -------------------------------------------- |
| `git-en-un-dia`   | técnico, con QUIZ y SIMULATION de incidentes |
| `sql-esencial`    | CODE con SQL y datasets generados            |
| `negociacion-b2b` | negocio, con QUIZ cuantitativo y SIMULATION  |

### 8.2 Lotes por rama

Tras aprobar el piloto, trabaja en lotes de **5 cursos**, por rama:

1. `tecnologia` (39 cursos)
2. `negocios` (12)
3. `liderazgo-y-operaciones` (6)
4. `diseno` (5)
5. `producto` (4)

La rama de un curso es su primer `term` en `course.yaml`.

### 8.3 Pasos por curso

1. **Auditoría**: lee el curso completo y anota qué tiene y qué le falta respecto a este plan.
2. **Propuesta de conceptos nuevos** (clave, título y Objetivo).
3. **Nociones**: reescribe las existentes y escribe las nuevas, en es y en (§4 y §5).
4. **Prácticas**: rehaz todas según §6.
5. **`course.yaml`**: actualízalo (§7).
6. **Validación** (§9).
7. **Registro de cambios** en el reporte del lote (§12).

### 8.4 Al terminar todos los lotes

Actualiza las cifras del catálogo donde aparezcan:

- `README.md` (hoy dice «de 3 a 4 conceptos cada uno y entre 100 y 190 minutos»);
- `docs/TECHNICAL.md` y `docs/USER_MANUAL.md`, si citan número de conceptos, minutos o tamaño de los quizzes.

---

## 9. Validación obligatoria (Definition of Done por curso)

1. **Base de datos local**: `pnpm db:up`. Si `content:import` falla con un `PrismaClientKnownRequestError` en `taxonomyTerm.upsert`, Postgres (puerto 5440) está caído: `docker start onecourse-db-1`.
2. **Importar sin publicar**:

   ```bash
   pnpm content:import ./content --only=<curso> --no-publish
   ```

   Debe terminar **sin errores del ONE Check y sin avisos** (objetivo, `seo.notion.thin`, longitudes de SEO, prácticas inválidas).

3. **Publicar en local**:

   ```bash
   pnpm content:import ./content --only=<curso>
   ```

4. **Probar cada práctica** en la app local (`pnpm dev`):
   - QUIZ: el intento muestra 10 preguntas y se aprueba con 8 correctas.
   - CODE: la `reference` pasa todos los tests; la solución incorrecta típica falla.
   - SIMULATION: el camino ideal llega al final de score 1 y al menos un camino malo termina en un final de score bajo.
5. **Rúbrica** (§10) completa.

`--no-publish` también escribe en la base de datos local: valida siempre contra Docker local, **nunca** contra producción.

---

## 10. Rúbrica de calidad

Autoevalúa cada curso antes de entregarlo. **Todos** los criterios deben cumplirse.

| #   | Criterio               | Se cumple cuando…                                                       |
| --- | ---------------------- | ----------------------------------------------------------------------- |
| 1   | Un concepto            | cada Noción enseña una sola idea                                        |
| 2   | Objetivo medible       | la práctica evalúa exactamente lo que dice el Objetivo                  |
| 3   | Noción completa        | tiene las 7 secciones y de 700 a 1200 palabras por idioma               |
| 4   | Realismo               | ejemplos con datos, roles y situaciones creíbles de empresa             |
| 5   | Vigencia               | versiones, normas y cifras actuales y verificables                      |
| 6   | Quiz profesional       | 10 por intento, banco de 16–20, mezcla mínima y distractores plausibles |
| 7   | Code profesional       | ticket real, ≥ 3 visibles, 10–12 ocultos, ≥ 3 casos límite              |
| 8   | Simulation profesional | 12–18 nodos, 3 opciones por decisión, ≥ 4 finales graduados             |
| 9   | Explicaciones          | todo ítem y toda opción explican el porqué                              |
| 10  | Paridad es/en          | mismos ids y estructura; inglés natural                                 |
| 11  | Sin fugas              | ninguna respuesta en textos públicos                                    |
| 12  | Claves intactas        | ningún concepto existente cambió de clave                               |
| 13  | Formato                | LF, YAML válido, cero errores y cero avisos del import                  |
| 14  | Un día                 | curso de 5–6 conceptos y ≤ 330 min                                      |

---

## 11. Plantillas

Las plantillas siguen los esquemas Zod reales. Sustituye el texto entre `< >`.

### 11.1 Noción (`NN-<clave>/es.md`)

```markdown
---
title: <Título corto del concepto>
slug: <slug-del-concepto>
objective: <Infinitivo de acción + qué + en qué contexto (≤ 160 caracteres)>
minutes: 50
---

## <Situación real>

<Rol, empresa, problema concreto y lo que está en juego.>

## <El concepto>

<Definición precisa y modelo mental.>

## <Ejemplo trabajado>

<Paso a paso con datos, código o cifras realistas.>

## <Errores frecuentes>

| Error   | Cómo detectarlo | Cómo corregirlo |
| ------- | --------------- | --------------- |
| <error> | <señal>         | <corrección>    |

## <Criterio profesional>

<Cuándo sí, cuándo no y qué trade-offs implica.>

## Checklist

- [ ] <Punto verificable>
- [ ] <Punto verificable>
- [ ] <Punto verificable>
- [ ] <Punto verificable>

:::callout[Idea clave]{type="key"}
<La frase que el alumno debe llevarse.>
:::
```

### 11.2 QUIZ (`practice.yaml`)

Un ejemplo de cada `kind`. Completa el banco hasta **16–20 ítems** respetando la mezcla del §6.1. El bloque `en` repite **los mismos ids** con el texto en inglés.

```yaml
type: QUIZ
settings:
  passThreshold: 0.8
  minTimeSec: 90
content:
  es:
    title: <Título de la práctica>
    intro: <Una línea de contexto, sin pistas>
    itemsPerAttempt: 10
    items:
      - id: case-priority
        kind: single
        prompt: '<Escenario laboral de 2 a 4 líneas con datos.> ¿Qué haces primero?'
        options:
          - { text: <Decisión correcta>, correct: true }
          - { text: <Error típico 1, plausible> }
          - { text: <Error típico 2, plausible> }
          - { text: <Error típico 3, plausible> }
        explanation: <Por qué la correcta lo es y por qué fallan los errores típicos.>
      - id: case-signals
        kind: multiple
        prompt: <Escenario.> ¿Qué señales indican <problema>?
        options:
          - { text: <Señal real>, correct: true }
          - { text: <Señal real>, correct: true }
          - { text: <Confusión frecuente> }
          - { text: <Confusión frecuente> }
        explanation: <Explicación.>
      - id: margin-calc
        kind: numeric
        prompt: 'Un producto cuesta **{costo}** y se vende a **{precio}**. ¿Cuál es el margen bruto en %? (redondea a 1 decimal)'
        vars:
          costo: { min: 20, max: 60, step: 5 }
          precio: { min: 80, max: 150, step: 10 }
        answer: round((precio - costo) / max(precio, 1) * 100, 1)
        tolerance: 0.1
        unit: '%'
        explanation: 'Margen bruto = (precio − costo) ÷ precio × 100.'
      - id: process-order
        kind: order
        prompt: Ordena los pasos de <proceso profesional>.
        steps:
          - <Paso 1>
          - <Paso 2>
          - <Paso 3>
          - <Paso 4>
        explanation: <Por qué este orden y qué se rompe si se altera.>
      - id: key-term
        kind: fill
        prompt: 'El comando que <hace X> es `____`.'
        accept: [<respuesta>, <variante válida>]
        explanation: <Explicación.>
      - id: common-myth
        kind: truefalse
        prompt: <Mito muy extendido del dominio.>
        answer: false
        explanation: <Por qué es falso y qué es lo correcto.>
  en:
    title: <Practice title>
    intro: <One line of context, no hints>
    itemsPerAttempt: 10
    items:
      - id: case-priority
        kind: single
        # … los mismos ids y la misma estructura, con el texto en inglés
```

### 11.3 CODE (`practice.yaml`, JavaScript con `shared`)

Lo que no depende del idioma (lenguaje, función, tests y solución) va en `shared`. Cada idioma aporta su título, enunciado y `starter`.

```yaml
type: CODE
shared:
  language: javascript
  entry: calculateInvoiceTotal
  visibleTests:
    - name: Una línea con IVA del 16 %
      args: [[{ qty: 2, unitPrice: 10 }], 0.16]
      expected: 23.2
    - name: Factura vacía
      args: [[], 0.16]
      expected: 0
    - name: Varias líneas sin impuesto
      args: [[{ qty: 1, unitPrice: 99.99 }, { qty: 3, unitPrice: 5 }], 0]
      expected: 114.99
  hidden:
    count: 10
    args:
      - type: array
        minLength: 0
        maxLength: 8
        of:
          type: object
          fields:
            qty: { type: int, min: 1, max: 20 }
            unitPrice: { type: float, min: 0.5, max: 500, decimals: 2 }
      - type: pick
        values: [0, 0.08, 0.16, 0.21]
    edgeCases:
      - args: [[], 0.21]
      - args: [[{ qty: 1, unitPrice: 0.01 }], 0.16]
      - args: [[{ qty: 1000, unitPrice: 999.99 }], 0.16]
    reference: |
      function calculateInvoiceTotal(lines, taxRate) {
        const subtotal = lines.reduce((sum, line) => sum + line.qty * line.unitPrice, 0);
        return Math.round(subtotal * (1 + taxRate) * 100) / 100;
      }
content:
  es:
    title: Total de una factura
    instructions: |
      **Contexto:** el equipo de facturación necesita calcular el total de cada factura antes de emitirla.

      **Requisitos:**
      1. Recibes `lines` (lista de `{ qty, unitPrice }`) y `taxRate` (por ejemplo, `0.16`).
      2. Devuelve el total con impuesto, redondeado a **2 decimales**.
      3. Una factura sin líneas vale `0`.
    starter: |
      // Devuelve el total de la factura con impuesto, redondeado a 2 decimales.
      function calculateInvoiceTotal(lines, taxRate) {
      }
  en:
    title: Invoice total
    instructions: |
      **Context:** the billing team needs to calculate each invoice total before issuing it.

      **Requirements:**
      1. You receive `lines` (a list of `{ qty, unitPrice }`) and `taxRate` (for example, `0.16`).
      2. Return the total including tax, rounded to **2 decimals**.
      3. An invoice with no lines is worth `0`.
    starter: |
      // Return the invoice total including tax, rounded to 2 decimals.
      function calculateInvoiceTotal(lines, taxRate) {
      }
```

Para SQL, sigue el formato de [`sql-esencial/02-group-by/practice.yaml`](../content/courses/sql-esencial/02-group-by/practice.yaml): `sql.schema`, `sql.orderMatters`, tests con `data` y `hidden.data` como generador del dataset.

### 11.4 SIMULATION (`practice.yaml`)

Grafo de 13 nodos (9 de decisión y 4 finales). Es acíclico, todos los nodos son alcanzables y el camino ideal tiene 6 decisiones. El bloque `en` repite **los mismos ids** de nodos y competencias.

```yaml
type: SIMULATION
content:
  es:
    title: <Situación crítica, con hora o plazo>
    intro: <Rol del alumno y contexto. Cada decisión cambia lo que pasa después.>
    competencies:
      - { id: riesgo, label: Gestión de riesgo }
      - { id: stakeholders, label: Comunicación con stakeholders }
      - { id: rigor, label: Rigor técnico }
    start: inicio
    nodes:
      inicio:
        text: '<Situación inicial con datos concretos: métrica, correo, log o cifra.> ¿Qué haces primero?'
        choices:
          - text: <Diagnosticar antes de actuar>
            next: diagnostico
            effects: { rigor: 2, riesgo: 1 }
            feedback: <Consecuencia profesional.>
          - text: <Escalar de inmediato>
            next: escalado
            effects: { stakeholders: 1 }
            feedback: <Consecuencia.>
          - text: <Aplicar un parche rápido>
            next: parche
            effects: { riesgo: -2 }
            feedback: <Consecuencia.>
      diagnostico:
        text: <Lo que revela el diagnóstico, con datos.> ¿Cómo sigues?
        choices:
          - {
              text: <Opción buena>,
              next: opciones,
              effects: { rigor: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción intermedia>,
              next: negociacion,
              effects: { stakeholders: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción mala>,
              next: final_deficiente,
              effects: { riesgo: -2 },
              feedback: <Consecuencia.>,
            }
      escalado:
        text: <Reacción de la persona a la que escalaste.> ¿Qué haces?
        choices:
          - {
              text: <Opción>,
              next: negociacion,
              effects: { stakeholders: 1 },
              feedback: <Consecuencia.>,
            }
          - { text: <Opción>, next: opciones, effects: { rigor: 1 }, feedback: <Consecuencia.> }
          - {
              text: <Opción>,
              next: final_deficiente,
              effects: { stakeholders: -2 },
              feedback: <Consecuencia.>,
            }
      parche:
        text: <Efecto secundario del parche, con datos.> ¿Qué haces?
        choices:
          - {
              text: <Evaluar el riesgo>,
              next: riesgo_detectado,
              effects: { riesgo: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción>,
              next: final_deficiente,
              effects: { rigor: -1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción>,
              next: final_fallido,
              effects: { riesgo: -3 },
              feedback: <Consecuencia.>,
            }
      riesgo_detectado:
        text: <El riesgo es mayor de lo esperado.> ¿Qué haces?
        choices:
          - {
              text: <Escalar con datos>,
              next: escalado,
              effects: { stakeholders: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción>,
              next: final_deficiente,
              effects: { riesgo: -1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Opción>,
              next: final_fallido,
              effects: { riesgo: -2 },
              feedback: <Consecuencia.>,
            }
      opciones:
        text: <Tienes tres alternativas con coste y plazo distintos.> ¿Cuál eliges?
        choices:
          - {
              text: <Alternativa sólida>,
              next: ejecucion,
              effects: { rigor: 2 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Alternativa que requiere acuerdo>,
              next: negociacion,
              effects: { stakeholders: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Alternativa corta de miras>,
              next: final_aceptable,
              effects: { riesgo: -1 },
              feedback: <Consecuencia.>,
            }
      negociacion:
        text: <Un stakeholder pone una condición.> ¿Cómo respondes?
        choices:
          - {
              text: <Respuesta profesional>,
              next: ejecucion,
              effects: { stakeholders: 2 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Concesión excesiva>,
              next: final_aceptable,
              effects: { stakeholders: 1, riesgo: -1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Confrontación>,
              next: final_deficiente,
              effects: { stakeholders: -2 },
              feedback: <Consecuencia.>,
            }
      ejecucion:
        text: <La solución está en marcha; aparece un último dato.> ¿Qué haces?
        choices:
          - {
              text: <Cerrar el ciclo comunicando>,
              next: comunicacion,
              effects: { stakeholders: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Dar por terminado sin verificar>,
              next: final_aceptable,
              effects: { rigor: -1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Ignorar el dato>,
              next: final_deficiente,
              effects: { riesgo: -2 },
              feedback: <Consecuencia.>,
            }
      comunicacion:
        text: <Cómo comunicas el resultado y lo aprendido.>
        choices:
          - {
              text: <Informe con datos y acciones preventivas>,
              next: final_ideal,
              effects: { stakeholders: 2, rigor: 1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Mensaje breve sin causas>,
              next: final_aceptable,
              effects: { stakeholders: -1 },
              feedback: <Consecuencia.>,
            }
          - {
              text: <Culpar a otro equipo>,
              next: final_deficiente,
              effects: { stakeholders: -3 },
              feedback: <Consecuencia.>,
            }
      final_ideal:
        text: Fin del escenario.
        ending: { title: <Resultado profesional>, text: <Qué hiciste bien y por qué.>, score: 1 }
      final_aceptable:
        text: Fin del escenario.
        ending: { title: <Resuelto con riesgos>, text: <Qué quedó pendiente.>, score: 0.7 }
      final_deficiente:
        text: Fin del escenario.
        ending: { title: <Resultado con deuda>, text: <Qué falló y su coste.>, score: 0.4 }
      final_fallido:
        text: Fin del escenario.
        ending: { title: <Incidente agravado>, text: <Qué decisión lo causó.>, score: 0.1 }
  en:
    title: <Critical situation>
    intro: <Learner role and context.>
    competencies:
      - { id: riesgo, label: Risk management }
      - { id: stakeholders, label: Stakeholder communication }
      - { id: rigor, label: Technical rigor }
    start: inicio
    nodes:
      inicio:
        # … los mismos ids de nodos, opciones en el mismo orden y los mismos effects
```

En el YAML real, cuando el `text` o el `feedback` contengan `: `, usa la forma en bloque o entrecomilla el valor (§3, regla 7).

---

## 12. Reporte al usuario por lote

Al cerrar cada lote, entrega un reporte con:

1. **Cursos tocados** y, por curso:
   - conceptos añadidos (clave, título y Objetivo en español);
   - conceptos cuyo tipo de práctica cambió, y por qué;
   - número de conceptos y minutos totales.
2. **Salida del import**: resumen de `pnpm content:import ... --no-publish` (errores y avisos, que deben ser cero).
3. **Riesgos y dudas**: decisiones de contenido que el usuario debe validar (normas discutibles, cifras, alcance).
4. **Comandos git sugeridos** para que el usuario los ejecute (Gemini no los ejecuta), por ejemplo:

   ```bash
   git status
   git add content/courses/<curso-1> content/courses/<curso-2>
   git commit -m "feat(content): profesionaliza <curso-1> y <curso-2> (ONE)"
   ```

---

## 13. Riesgos que debes tener presentes

- **Certificaciones.** Las certificaciones ONE exigen aprobar **todos** los conceptos de los cursos de una ruta o especialización ([`packages/core/src/one/certification.ts`](../packages/core/src/one/certification.ts)). Añadir conceptos hace que alumnos que estaban al 100 % pasen a estar incompletos. **La publicación en producción la decide el usuario**: tú solo publicas en local.
- **Volumen.** Son unas 330 nociones bilingües y unas 330 prácticas. Trabaja por lotes, valida cada curso al terminarlo y no acumules errores para el final.
- **Coherencia del catálogo.** Un concepto nuevo no debe repetir lo que enseña otro curso. Si dudas, propónlo en el reporte en lugar de crearlo.
