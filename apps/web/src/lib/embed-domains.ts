/**
 * Normalización y validación de dominios autorizados para embeber cursos vía `<iframe>`.
 * Construye directivas CSP `frame-ancestors` seguras impidiendo inyección de caracteres en cabeceras.
 */

const SAFE_HOST_PATTERN =
  /^(?:\*\.)?[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)*(?::\d{1,5})?$/i;

/**
 * Convierte una entrada de `Organization.domains` (p. ej. `intranet.acme.com`, `*.acme.com` o `https://lms.acme.com`)
 * en una fuente CSP `frame-ancestors` válida, o `null` si contiene caracteres peligrosos o formato inválido.
 */
export function normalizeEmbedDomain(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed || trimmed.length > 255) return null;
  if (/[\s;,'"`<>\\]/.test(trimmed)) return null;

  // Permite wildcards de subdominio (p. ej. *.acme.com o https://*.acme.com)
  const withoutScheme = trimmed.replace(/^https?:\/\//, '');
  const hasExplicitHttp = trimmed.startsWith('http://');
  const host = withoutScheme.replace(/\/.*$/, '');

  if (!host || !SAFE_HOST_PATTERN.test(host)) return null;

  // En entornos locales se permite http://localhost o 127.0.0.1; para el resto se fuerza https://
  const isLocal =
    host === 'localhost' ||
    host.startsWith('localhost:') ||
    host === '127.0.0.1' ||
    host.startsWith('127.0.0.1:');
  if (hasExplicitHttp && isLocal) return `http://${host}`;
  return `https://${host}`;
}

/**
 * Construye el valor de la directiva `frame-ancestors` a partir de los dominios configurados
 * en las organizaciones activas. Siempre incluye `'self'`.
 */
export function buildEmbedFrameAncestors(
  domains: Iterable<string>,
  options?: { allowAny?: boolean },
): string {
  if (options?.allowAny) return 'frame-ancestors *';
  const normalized = new Set<string>(["'self'"]);
  for (const domain of domains) {
    const safe = normalizeEmbedDomain(domain);
    if (safe) normalized.add(safe);
  }
  return `frame-ancestors ${[...normalized].join(' ')}`;
}
