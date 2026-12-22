import { describe, expect, it } from 'vitest';
import { getMessages } from '../i18n';
import { buildStudioNav, isNavItemActive } from './studio-nav';

const labels = getMessages('es').studio.nav;

describe('buildStudioNav', () => {
  it('ADMIN ve las dos zonas sin enlaces duplicados', () => {
    const groups = buildStudioNav({ locale: 'es', labels, isAdmin: true });
    expect(groups.map((g) => g.id)).toEqual([
      'content',
      'structure',
      'insights',
      'community',
      'platform',
    ]);
    const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toContain('/es/studio/donations');
  });

  it('EDITOR no ve pantallas solo de administración ni grupos vacíos', () => {
    const groups = buildStudioNav({ locale: 'es', labels, isAdmin: false });
    expect(groups.map((g) => g.id)).toEqual(['content', 'structure', 'insights', 'platform']);
    const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
    expect(hrefs).not.toContain('/es/studio/users');
    expect(hrefs).not.toContain('/es/studio/system');
    expect(hrefs).toContain('/es/studio/api-keys');
  });

  it('«Valoraciones» está en Seguimiento y la ven editores y administradores', () => {
    for (const isAdmin of [true, false]) {
      const groups = buildStudioNav({ locale: 'es', labels, isAdmin });
      const insights = groups.find((g) => g.id === 'insights');
      expect(insights?.items.map((i) => i.href)).toContain('/es/studio/ratings');
    }
  });

  it('propaga los contadores de pendientes y reportes', () => {
    const groups = buildStudioNav({
      locale: 'es',
      labels,
      isAdmin: false,
      badges: { pendingReview: 2, openFeedback: 5 },
    });
    const items = groups.flatMap((g) => g.items);
    expect(items.find((i) => i.icon === 'courses')?.badge).toBe(2);
    expect(items.find((i) => i.icon === 'feedback')?.badge).toBe(5);
  });
});

describe('isNavItemActive', () => {
  it('«Cursos» se activa en el panel y en el editor de cursos, no en otras pantallas', () => {
    const courses = { href: '/es/studio', exact: true };
    expect(isNavItemActive(courses, '/es/studio')).toBe(true);
    expect(isNavItemActive(courses, '/es/studio/courses/abc')).toBe(true);
    expect(isNavItemActive(courses, '/es/studio/users')).toBe(false);
  });

  it('las demás secciones incluyen sus subrutas', () => {
    expect(isNavItemActive({ href: '/es/studio/paths' }, '/es/studio/paths/x')).toBe(true);
    expect(isNavItemActive({ href: '/es/studio/paths' }, '/es/studio/pathsx')).toBe(false);
  });
});
