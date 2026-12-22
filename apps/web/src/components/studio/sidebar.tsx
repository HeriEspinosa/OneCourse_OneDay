'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
  ChevronDown,
  FileUp,
  Globe,
  Heart,
  Image as ImageIcon,
  KeyRound,
  Menu,
  MessageSquareWarning,
  Network,
  Route,
  Settings,
  Star,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@one/ui';
import {
  isNavItemActive,
  type NavIconKey,
  type StudioNavGroup,
  type StudioNavItem,
  type StudioNavZone,
} from '@/lib/studio-nav';
import { useDismissOnOutside, type DismissReason } from '@/lib/use-dismiss-on-outside';
import { usePersistentToggle } from '@/lib/use-persistent-toggle';

interface Props {
  groups: StudioNavGroup[];
  zoneLabels: Record<StudioNavZone, string>;
  navLabel: string;
  openLabel: string;
  closeLabel: string;
}

const ICONS: Record<NavIconKey, typeof BookOpen> = {
  courses: BookOpen,
  import: FileUp,
  media: ImageIcon,
  graph: Network,
  paths: Route,
  analytics: BarChart3,
  feedback: MessageSquareWarning,
  ratings: Star,
  users: Users,
  certificates: Award,
  donations: Heart,
  apiKeys: KeyRound,
  site: Globe,
  system: Settings,
};

const ZONES: StudioNavZone[] = ['editorial', 'admin'];

function NavLink({
  item,
  active,
  onNavigate,
}: {
  item: StudioNavItem;
  active: boolean;
  onNavigate: () => void;
}) {
  const Icon = ICONS[item.icon];
  return (
    <li className="flex items-center gap-1">
      <Link
        href={item.href}
        aria-current={active ? 'page' : undefined}
        onClick={onNavigate}
        className={cn(
          'flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition',
          active ? 'bg-ink text-paper' : 'text-ink-soft hover:bg-paper hover:text-ink',
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        <span className="truncate">{item.label}</span>
      </Link>
      {item.badge && item.badge > 0 ? (
        <span
          aria-hidden
          className="rounded-full bg-sky-soft px-2 py-0.5 text-xs font-bold text-sky-strong"
        >
          {item.badge}
        </span>
      ) : null}
    </li>
  );
}

/**
 * Grupo plegable de la barra lateral.
 * Plegado sigue mostrando el enlace activo (para no perder la ubicación) y la suma de contadores.
 */
function NavGroup({
  group,
  pathname,
  onNavigate,
}: {
  group: StudioNavGroup;
  pathname: string;
  onNavigate: () => void;
}) {
  const [open, , toggle] = usePersistentToggle(`nav:${group.id}`, true);
  const listId = `studio-nav-group-${group.id}`;
  const visibleItems = open
    ? group.items
    : group.items.filter((item) => isNavItemActive(item, pathname));
  const hiddenBadges = open
    ? 0
    : group.items
        .filter((item) => !isNavItemActive(item, pathname))
        .reduce((sum, item) => sum + (item.badge ?? 0), 0);

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={listId}
        className="group flex w-full items-center gap-1.5 rounded-lg px-3 py-1 text-left text-xs font-bold uppercase tracking-wider text-muted hover:text-ink"
      >
        <ChevronDown
          className={cn('size-3.5 shrink-0 transition-transform', !open && '-rotate-90')}
          aria-hidden
        />
        <span className="flex-1 truncate">{group.title}</span>
        {hiddenBadges > 0 ? (
          <span
            aria-hidden
            className="rounded-full bg-sky-soft px-1.5 py-0.5 text-[0.65rem] font-bold normal-case tracking-normal text-sky-strong"
          >
            {hiddenBadges}
          </span>
        ) : null}
      </button>
      <ul id={listId} className={cn('mt-1 space-y-1', !visibleItems.length && 'hidden')}>
        {visibleItems.map((item) => (
          <NavLink
            key={item.href}
            item={item}
            active={isNavItemActive(item, pathname)}
            onNavigate={onNavigate}
          />
        ))}
      </ul>
    </div>
  );
}

/**
 * Barra lateral de navegación de Studio.
 *
 * Paso a paso (guion de video):
 * 1. Arriba la zona «Editorial» (contenido) y debajo «Administración» (plataforma).
 * 2. Cada grupo se contrae con un clic en su título; la preferencia se recuerda.
 * 3. Un grupo plegado sigue mostrando la pantalla actual y un contador con los pendientes ocultos.
 * 4. Usa un ÚNICO <nav> que se adapta por CSS a barra fija en escritorio y panel desplegable en móvil.
 */
export function StudioSidebar({ groups, zoneLabels, navLabel, openLabel, closeLabel }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const asideRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const dismiss = useCallback((reason: DismissReason) => {
    setOpen(false);
    if (reason === 'escape') {
      toggleRef.current?.focus();
    }
  }, []);

  useDismissOnOutside({
    containerRef: asideRef,
    active: open,
    onDismiss: dismiss,
  });

  const closeMobile = useCallback(() => setOpen(false), []);

  return (
    <aside
      ref={asideRef}
      className="lg:sticky lg:top-14 lg:h-[calc(100dvh-3.5rem)] lg:border-r lg:border-line lg:bg-card"
    >
      <div className="flex items-center justify-between border-b border-line bg-card px-4 py-2.5 lg:hidden">
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="studio-sidebar-nav"
          className="btn btn-ghost !px-3 !py-1.5 text-sm"
        >
          {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
          {open ? closeLabel : openLabel}
        </button>
      </div>

      <nav
        id="studio-sidebar-nav"
        aria-label={navLabel}
        className={cn(
          'space-y-5 overflow-y-auto bg-card p-4 lg:block lg:h-full',
          open ? 'block border-b border-line' : 'hidden',
        )}
      >
        {ZONES.map((zone) => {
          const zoneGroups = groups.filter((group) => group.zone === zone);
          if (!zoneGroups.length) return null;
          return (
            <div
              key={zone}
              className={cn('space-y-3', zone === 'admin' && 'border-t border-line pt-4')}
            >
              <p className="px-3 font-display text-sm font-extrabold text-ink">
                {zoneLabels[zone]}
              </p>
              {zoneGroups.map((group) => (
                <NavGroup
                  key={group.id}
                  group={group}
                  pathname={pathname}
                  onNavigate={closeMobile}
                />
              ))}
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
