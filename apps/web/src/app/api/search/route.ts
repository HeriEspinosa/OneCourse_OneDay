import { type NextRequest } from 'next/server';
import { asLocale } from '@/i18n';
import { search } from '@/lib/data';
import { hitHref } from '@/lib/links';
import { rateLimiter } from '@/lib/services';

/** Búsqueda instantánea del sitio (paleta Ctrl+K). */
export async function GET(request: NextRequest) {
  const locale = asLocale(request.nextUrl.searchParams.get('locale'));
  const q = (request.nextUrl.searchParams.get('q') ?? '').slice(0, 120);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const { success } = await rateLimiter('search', 60, 60).limit(ip);
  if (!success) return Response.json({ hits: [] }, { status: 429 });

  const hits = q.trim().length >= 2 ? await search(locale, q, 8) : [];
  return Response.json(
    {
      hits: hits.map((h) => ({
        type: h.type,
        title: h.title,
        summary: h.summary,
        href: hitHref(locale, h),
      })),
    },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } },
  );
}
