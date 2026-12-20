import { describe, expect, it } from 'vitest';
import { buildEmbedFrameAncestors, normalizeEmbedDomain } from './embed-domains';

describe('embed-domains', () => {
  it('normaliza dominios simples, con https y comodines válidos', () => {
    expect(normalizeEmbedDomain('intranet.acme.com')).toBe('https://intranet.acme.com');
    expect(normalizeEmbedDomain('HTTPS://LMS.ACME.COM/cursos')).toBe('https://lms.acme.com');
    expect(normalizeEmbedDomain('*.acme.com')).toBe('https://*.acme.com');
    expect(normalizeEmbedDomain('http://localhost:8080')).toBe('http://localhost:8080');
  });

  it('rechaza entradas con inyección CSP, espacios o esquemas inseguros', () => {
    expect(normalizeEmbedDomain('acme.com; script-src *')).toBeNull();
    expect(normalizeEmbedDomain('javascript:alert(1)')).toBeNull();
    expect(normalizeEmbedDomain('evil.com\r\nX-Injected: 1')).toBeNull();
    expect(normalizeEmbedDomain('')).toBeNull();
  });

  it('siempre incluye self y deduplica dominios válidos', () => {
    expect(buildEmbedFrameAncestors([])).toBe("frame-ancestors 'self'");
    expect(
      buildEmbedFrameAncestors(['acme.com', 'https://acme.com', '*.partner.org', 'bad;host']),
    ).toBe("frame-ancestors 'self' https://acme.com https://*.partner.org");
    expect(buildEmbedFrameAncestors([], { allowAny: true })).toBe('frame-ancestors *');
  });
});
