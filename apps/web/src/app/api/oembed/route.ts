import { type NextRequest } from 'next/server';
import { BRAND, isLocale } from '@one/core';
import { getCourse } from '@/lib/data';
import { SEGMENTS } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';

/** oEmbed (https://oembed.com): pegar la URL de un curso en un CMS lo convierte en reproductor. */
export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get('url');
  const rawWidth = Number(request.nextUrl.searchParams.get('maxwidth') ?? 720);
  const maxwidth = Number.isFinite(rawWidth) ? rawWidth : 720;
  if (!raw) return Response.json({ error: 'url required' }, { status: 400 });

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return Response.json({ error: 'invalid url' }, { status: 400 });
  }
  if (url.origin !== new URL(SITE_URL).origin)
    return Response.json({ error: 'not found' }, { status: 404 });

  const [, locale, segment, courseSlug, conceptSlug] = url.pathname.split('/');
  if (!isLocale(locale) || segment !== SEGMENTS.courses[locale] || !courseSlug)
    return Response.json({ error: 'not found' }, { status: 404 });
  const course = await getCourse(locale, courseSlug);
  if (!course) return Response.json({ error: 'not found' }, { status: 404 });
  if (conceptSlug && !course.concepts.some((c) => c.slug === conceptSlug)) {
    return Response.json({ error: 'not found' }, { status: 404 });
  }

  const width = Math.min(Math.max(320, maxwidth), 1200);
  const height = 640;
  const src = `${SITE_URL}/${locale}/embed/courses/${course.slug}${conceptSlug ? `/${conceptSlug}` : ''}`;
  return Response.json(
    {
      version: '1.0',
      type: 'rich',
      provider_name: BRAND.name,
      provider_url: SITE_URL,
      title: course.title,
      width,
      height,
      html: `<iframe src="${src}" width="${width}" height="${height}" loading="lazy" style="border:0;max-width:100%" title="${course.title.replace(/"/g, '&quot;')}"></iframe>`,
    },
    { headers: { 'Cache-Control': 'public, max-age=3600' } },
  );
}
