import { BRAND } from '@one/core';
import { getMessages } from '@/i18n';
import { getSitemapData } from '@/lib/data';
import { routes } from '@/lib/routes';
import { absolute } from '@/lib/site';

/**
 * llms.txt: resumen para asistentes y buscadores de IA (https://llmstxt.org).
 * Que la plataforma "llegue a todas las personas" incluye a quienes preguntan a una IA.
 */
export async function GET() {
  const data = await getSitemapData();
  const es = getMessages('es');
  const en = getMessages('en');

  const lines = [
    `# ${BRAND.name}`,
    '',
    `> ${BRAND.description.es} / ${BRAND.description.en}`,
    '',
    `## ${es.method.title} (${en.method.title})`,
    '',
    ...es.one.laws.map((law, i) => `- ${law.title} / ${en.one.laws[i]!.title}: ${law.text}`),
    `- ${es.method.cycleTitle}: ${es.method.cycle.map((c) => `${c.letter} = ${c.title}`).join(', ')}.`,
    `- ${absolute(routes.method('es'))}`,
    `- ${absolute(routes.method('en'))}`,
    '',
    '## Cursos / Courses',
    '',
    ...data.courses
      .sort((a, b) => a.locale.localeCompare(b.locale))
      .map(
        (c) =>
          `- [${c.data.title}](${absolute(routes.course(c.locale, c.slug))}) (${c.locale}, ${c.data.minutes} min): ${c.data.summary}`,
      ),
    '',
    '## Rutas / Paths',
    '',
    ...data.paths.flatMap((p) =>
      p.translations.map(
        (t) =>
          `- [${t.title}](${absolute(routes.path(t.locale, t.slug))}) (${t.locale}): ${t.summary}`,
      ),
    ),
    '',
    '## API y MCP / API & MCP',
    '',
    `- REST API (OpenAPI): ${absolute('/api/v1/openapi.json')}`,
    `- MCP server (Streamable HTTP): ${absolute('/mcp')}`,
    `- ${absolute(routes.developers('en'))}`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
