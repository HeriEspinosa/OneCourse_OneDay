import { parse } from 'yaml';
import { parseFrontmatter } from './frontmatter';

const LOCALES = ['es', 'en'] as const;
type Locale = (typeof LOCALES)[number];

function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

/**
 * Lector puro (sin acceso a disco) del formato "contenido como código" de OneCourse OneDay.
 * Permite importar una carpeta completa o un archivo JSON/YAML directamente desde Studio.
 */

export interface UploadedTextFile {
  path: string;
  content: string;
}

export interface ParsedCourseFilesResult {
  courses: unknown[];
  errors: string[];
}

interface RawCourseYaml {
  key?: string;
  level?: string;
  terms?: string[];
  relations?: Array<{ type: string; to: string }>;
  translations?: Record<
    string,
    {
      title?: string;
      slug?: string;
      summary?: string;
      outcomes?: string[];
      seoTitle?: string;
      seoDescription?: string;
    }
  >;
}

/** Normaliza rutas Windows/POSIX y elimina la carpeta raíz común si todos los archivos la comparten. */
function normalizePaths(files: UploadedTextFile[]): UploadedTextFile[] {
  const cleaned = files
    .map((f) => ({
      path: f.path.replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/+/g, '/'),
      content: f.content,
    }))
    .filter((f) => f.path.length > 0);

  if (cleaned.length <= 1) return cleaned;
  const split = cleaned.map((f) => f.path.split('/'));
  const first = split[0]?.[0];
  if (first && split.every((parts) => parts.length > 1 && parts[0] === first)) {
    // Solo se recorta la raíz común cuando no es directamente la carpeta del curso con course.yaml dentro y conceptos hermanos.
    const hasTopCourseYaml = split.some((parts) => parts.length === 2 && parts[1] === 'course.yaml');
    if (!hasTopCourseYaml) {
      return cleaned.map((f, i) => ({ path: split[i]!.slice(1).join('/'), content: f.content }));
    }
  }
  return cleaned;
}

export interface ReadCourseFilesOptions {
  /** Duración por defecto (min) si un concepto no declara `minutes` ni en frontmatter ni en `concept.yaml`. */
  defaultMinutes?: number;
}

/**
 * Convierte una lista de archivos de carpeta (`course.yaml`, `01-concepto/es.md`, `en.md`, `practice.yaml`, `concept.yaml`)
 * en objetos de curso listos para validarse con `CoursePackageSchema`.
 */
export function readCourseFiles(
  rawFiles: UploadedTextFile[],
  options: ReadCourseFilesOptions = {},
): ParsedCourseFilesResult {
  const defaultMinutes = options.defaultMinutes ?? 30;
  const files = normalizePaths(rawFiles);
  const errors: string[] = [];
  const courses: unknown[] = [];

  const courseYamlFiles = files.filter((f) => f.path === 'course.yaml' || f.path.endsWith('/course.yaml'));
  if (!courseYamlFiles.length) {
    return {
      courses: [],
      errors: ['No se encontró ningún archivo course.yaml en la carpeta seleccionada.'],
    };
  }

  for (const metaFile of courseYamlFiles.sort((a, b) => a.path.localeCompare(b.path))) {
    const dir = metaFile.path === 'course.yaml' ? '' : metaFile.path.slice(0, -'/course.yaml'.length);
    const dirName = dir ? dir.split('/').at(-1) ?? 'course' : 'course';

    let meta: RawCourseYaml;
    try {
      const parsed = parse(metaFile.content);
      if (!parsed || typeof parsed !== 'object') {
        errors.push(`${metaFile.path}: contenido YAML vacío o inválido.`);
        continue;
      }
      meta = parsed as RawCourseYaml;
    } catch (error) {
      errors.push(`${metaFile.path}: ${(error as Error).message}`);
      continue;
    }

    const prefix = dir ? `${dir}/` : '';
    const children = files.filter((f) => f.path.startsWith(prefix) && f.path !== metaFile.path);
    const conceptMap = new Map<string, Map<string, string>>();

    for (const child of children) {
      const rel = child.path.slice(prefix.length);
      const parts = rel.split('/');
      if (parts.length !== 2) continue;
      const [conceptDir, fileName] = parts as [string, string];
      const bucket = conceptMap.get(conceptDir) ?? new Map<string, string>();
      bucket.set(fileName, child.content);
      conceptMap.set(conceptDir, bucket);
    }

    const conceptDirs = [...conceptMap.keys()].sort((a, b) => a.localeCompare(b));
    const concepts: Array<Record<string, unknown>> = [];

    for (const conceptDir of conceptDirs) {
      const bucket = conceptMap.get(conceptDir)!;
      const translations: Partial<
        Record<Locale, { title: string; slug: string; objective: string; source: string }>
      > = {};
      let minutes: number | undefined;

      for (const locale of LOCALES as readonly Locale[]) {
        const md = bucket.get(`${locale}.md`);
        if (md === undefined) continue;
        try {
          const { data, body } = parseFrontmatter<{
            title?: string;
            slug?: string;
            objective?: string;
            minutes?: number;
          }>(md);
          const title = String(data.title ?? '').trim();
          translations[locale] = {
            title,
            slug: slugify(String(data.slug ?? title)),
            objective: String(data.objective ?? '').trim(),
            source: `${body.trim()}\n`,
          };
          if (minutes === undefined && typeof data.minutes === 'number') {
            minutes = data.minutes;
          }
        } catch (error) {
          errors.push(`${prefix}${conceptDir}/${locale}.md: ${(error as Error).message}`);
        }
      }

      if (bucket.has('concept.yaml')) {
        try {
          const cm = parse(bucket.get('concept.yaml')!) as { minutes?: number } | null;
          if (typeof cm?.minutes === 'number') minutes = cm.minutes;
        } catch (error) {
          errors.push(`${prefix}${conceptDir}/concept.yaml: ${(error as Error).message}`);
        }
      }

      let practice: unknown = undefined;
      let practiceSource: string | undefined = undefined;
      if (bucket.has('practice.yaml')) {
        practiceSource = bucket.get('practice.yaml')!;
        try {
          practice = parse(practiceSource);
        } catch (error) {
          errors.push(`${prefix}${conceptDir}/practice.yaml: ${(error as Error).message}`);
        }
      }

      const rawKey = conceptDir.replace(/^\d+-/, '');
      concepts.push({
        key: slugify(rawKey) || rawKey,
        minutes: minutes ?? defaultMinutes,
        translations,
        ...(practice !== undefined ? { practice, practiceSource } : {}),
      });
    }

    // Normaliza los slugs de traducciones del curso cuando falten en course.yaml.
    const translations: Record<string, Record<string, unknown>> = {};
    for (const [locale, t] of Object.entries(meta.translations ?? {})) {
      if (!t || !t.title) continue;
      translations[locale] = {
        ...t,
        slug: slugify(t.slug || t.title),
        summary: t.summary ?? '',
        outcomes: t.outcomes ?? [],
      };
    }

    courses.push({
      key: slugify(meta.key ?? dirName) || dirName,
      level: meta.level ?? 'BEGINNER',
      terms: meta.terms ?? [],
      relations: meta.relations ?? [],
      translations,
      concepts,
    });
  }

  return { courses, errors };
}

