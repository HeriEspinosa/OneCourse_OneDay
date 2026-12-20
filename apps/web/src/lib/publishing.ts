import 'server-only';
import { revalidateTag } from 'next/cache';
import { SITE_URL } from './site';
import { reportError } from './mclog';

/** Invalida la caché del catálogo tras publicar (stale-while-revalidate: nadie espera). */
export function revalidateCatalog(tags: string[]) {
  for (const tag of new Set(tags)) revalidateTag(tag, 'max');
}

/**
 * Notifica a los buscadores compatibles con IndexNow (Bing, Yandex, Seznam, Naver…)
 * que estas URLs cambiaron. Google descubre los cambios vía sitemap con lastmod.
 */
export async function pingIndexNow(urls: string[]) {
  const key = process.env.INDEXNOW_KEY;
  if (!key || !urls.length || SITE_URL.includes('localhost')) return;
  const host = new URL(SITE_URL).host;
  await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({
      host,
      key,
      keyLocation: `${SITE_URL}/indexnow-key.txt`,
      urlList: urls.slice(0, 10_000),
    }),
  }).catch((error) => reportError(error, { service: 'indexnow', urls: urls.length }));
}
