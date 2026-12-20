import { timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { pingIndexNow, revalidateCatalog } from '@/lib/publishing';

const body = z.object({
  tags: z.array(z.string().max(256)).min(1).max(50),
  urls: z.array(z.url()).max(1000).default([]),
});

function authorized(header: string | null): boolean {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Webhook de publicación para procesos externos (CLI, CI): invalida caché y avisa a IndexNow. */
export async function POST(request: Request) {
  if (!authorized(request.headers.get('authorization')))
    return Response.json({ error: 'unauthorized' }, { status: 401 });
  const parsed = body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: 'invalid_request' }, { status: 400 });
  revalidateCatalog(parsed.data.tags);
  await pingIndexNow(parsed.data.urls);
  return Response.json({ revalidated: parsed.data.tags });
}
