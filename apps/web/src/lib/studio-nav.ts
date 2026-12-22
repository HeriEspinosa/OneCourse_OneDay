import type { Locale } from '@one/core';
import type { Messages } from '@/i18n';
import { routes } from './routes';

/**
 * Mapa único de navegación de Studio y Administración.
 *
 * Paso a paso (guion de video):
 * 1. Studio se divide en dos zonas: «Editorial» (contenido) y «Administración» (plataforma).
 * 2. Cada zona agrupa sus pantallas en grupos temáticos que se pueden contraer en la barra lateral.
 * 3. Las pantallas marcadas `adminOnly` solo aparecen para el rol ADMIN.
 * 4. La barra lateral y la paleta de comandos (Ctrl/⌘+K) leen este mismo mapa:
 *    añadir una pantalla aquí la publica en ambos sitios sin duplicar enlaces.
 */

export type NavIconKey =
  | 'courses'
  | 'import'
  | 'media'
  | 'graph'
  | 'paths'
  | 'analytics'
  | 'feedback'
  | 'ratings'
  | 'users'
  | 'certificates'
  | 'donations'
  | 'apiKeys'
  | 'site'
  | 'system';

export type StudioNavZone = 'editorial' | 'admin';

export interface StudioNavItem {
  href: string;
  label: string;
  icon: NavIconKey;
  /** Activo solo en la ruta exacta (y en el editor de cursos para «Cursos»). */
  exact?: boolean;
  /** Contador opcional mostrado junto al enlace (pendientes de revisión, reportes abiertos…). */
  badge?: number;
}

export interface StudioNavGroup {
  id: string;
  zone: StudioNavZone;
  title: string;
  items: StudioNavItem[];
}

interface NavItemDef extends StudioNavItem {
  adminOnly?: boolean;
}

interface BuildStudioNavInput {
  locale: Locale;
  labels: Messages['studio']['nav'];
  isAdmin: boolean;
  badges?: { pendingReview?: number; openFeedback?: number };
}

/** Construye los grupos de navegación visibles para el rol actual (sin grupos vacíos). */
export function buildStudioNav({
  locale,
  labels,
  isAdmin,
  badges = {},
}: BuildStudioNavInput): StudioNavGroup[] {
  const at = (...rest: string[]) => routes.studio(locale, ...rest);
  const groups: Array<{ id: string; zone: StudioNavZone; title: string; items: NavItemDef[] }> = [
    {
      id: 'content',
      zone: 'editorial',
      title: labels.groups.content,
      items: [
        {
          href: at(),
          label: labels.courses,
          icon: 'courses',
          exact: true,
          badge: badges.pendingReview,
        },
        { href: at('import'), label: labels.import, icon: 'import' },
        { href: at('media'), label: labels.media, icon: 'media' },
      ],
    },
    {
      id: 'structure',
      zone: 'editorial',
      title: labels.groups.structure,
      items: [
        { href: at('taxonomy'), label: labels.graph, icon: 'graph' },
        { href: at('paths'), label: labels.paths, icon: 'paths' },
      ],
    },
    {
      id: 'insights',
      zone: 'editorial',
      title: labels.groups.insights,
      items: [
        { href: at('analytics'), label: labels.analytics, icon: 'analytics' },
        {
          href: at('feedback'),
          label: labels.feedback,
          icon: 'feedback',
          badge: badges.openFeedback,
        },
        { href: at('ratings'), label: labels.ratings, icon: 'ratings' },
      ],
    },
    {
      id: 'community',
      zone: 'admin',
      title: labels.groups.community,
      items: [
        { href: at('users'), label: labels.users, icon: 'users', adminOnly: true },
        {
          href: at('certificates'),
          label: labels.certificates,
          icon: 'certificates',
          adminOnly: true,
        },
        { href: at('donations'), label: labels.donations, icon: 'donations', adminOnly: true },
      ],
    },
    {
      id: 'platform',
      zone: 'admin',
      title: labels.groups.platform,
      items: [
        { href: at('api-keys'), label: labels.apiKeys, icon: 'apiKeys' },
        { href: at('site'), label: labels.site, icon: 'site', adminOnly: true },
        { href: at('system'), label: labels.system, icon: 'system', adminOnly: true },
      ],
    },
  ];

  return groups
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => isAdmin || !item.adminOnly)
        .map(({ adminOnly: _adminOnly, ...item }) => item),
    }))
    .filter((group) => group.items.length > 0);
}

/** Indica si el enlace corresponde a la ruta actual. */
export function isNavItemActive(item: Pick<StudioNavItem, 'href' | 'exact'>, pathname: string) {
  if (item.exact) return pathname === item.href || pathname.startsWith(`${item.href}/courses/`);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}
