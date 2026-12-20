import 'server-only';
import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { cors } from 'hono/cors';
import { etag } from 'hono/etag';
import { BRAND, LOCALES, ONE_LAWS, type Locale } from '@one/core';
import {
  ConceptDto,
  CourseDto,
  CourseSummaryDto,
  ErrorDto,
  LevelSchema,
  listOf,
  LocaleSchema,
  PathDto,
  PathSummaryDto,
  RecommendationDto,
  SearchHitDto,
  SpecializationDto,
  SpecializationSummaryDto,
  TaxonomyKindSchema,
  TermDetailDto,
} from '@one/contracts';
import type { ApiPrincipal } from '@one/db';
import { getMessages } from '@/i18n';
import { getApiKeys, rateLimiter } from '@/lib/services';
import { SITE_URL } from '@/lib/site';
import * as dist from './distribution';

type Env = { Variables: { principal: ApiPrincipal | null } };

const localeQuery = z.object({ locale: LocaleSchema.default('es') });
const notFound = {
  404: { description: 'No encontrado', content: { 'application/json': { schema: ErrorDto } } },
};
const json = <T extends z.ZodType>(schema: T, description: string) => ({
  200: { description, content: { 'application/json': { schema } } },
});

/** Extrae la API key de `Authorization: Bearer` o `x-api-key`. */
export function apiKeyFrom(headers: Headers): string | null {
  const auth = headers.get('authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7).trim();
  return headers.get('x-api-key');
}

export function clientIp(headers: Headers): string {
  return (
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? headers.get('x-real-ip') ?? 'anonymous'
  );
}

export function createApi() {
  const app = new OpenAPIHono<Env>({
    defaultHook: (result, c) => {
      if (!result.success)
        return c.json(
          {
            error: {
              code: 'invalid_request',
              message: result.error.issues
                .map((i) => `${i.path.join('.')}: ${i.message}`)
                .join('; '),
            },
          },
          400,
        );
    },
  }).basePath('/api/v1');

  app.use(
    '*',
    cors({
      origin: '*',
      allowMethods: ['GET', 'OPTIONS'],
      allowHeaders: ['Authorization', 'X-API-Key', 'If-None-Match'],
      exposeHeaders: ['X-RateLimit-Limit', 'X-RateLimit-Remaining', 'X-RateLimit-Reset', 'ETag'],
    }),
  );

  // Autenticación opcional + límites: anónimo 60/min por IP · con API key, el límite de la organización.
  app.use('*', async (c, next) => {
    if (c.req.method === 'OPTIONS') return next();
    const raw = apiKeyFrom(c.req.raw.headers);
    const principal = raw ? await getApiKeys().verify(raw) : null;
    if (raw && !principal)
      return c.json(
        { error: { code: 'invalid_api_key', message: 'API key inválida o revocada' } },
        401,
      );
    c.set('principal', principal);

    const limiter = principal
      ? rateLimiter('api-key', principal.rateLimitPerMin, 60)
      : rateLimiter('api-anon', 60, 60);
    const res = await limiter.limit(principal ? principal.keyId : clientIp(c.req.raw.headers));
    c.header('X-RateLimit-Limit', String(res.limit));
    c.header('X-RateLimit-Remaining', String(res.remaining));
    c.header('X-RateLimit-Reset', String(Math.ceil(res.reset / 1000)));
    if (!res.success)
      return c.json(
        {
          error: {
            code: 'rate_limited',
            message: 'Demasiadas peticiones. Usa una API key para límites mayores.',
          },
        },
        429,
      );
    await next();
    if (c.res.status === 200)
      c.header(
        'Cache-Control',
        principal
          ? 'private, max-age=60'
          : 'public, max-age=60, s-maxage=300, stale-while-revalidate=86400',
      );
  });
  app.use('*', etag({ weak: true }));

  const err = (code: string, message: string) => ({ error: { code, message } });

  app.openapi(
    createRoute({
      method: 'get',
      path: '/method',
      summary: 'El Método ONE',
      description: 'Las tres leyes y el ciclo O·N·E que cumplen todos los cursos.',
      tags: ['ONE'],
      request: { query: localeQuery },
      responses: json(
        z.object({
          name: z.string(),
          tagline: z.string(),
          laws: z.array(z.object({ title: z.string(), text: z.string() })),
          cycle: z.array(z.object({ letter: z.string(), title: z.string(), text: z.string() })),
          limits: z.object({
            minConcepts: z.number(),
            maxConcepts: z.number(),
            maxCourseMinutes: z.number(),
          }),
        }),
        'Definición del método',
      ),
    }),
    (c) => {
      const t = getMessages(c.req.valid('query').locale);
      return c.json(
        {
          name: t.method.title,
          tagline: t.one.tagline,
          laws: t.one.laws,
          cycle: t.method.cycle,
          limits: {
            minConcepts: ONE_LAWS.minConcepts,
            maxConcepts: ONE_LAWS.maxConcepts,
            maxCourseMinutes: ONE_LAWS.maxCourseMinutes,
          },
        },
        200,
      );
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/courses',
      summary: 'Lista de cursos',
      tags: ['Cursos'],
      request: {
        query: localeQuery.extend({
          term: z
            .string()
            .optional()
            .describe('Slug o id de rama, sección, profesión, industria o tecnología'),
          kind: TaxonomyKindSchema.optional(),
          level: LevelSchema.optional(),
          limit: z.coerce.number().int().min(1).max(100).default(50),
          offset: z.coerce.number().int().min(0).default(0),
        }),
      },
      responses: json(listOf(CourseSummaryDto), 'Cursos publicados'),
    }),
    async (c) => {
      const q = c.req.valid('query');
      return c.json({ data: await dist.listCourses(q.locale, q) }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/courses/{course}',
      summary: 'Detalle de un curso (con sus ciclos O·N·E)',
      tags: ['Cursos'],
      request: {
        params: z.object({ course: z.string().describe('Slug o id') }),
        query: localeQuery,
      },
      responses: { ...json(CourseDto, 'Curso'), ...notFound },
    }),
    async (c) => {
      const course = await dist.getCourse(c.req.valid('query').locale, c.req.valid('param').course);
      return course ? c.json(course, 200) : c.json(err('not_found', 'Curso no encontrado'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/courses/{course}/concepts/{concept}',
      summary: 'Un concepto: Objetivo, Noción (Markdown/HTML) y metadatos de la Ejecución',
      tags: ['Cursos'],
      request: {
        params: z.object({ course: z.string(), concept: z.string() }),
        query: localeQuery.extend({ format: z.enum(['markdown', 'html', 'both']).default('both') }),
      },
      responses: { ...json(ConceptDto, 'Concepto'), ...notFound },
    }),
    async (c) => {
      const { course, concept } = c.req.valid('param');
      const q = c.req.valid('query');
      const res = await dist.getConcept(q.locale, course, concept, q.format);
      return res ? c.json(res, 200) : c.json(err('not_found', 'Concepto no encontrado'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/courses/{course}/next',
      summary: 'Tu siguiente paso: cursos recomendados por el grafo',
      tags: ['Cursos'],
      request: { params: z.object({ course: z.string() }), query: localeQuery },
      responses: { ...json(listOf(RecommendationDto), 'Recomendaciones'), ...notFound },
    }),
    async (c) => {
      const res = await dist.recommendNext(
        c.req.valid('query').locale,
        c.req.valid('param').course,
      );
      return res
        ? c.json({ data: res }, 200)
        : c.json(err('not_found', 'Curso no encontrado'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/taxonomy',
      summary: 'Ramas, secciones, profesiones, industrias y tecnologías',
      tags: ['Grafo'],
      request: { query: localeQuery.extend({ kind: TaxonomyKindSchema.optional() }) },
      responses: json(listOf(TermDetailDto), 'Términos del grafo'),
    }),
    async (c) => {
      const q = c.req.valid('query');
      return c.json({ data: await dist.listTerms(q.locale, q.kind) }, 200);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/taxonomy/{kind}/{slug}',
      summary: 'Un nodo del grafo con sus cursos, rutas y términos relacionados',
      tags: ['Grafo'],
      request: {
        params: z.object({ kind: TaxonomyKindSchema, slug: z.string() }),
        query: localeQuery,
      },
      responses: {
        ...json(
          TermDetailDto.extend({
            courses: z.array(CourseSummaryDto),
            paths: z.array(PathSummaryDto),
            related: z.array(
              TermDetailDto.pick({ id: true, kind: true, name: true, slug: true, url: true }),
            ),
            children: z.array(
              TermDetailDto.pick({ id: true, kind: true, name: true, slug: true, url: true }),
            ),
          }),
          'Término',
        ),
        ...notFound,
      },
    }),
    async (c) => {
      const { kind, slug } = c.req.valid('param');
      const res = await dist.getTerm(c.req.valid('query').locale, kind, slug);
      return res ? c.json(res, 200) : c.json(err('not_found', 'Término no encontrado'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/paths',
      summary: 'Rutas (un curso por día)',
      tags: ['Rutas'],
      request: { query: localeQuery },
      responses: json(listOf(PathSummaryDto), 'Rutas'),
    }),
    async (c) => c.json({ data: await dist.listPaths(c.req.valid('query').locale) }, 200),
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/paths/{slug}',
      summary: 'Detalle de una ruta, día a día',
      tags: ['Rutas'],
      request: { params: z.object({ slug: z.string() }), query: localeQuery },
      responses: { ...json(PathDto, 'Ruta'), ...notFound },
    }),
    async (c) => {
      const res = await dist.getPath(c.req.valid('query').locale, c.req.valid('param').slug);
      return res ? c.json(res, 200) : c.json(err('not_found', 'Ruta no encontrada'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/specializations',
      summary: 'Especializaciones',
      tags: ['Rutas'],
      request: { query: localeQuery },
      responses: json(listOf(SpecializationSummaryDto), 'Especializaciones'),
    }),
    async (c) => c.json({ data: await dist.listSpecializations(c.req.valid('query').locale) }, 200),
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/specializations/{slug}',
      summary: 'Detalle de una especialización',
      tags: ['Rutas'],
      request: { params: z.object({ slug: z.string() }), query: localeQuery },
      responses: { ...json(SpecializationDto, 'Especialización'), ...notFound },
    }),
    async (c) => {
      const res = await dist.getSpecialization(
        c.req.valid('query').locale,
        c.req.valid('param').slug,
      );
      return res
        ? c.json(res, 200)
        : c.json(err('not_found', 'Especialización no encontrada'), 404);
    },
  );

  app.openapi(
    createRoute({
      method: 'get',
      path: '/search',
      summary: 'Búsqueda (tolerante a acentos y errores, por prefijo)',
      tags: ['Búsqueda'],
      request: {
        query: localeQuery.extend({
          q: z.string().min(2).max(120),
          limit: z.coerce.number().int().min(1).max(30).default(10),
        }),
      },
      responses: json(listOf(SearchHitDto), 'Resultados'),
    }),
    async (c) => {
      const q = c.req.valid('query');
      return c.json({ data: await dist.search(q.locale, q.q, q.limit) }, 200);
    },
  );

  app.doc31('/openapi.json', {
    openapi: '3.1.0',
    info: {
      title: `${BRAND.name} API`,
      version: '1.0.0',
      description: `${BRAND.description.es}\n\nAPI de solo lectura para distribuir cursos, rutas y especializaciones ONE. Las prácticas se resuelven y califican en ${BRAND.name}: la API nunca expone respuestas.`,
    },
    servers: [{ url: SITE_URL }],
    security: [{ apiKey: [] }, {}],
  });
  app.openAPIRegistry.registerComponent('securitySchemes', 'apiKey', {
    type: 'http',
    scheme: 'bearer',
    description: 'API key de organización (one_live_…). Opcional: sin key aplica un límite por IP.',
  });

  app.get('/docs', (c) =>
    c.html(`<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${BRAND.name} API</title></head>
<body><script id="api-reference" data-url="/api/v1/openapi.json"></script><script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.25.0"></script></body></html>`),
  );

  app.notFound((c) => c.json(err('not_found', 'Ruta no encontrada'), 404));
  app.onError((error, c) => {
    console.error('[api]', error);
    return c.json(err('server_error', 'Error interno'), 500);
  });

  return app;
}

export const SUPPORTED_LOCALES: readonly Locale[] = LOCALES;
