import type { Metadata } from 'next';
import { Bot, Code2, Frame, KeyRound } from 'lucide-react';
import { LOCALES } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { SITE_URL } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.developers.title,
    description: t.developers.lead,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.developers(l)])),
  });
}

function Code({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-xl bg-ink p-4 font-mono text-[0.82rem] leading-relaxed text-paper">
      {children}
    </pre>
  );
}

const ENDPOINTS = [
  ['GET', '/api/v1/method', 'El Método ONE (leyes y ciclo O·N·E)'],
  [
    'GET',
    '/api/v1/courses?locale=es&term=git&level=BEGINNER',
    'Cursos, filtrables por nodo del grafo y nivel',
  ],
  ['GET', '/api/v1/courses/{curso}', 'Curso con sus conceptos'],
  [
    'GET',
    '/api/v1/courses/{curso}/concepts/{concepto}?format=markdown',
    'Objetivo + Noción (Markdown/HTML) + Ejecución',
  ],
  ['GET', '/api/v1/courses/{curso}/next', 'Tu siguiente paso (grafo)'],
  [
    'GET',
    '/api/v1/taxonomy?kind=PROFESSION',
    'Ramas, secciones, profesiones, industrias, tecnologías',
  ],
  ['GET', '/api/v1/taxonomy/{tipo}/{slug}', 'Un nodo con cursos, rutas y temas relacionados'],
  ['GET', '/api/v1/paths · /paths/{slug}', 'Rutas día a día'],
  ['GET', '/api/v1/specializations · /specializations/{slug}', 'Especializaciones'],
  ['GET', '/api/v1/search?q=…', 'Búsqueda tolerante a acentos y errores'],
];

export default async function DevelopersPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  return (
    <>
      <PageHero eyebrow="API · MCP · Embeds" title={t.developers.title} lead={t.developers.lead} />
      <div className="container-one grid gap-8 py-12 lg:grid-cols-2">
        <section className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Code2 className="size-6 text-sky-strong" aria-hidden /> REST API v1
          </h2>
          <p className="text-muted">
            JSON de solo lectura, OpenAPI 3.1 en{' '}
            <a className="font-semibold underline" href={`${SITE_URL}/api/v1/openapi.json`}>
              /api/v1/openapi.json
            </a>{' '}
            y documentación interactiva en{' '}
            <a className="font-semibold underline" href={`${SITE_URL}/api/v1/docs`}>
              /api/v1/docs
            </a>
            . Soporta CORS, ETag (304) y cabeceras de límite. Las respuestas nunca incluyen
            soluciones: las prácticas se califican en la plataforma.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-line">
                {ENDPOINTS.map(([method, path, desc]) => (
                  <tr key={path}>
                    <td className="py-2 pr-3 font-mono text-xs font-bold text-sprout-strong">
                      {method}
                    </td>
                    <td className="py-2 pr-3 font-mono text-xs">{path}</td>
                    <td className="py-2 text-muted">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Code>{`curl "${SITE_URL}/api/v1/courses?locale=es&term=desarrollador-web" \\
  -H "Authorization: Bearer one_live_..."`}</Code>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Bot className="size-6 text-sun-strong" aria-hidden /> Servidor MCP
          </h2>
          <p className="text-muted">
            Conecta asistentes de IA (Claude, Cursor, agentes propios) por Streamable HTTP. Tools:{' '}
            <code>search_courses</code>, <code>list_courses</code>, <code>get_course</code>,{' '}
            <code>get_concept</code>, <code>browse_taxonomy</code>, <code>get_term</code>,{' '}
            <code>list_paths</code>, <code>get_path</code>, <code>get_specialization</code>,{' '}
            <code>recommend_next</code>. Prompts: <code>plan_de_aprendizaje</code>,{' '}
            <code>disenar_curso_one</code>. Recursos: <code>one://method</code>,{' '}
            <code>course://{'{locale}/{slug}'}</code>.
          </p>
          <Code>{`claude mcp add --transport http onecourse ${SITE_URL}/mcp \\
  --header "Authorization: Bearer one_live_..."`}</Code>
          <Code>{`{
  "mcpServers": {
    "onecourse": { "url": "${SITE_URL}/mcp" }
  }
}`}</Code>
        </section>

        <section className="card space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Frame className="size-6 text-sprout" aria-hidden /> Embeds y oEmbed
          </h2>
          <p className="text-muted">
            Inserta cualquier curso o concepto en tu intranet, LMS o blog. La práctica se resuelve
            en OneCourse OneDay, así se mantiene el rigor anti-trampa.
          </p>
          <Code>{`<iframe src="${SITE_URL}/es/embed/courses/javascript-esencial"
  width="100%" height="640" loading="lazy" style="border:0"></iframe>`}</Code>
          <Code>{`GET ${SITE_URL}/api/oembed?url=${SITE_URL}/es/cursos/javascript-esencial`}</Code>
        </section>

        <section className="card space-y-3 p-6 lg:col-span-2">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <KeyRound className="size-6" aria-hidden /> Acceso y límites
          </h2>
          <ul className="list-disc space-y-1 pl-5 text-muted">
            <li>Sin API key: 60 peticiones/minuto por IP (ideal para probar).</li>
            <li>
              Con API key de organización: límite configurable, métricas de uso y dominios
              autorizados para embeds.
            </li>
            <li>
              Envía la key como <code>Authorization: Bearer one_live_…</code> o{' '}
              <code>X-API-Key</code>.
            </li>
          </ul>
        </section>
      </div>
    </>
  );
}
