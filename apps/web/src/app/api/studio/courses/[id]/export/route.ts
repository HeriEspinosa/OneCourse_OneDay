import { stringify } from 'yaml';
import { exportCourseDraft, getDb } from '@one/db';
import { getSessionUser } from '@/lib/session';

/** Exporta un borrador de curso completo en formato JSON o YAML listo para respaldo o reimportación. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const { id } = await context.params;
  const format = new URL(request.url).searchParams.get('format') === 'json' ? 'json' : 'yaml';
  const bundle = await exportCourseDraft(getDb(), id);
  if (!bundle) return Response.json({ error: 'not-found' }, { status: 404 });

  const safeKey = bundle.key.replace(/[^a-z0-9-_]+/gi, '-') || 'course';
  if (format === 'json') {
    return new Response(JSON.stringify(bundle, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${safeKey}.course.json"`,
      },
    });
  }

  return new Response(stringify(bundle, { lineWidth: 0 }), {
    headers: {
      'Content-Type': 'application/yaml; charset=utf-8',
      'Content-Disposition': `attachment; filename="${safeKey}.course.yaml"`,
    },
  });
}
