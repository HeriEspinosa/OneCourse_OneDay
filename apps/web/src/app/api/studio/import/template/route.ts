import { parse } from 'yaml';
import { COURSE_PACKAGE_TEMPLATE_YAML } from '@one/content';
import { getSessionUser } from '@/lib/session';

/** Descarga la plantilla oficial de paquete de curso (YAML o JSON) para importarla en Studio. */
export async function GET(request: Request) {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) {
    return Response.json({ error: 'forbidden' }, { status: 403 });
  }

  const format = new URL(request.url).searchParams.get('format') === 'json' ? 'json' : 'yaml';
  if (format === 'json') {
    const data = parse(COURSE_PACKAGE_TEMPLATE_YAML);
    return new Response(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="plantilla-curso.course.json"',
      },
    });
  }

  return new Response(COURSE_PACKAGE_TEMPLATE_YAML, {
    headers: {
      'Content-Type': 'application/yaml; charset=utf-8',
      'Content-Disposition': 'attachment; filename="plantilla-curso.course.yaml"',
    },
  });
}
