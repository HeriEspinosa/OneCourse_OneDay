import type { DomLike } from './html';

/** Servidor: documento con linkedom (no ejecuta scripts ni carga recursos). */
export async function parseHtmlServer(html: string): Promise<DomLike> {
  const { parseHTML } = await import('linkedom');
  const source = /<html[\s>]/i.test(html)
    ? html
    : `<!doctype html><html><head></head><body>${html}</body></html>`;
  return parseHTML(source).document as unknown as DomLike;
}
