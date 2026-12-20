import 'server-only';
import { createMcpHandler, withMcpAuth } from 'mcp-handler';
import { ResourceTemplate } from '@modelcontextprotocol/server';
import { z } from 'zod';
import { BRAND, ONE_LAWS } from '@one/core';
import { LocaleSchema, TaxonomyKindSchema } from '@one/contracts';
import { getMessages } from '@/i18n';
import { getApiKeys, rateLimiter } from '@/lib/services';
import { apiKeyFrom, clientIp } from './api';
import * as dist from './distribution';

/**
 * Servidor MCP de OneCourse OneDay: los agentes de IA pueden buscar, leer y recomendar
 * cursos ONE. Solo lectura y sin respuestas: las prácticas se califican en la plataforma.
 */

const text = (value: unknown) => ({
  content: [
    {
      type: 'text' as const,
      text: typeof value === 'string' ? value : JSON.stringify(value, null, 2),
    },
  ],
});
const notFound = (what: string) => ({ ...text(`${what} no encontrado.`), isError: true });
const localeArg = LocaleSchema.default('es');

function courseMarkdown(course: NonNullable<Awaited<ReturnType<typeof dist.getCourse>>>) {
  return [
    `# ${course.title}`,
    '',
    course.summary,
    '',
    `- Duración: ${course.minutes} min (un día) · ${course.concepts.length} conceptos · ${course.level}`,
    `- URL: ${course.url}`,
    '',
    '## Al terminar podrás',
    ...course.outcomes.map((o) => `- ${o}`),
    '',
    '## Conceptos (ciclo O·N·E)',
    ...course.concepts.map(
      (c, i) => `${i + 1}. **${c.title}** — O: ${c.objective} · E: ${c.practiceType} · ${c.url}`,
    ),
  ].join('\n');
}

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      'search_courses',
      {
        title: 'Buscar cursos',
        description:
          'Busca cursos, conceptos, rutas, especializaciones y temas ONE (tolerante a acentos y errores).',
        inputSchema: z.object({
          query: z.string().min(2),
          locale: localeArg,
          limit: z.number().int().min(1).max(20).default(8),
        }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ query, locale, limit }) => text(await dist.search(locale, query, limit)),
    );

    server.registerTool(
      'list_courses',
      {
        title: 'Listar cursos',
        description:
          'Lista cursos publicados, opcionalmente filtrados por un nodo del grafo (profesión, industria, tecnología, rama o sección) o por nivel.',
        inputSchema: z.object({
          locale: localeArg,
          term: z
            .string()
            .optional()
            .describe('Slug del término, p. ej. "desarrollador-web" o "git"'),
          kind: TaxonomyKindSchema.optional(),
          level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
        }),
        annotations: { readOnlyHint: true },
      },
      async (args) => text(await dist.listCourses(args.locale, args)),
    );

    server.registerTool(
      'get_course',
      {
        title: 'Ver curso',
        description:
          'Devuelve un curso completo con sus conceptos (Objetivo y tipo de Ejecución de cada uno).',
        inputSchema: z.object({
          course: z.string().describe('Slug o id del curso'),
          locale: localeArg,
        }),
        annotations: { readOnlyHint: true },
      },
      async ({ course, locale }) => {
        const res = await dist.getCourse(locale, course);
        return res ? text(res) : notFound('Curso');
      },
    );

    server.registerTool(
      'get_concept',
      {
        title: 'Leer concepto',
        description:
          'Devuelve el ciclo ONE de un concepto: Objetivo, Noción (Markdown) y cómo practicarlo. La práctica se resuelve en la plataforma.',
        inputSchema: z.object({ course: z.string(), concept: z.string(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ course, concept, locale }) => {
        const res = await dist.getConcept(locale, course, concept, 'markdown');
        if (!res) return notFound('Concepto');
        const t = getMessages(locale);
        return text(
          [
            `# ${res.title} (${res.course.title})`,
            '',
            `**O — ${t.one.o}:** ${res.one.objective}`,
            '',
            `## N — ${t.one.n}`,
            '',
            res.one.notion.markdown ?? '',
            '',
            `## E — ${t.one.e} (${res.one.execution.type})`,
            `${t.practice.lead} ${res.one.execution.practiceUrl}`,
          ].join('\n'),
        );
      },
    );

    server.registerTool(
      'browse_taxonomy',
      {
        title: 'Explorar el grafo',
        description:
          'Lista ramas, secciones, profesiones, industrias o tecnologías con su número de cursos.',
        inputSchema: z.object({ kind: TaxonomyKindSchema.optional(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ kind, locale }) => text(await dist.listTerms(locale, kind)),
    );

    server.registerTool(
      'get_term',
      {
        title: 'Ver nodo del grafo',
        description: 'Un tema (p. ej. una profesión) con sus cursos, rutas y temas relacionados.',
        inputSchema: z.object({ kind: TaxonomyKindSchema, slug: z.string(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ kind, slug, locale }) => {
        const res = await dist.getTerm(locale, kind, slug);
        return res ? text(res) : notFound('Término');
      },
    );

    server.registerTool(
      'list_paths',
      {
        title: 'Listar rutas',
        description: 'Rutas: secuencias de cursos, un curso por día.',
        inputSchema: z.object({ locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ locale }) => text(await dist.listPaths(locale)),
    );

    server.registerTool(
      'get_path',
      {
        title: 'Ver ruta',
        description: 'Una ruta día a día.',
        inputSchema: z.object({ path: z.string(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ path, locale }) => {
        const res = await dist.getPath(locale, path);
        return res ? text(res) : notFound('Ruta');
      },
    );

    server.registerTool(
      'get_specialization',
      {
        title: 'Ver especialización',
        description: 'Una especialización: rutas encadenadas hacia una competencia profesional.',
        inputSchema: z.object({ specialization: z.string(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ specialization, locale }) => {
        const res = await dist.getSpecialization(locale, specialization);
        return res ? text(res) : notFound('Especialización');
      },
    );

    server.registerTool(
      'recommend_next',
      {
        title: 'Siguiente paso',
        description:
          'Recomienda qué aprender después de un curso según el grafo (rutas, prerrequisitos y temas compartidos).',
        inputSchema: z.object({ course: z.string(), locale: localeArg }),
        annotations: { readOnlyHint: true },
      },
      async ({ course, locale }) => {
        const res = await dist.recommendNext(locale, course);
        return res ? text(res) : notFound('Curso');
      },
    );

    server.registerResource(
      'one-method',
      'one://method',
      {
        title: 'El Método ONE',
        description: 'Las tres leyes y el ciclo O·N·E.',
        mimeType: 'text/markdown',
      },
      async (uri) => {
        const t = getMessages('es');
        const body = [
          `# ${t.method.title} — ${t.one.tagline}`,
          '',
          t.method.lead,
          '',
          '## Las tres leyes',
          ...t.one.laws.map((l) => `- **${l.title}:** ${l.text}`),
          '',
          '## El ciclo O·N·E',
          ...t.method.cycle.map((c) => `- **${c.letter} — ${c.title}:** ${c.text}`),
          '',
          `Límites: ${ONE_LAWS.minConcepts}–${ONE_LAWS.maxConcepts} conceptos por curso, máximo ${ONE_LAWS.maxCourseMinutes} minutos.`,
        ].join('\n');
        return { contents: [{ uri: uri.href, mimeType: 'text/markdown', text: body }] };
      },
    );

    server.registerResource(
      'course',
      new ResourceTemplate('course://{locale}/{slug}', { list: undefined }),
      { title: 'Curso ONE', description: 'Un curso en Markdown', mimeType: 'text/markdown' },
      async (uri, variables) => {
        const locale = variables.locale === 'en' ? 'en' : 'es';
        const course = await dist.getCourse(locale, String(variables.slug));
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'text/markdown',
              text: course ? courseMarkdown(course) : 'Curso no encontrado',
            },
          ],
        };
      },
    );

    server.registerResource(
      'path',
      new ResourceTemplate('path://{locale}/{slug}', { list: undefined }),
      { title: 'Ruta ONE', description: 'Una ruta día a día', mimeType: 'application/json' },
      async (uri, variables) => {
        const locale = variables.locale === 'en' ? 'en' : 'es';
        const path = await dist.getPath(locale, String(variables.slug));
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'application/json',
              text: JSON.stringify(path ?? { error: 'not_found' }),
            },
          ],
        };
      },
    );

    server.registerPrompt(
      'plan_de_aprendizaje',
      {
        title: 'Plan de aprendizaje ONE',
        description:
          'Diseña un plan día a día (un curso por día) para una profesión y un objetivo, usando solo cursos reales de la plataforma.',
        argsSchema: z.object({
          profesion: z.string(),
          objetivo: z.string(),
          locale: z.string().optional(),
        }),
      },
      ({ profesion, objetivo, locale }) => ({
        messages: [
          {
            role: 'user' as const,
            content: {
              type: 'text' as const,
              text: `Quiero un plan de aprendizaje con el Método ONE de ${BRAND.name} (un concepto, una práctica, un día).
Profesión: ${profesion}
Objetivo: ${objetivo}
Idioma: ${locale ?? 'es'}

1. Usa browse_taxonomy y get_term para encontrar la profesión y sus tecnologías relacionadas.
2. Usa list_paths / get_path y search_courses para elegir cursos reales (no inventes cursos).
3. Organiza el plan como "Día 1, Día 2…" (un curso por día) y para cada día indica el curso, su URL y qué podré HACER al terminarlo.
4. Termina con recommend_next del último curso para sugerir cómo continuar.`,
            },
          },
        ],
      }),
    );

    server.registerPrompt(
      'disenar_curso_one',
      {
        title: 'Diseñar un curso con el Método ONE',
        description:
          'Guía para diseñar un curso que cumpla las tres leyes ONE y pase el ONE Check.',
        argsSchema: z.object({ tema: z.string(), audiencia: z.string() }),
      },
      ({ tema, audiencia }) => ({
        messages: [
          {
            role: 'user' as const,
            content: {
              type: 'text' as const,
              text: `Diseña un curso de "${tema}" para ${audiencia} siguiendo el Método ONE (lee el recurso one://method):
- Entre ${ONE_LAWS.minConcepts} y ${ONE_LAWS.maxConcepts} conceptos, total ≤ ${ONE_LAWS.maxCourseMinutes} minutos (cabe en un día).
- Cada concepto: O (Objetivo con verbo de acción observable, nunca "entender" o "conocer"), N (Noción mínima, ≥ 200 palabras) y E (una práctica rigurosa: quiz con variantes parametrizadas, ejercicio de código con tests ocultos o simulación de decisiones).
- Indica para cada práctica cómo se evita la trampa (variantes por intento, entradas aleatorias, respuestas solo en el servidor).
Antes de proponer, busca con search_courses si ya existe algo similar en la plataforma.`,
            },
          },
        ],
      }),
    );
  },
  { serverInfo: { name: 'onecourse-oneday', version: '1.0.0' } },
);

/** Autenticación opcional por API key + límites (anónimo por IP, con key según la organización). */
const authed = withMcpAuth(
  async (request: Request) => {
    const raw = apiKeyFrom(request.headers);
    const principal = raw ? await getApiKeys().verify(raw) : null;
    const limiter = principal
      ? rateLimiter('mcp-key', principal.rateLimitPerMin, 60)
      : rateLimiter('mcp-anon', 60, 60);
    const res = await limiter.limit(principal?.keyId ?? clientIp(request.headers));
    if (!res.success) return Response.json({ error: 'rate_limited' }, { status: 429 });
    return handler(request);
  },
  async (_request, bearerToken) => {
    if (!bearerToken) return undefined;
    const principal = await getApiKeys().verify(bearerToken);
    return principal
      ? { token: bearerToken, clientId: principal.organizationSlug, scopes: principal.scopes }
      : undefined;
  },
  { required: false },
);

export const mcpHandler = authed;
