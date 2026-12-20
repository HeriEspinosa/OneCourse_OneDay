import { expect, test } from '@playwright/test';

const SECRET =
  /"correct":true|"answer"|"accept"|"reference"|"hidden"|"nodes"|"edgeCases"|"tolerance"/;

test.describe('distribución: API v1 y MCP', () => {
  test('API: catálogo, concepto con ciclo ONE y errores tipados', async ({ request }) => {
    const list = await request.get('/api/v1/courses?locale=en');
    expect(list.status()).toBe(200);
    const { data } = await list.json();
    expect(data.length).toBeGreaterThanOrEqual(3);

    const concept = await request.get('/api/v1/courses/git-en-un-dia/concepts/commits?format=both');
    const body = await concept.json();
    expect(body.one.objective).toMatch(/^Guardar/);
    expect(body.one.notion.markdown).toContain('## Git es una máquina del tiempo');
    expect(body.one.execution).toMatchObject({ type: 'QUIZ', passThreshold: 0.8 });
    expect(JSON.stringify(body)).not.toMatch(SECRET);

    expect((await request.get('/api/v1/courses/nope')).status()).toBe(404);
    expect(
      (
        await request.get('/api/v1/courses', {
          headers: { Authorization: 'Bearer one_live_invalid' },
        })
      ).status(),
    ).toBe(401);
  });

  test('API: ETag devuelve 304', async ({ request }) => {
    const first = await request.get('/api/v1/paths');
    const etag = first.headers()['etag']!;
    const second = await request.get('/api/v1/paths', { headers: { 'If-None-Match': etag } });
    expect(second.status()).toBe(304);
  });

  test('MCP: lista tools y ninguna respuesta filtra secretos', async ({ request }) => {
    const headers = {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
      'MCP-Protocol-Version': '2025-06-18',
    };
    const call = async (id: number, method: string, params: object) => {
      const res = await request.post('/mcp', {
        headers,
        data: { jsonrpc: '2.0', id, method, params },
      });
      const text = await res.text();
      const line = text.split('\n').find((l) => l.startsWith('data: ')) ?? text;
      return JSON.parse(line.replace(/^data: /, ''));
    };
    const tools = await call(1, 'tools/list', {});
    expect(tools.result.tools.map((t: { name: string }) => t.name)).toEqual(
      expect.arrayContaining([
        'search_courses',
        'get_course',
        'get_concept',
        'recommend_next',
        'browse_taxonomy',
      ]),
    );
    for (const [course, concept] of [
      ['objeciones-de-precio', 'escuchar-la-objecion'],
      ['javascript-esencial', 'funciones'],
    ]) {
      const res = await call(2, 'tools/call', {
        name: 'get_concept',
        arguments: { course, concept, locale: 'es' },
      });
      expect(res.result.content[0].text).toContain('O — Objetivo');
      expect(res.result.content[0].text).not.toMatch(/final_ideal|return price \* \(1 - percent/);
    }
  });
});