/** Parsea un paquete único en JSON o YAML (admite un curso, un arreglo de cursos o `{ courses: [...] }`). */
export function parseCoursePackageText(text: string, format: 'json' | 'yaml'): ParsedCourseFilesResult {
  const trimmed = text.trim();
  if (!trimmed) return { courses: [], errors: ['El contenido del paquete está vacío.'] };
  let parsed: unknown;
  try {
    parsed = format === 'json' ? JSON.parse(trimmed) : parse(trimmed);
  } catch (error) {
    return { courses: [], errors: [`Error de sintaxis ${format.toUpperCase()}: ${(error as Error).message}`] };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { courses: [], errors: ['El archivo debe contener un objeto de curso o una lista de cursos.'] };
  }
  if (Array.isArray(parsed)) return { courses: parsed, errors: [] };
  const record = parsed as Record<string, unknown>;
  if (Array.isArray(record.courses)) return { courses: record.courses, errors: [] };
  return { courses: [parsed], errors: [] };
}

/** Plantilla YAML de ejemplo comentada en español (3 conceptos con práctica Quiz, lista para importar). */
export const COURSE_PACKAGE_TEMPLATE_YAML = `# Plantilla de paquete de curso OneCourse OneDay (Método ONE)
# Puedes subir este archivo desde Studio → Subir curso → Paquete YAML/JSON.
key: ejemplo-metodo-one
level: BEGINNER
# Asegúrate de usar claves de taxonomía existentes en Studio → Grafo.
terms:
  - tecnologia
relations: []
translations:
  es:
    title: Introducción práctica al pensamiento estructurado
    slug: introduccion-pensamiento-estructurado
    summary: Aprende a descomponer problemas reales en pasos verificables aplicando el ciclo Objetivo, Noción y Ejecución en un solo día.
    outcomes:
      - Formular objetivos verificables con verbos de acción concretos.
      - Redactar explicaciones claras sin relleno ni ambigüedad.
      - Validar aprendizajes con prácticas reproducibles.
  en:
    title: Hands-on introduction to structured thinking
    slug: hands-on-structured-thinking
    summary: Learn to break real problems into verifiable steps using the Objective, Notion and Execution cycle in a single day.
    outcomes:
      - Write verifiable objectives with concrete action verbs.
      - Draft clear explanations without filler or ambiguity.
      - Validate learning with reproducible hands-on practice.
concepts:
  - key: formular-objetivos
    minutes: 30
    translations:
      es:
        title: Formular objetivos verificables
        slug: formular-objetivos-verificables
        objective: Redactar un objetivo verificable usando un verbo de acción observable.
        source: |
          ## Por qué importa el objetivo

          Un buen objetivo describe **qué podrá hacer** el estudiante al terminar el concepto. Evita verbos vagos como «entender» o «conocer» y prioriza acciones comprobables como **calcular**, **construir**, **clasificar** o **diagnosticar**.

          :::callout[Regla práctica]{type="key"}
          Si puedes observar el resultado en una práctica, el objetivo es verificable.
          :::
      en:
        title: Writing verifiable objectives
        slug: writing-verifiable-objectives
        objective: Write a verifiable objective using an observable action verb.
        source: |
          ## Why the objective matters

          A strong objective states **what the learner will be able to do** after finishing the concept. Avoid vague verbs like "understand" and choose observable actions such as **calculate**, **build**, **classify** or **diagnose**.

          :::callout[Rule of thumb]{type="key"}
          If you can observe the outcome in a practice exercise, the objective is verifiable.
          :::
    practice:
      type: QUIZ
      settings:
        passThreshold: 0.8
        maxAttemptsPerDay: 5
        cooldownSec: 30
      content:
        es:
          title: Comprueba tu criterio sobre objetivos
          itemsPerAttempt: 2
          items:
            - id: p1
              kind: single
              prompt: ¿Cuál de estos objetivos es verificable según el Método ONE?
              options:
                - { text: Calcular el margen neto a partir de ingresos y costes, correct: true }
                - { text: Entender las finanzas básicas }
                - { text: Conocer conceptos de contabilidad }
              explanation: «Calcular» produce un resultado concreto que se puede verificar.
            - id: p2
              kind: truefalse
              prompt: Un objetivo ONE debe limitarse a una sola frase accionable.
              answer: true
        en:
          title: Check your objective criteria
          itemsPerAttempt: 2
          items:
            - id: p1
              kind: single
              prompt: Which objective is verifiable under the ONE Method?
              options:
                - { text: Calculate net margin from revenue and costs, correct: true }
                - { text: Understand basic finance }
                - { text: Know accounting concepts }
              explanation: '"Calculate" produces a concrete outcome that can be checked.'
            - id: p2
              kind: truefalse
              prompt: A ONE objective should stay within a single actionable sentence.
              answer: true
  - key: estructurar-nociones
    minutes: 30
    translations:
      es:
        title: Estructurar nociones claras
        slug: estructurar-nociones-claras
        objective: Organizar una explicación breve con ejemplos concretos y bloques visuales.
        source: |
          ## Lo justo para actuar

          La **Noción** entrega el contexto mínimo necesario para resolver la práctica. Divide el texto en secciones cortas, utiliza listas y tablas comparativas, e incluye avisos solo cuando destaquen una idea esencial o un error frecuente.
      en:
        title: Structuring clear notions
        slug: structuring-clear-notions
        objective: Organize a concise explanation with concrete examples and visual blocks.
        source: |
          ## Just enough to act

          The **Notion** delivers the minimum context required to solve the practice. Split text into short sections, use lists and tables, and reserve callouts for key insights or common pitfalls.
    practice:
      type: QUIZ
      settings:
        passThreshold: 0.8
      content:
        es:
          title: Evalúa una noción
          itemsPerAttempt: 1
          items:
            - id: p1
              kind: truefalse
              prompt: La Noción debe incluir únicamente la teoría necesaria para ejecutar la práctica.
              answer: true
        en:
          title: Evaluate a notion
          itemsPerAttempt: 1
          items:
            - id: p1
              kind: truefalse
              prompt: The Notion should include only the theory needed to complete the practice.
              answer: true
  - key: disenar-practicas
    minutes: 30
    translations:
      es:
        title: Diseñar prácticas con evidencia
        slug: disenar-practicas-con-evidencia
        objective: Seleccionar el formato de práctica adecuado según la habilidad que se evalúa.
        source: |
          ## Evidencia real

          Cada concepto cierra con una **Ejecución**: un test con variantes para comprobar criterio y cálculo, un reto de código para habilidades técnicas o una simulación para decisiones complejas. Así se demuestra dominio real en lugar de simple asistencia.
      en:
        title: Designing evidence-based practice
        slug: designing-evidence-based-practice
        objective: Select the right practice format based on the skill being assessed.
        source: |
          ## Real evidence

          Every concept closes with an **Execution**: a randomized quiz for judgment and calculations, a coding challenge for technical skills, or a branching simulation for complex decisions.
    practice:
      type: QUIZ
      settings:
        passThreshold: 0.8
      content:
        es:
          title: Elige el formato de práctica
          itemsPerAttempt: 1
          items:
            - id: p1
              kind: single
              prompt: ¿Qué formato es ideal para evaluar decisiones en una negociación real?
              options:
                - { text: Simulación con consecuencias, correct: true }
                - { text: Lectura pasiva }
                - { text: Video sin preguntas }
              explanation: Las simulaciones ramificadas permiten evaluar criterio y consecuencias.
        en:
          title: Pick the practice format
          itemsPerAttempt: 1
          items:
            - id: p1
              kind: single
              prompt: Which format is best for evaluating decisions in a real negotiation?
              options:
                - { text: Branching simulation, correct: true }
                - { text: Passive reading }
                - { text: Video without questions }
              explanation: Branching simulations evaluate judgment and consequences.
`;
