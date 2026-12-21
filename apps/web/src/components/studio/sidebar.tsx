'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookOpen,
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
  Users,
  X,
} from 'lucide-react';
import { cn } from '@one/ui';
import { useDismissOnOutside, type DismissReason } from '@/lib/use-dismiss-on-outside';

export type NavIconKey =
  | 'courses'
  | 'import'
  | 'media'
  | 'graph'
  | 'paths'
  | 'analytics'
  | 'feedback'
  | 'users'
  | 'certificates'
  | 'donations'
  | 'apiKeys'
  | 'site'
  | 'system';

export interface StudioNavItem {
  href: string;
  label: string;
  icon: NavIconKey;
  exact?: boolean;
  /** Contador opcional mostrado junto al enlace (fuera del texto del enlace para no alterar su nombre accesible). */
  badge?: number;
}

export interface StudioNavGroup {
  title: string;
  items: StudioNavItem[];
}

interface Props {
  groups: StudioNavGroup[];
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
  users: Users,
  certificates: Award,
  donations: Heart,
  apiKeys: KeyRound,
  site: Globe,
  system: Settings,
};

/**
 * Barra lateral de navegación de Studio.
 * Usa un ÚNICO elemento <nav> que se adapta por CSS a barra fija en escritorio y panel desplegable en móvil.
 */
export function StudioSidebar({ groups, navLabel, openLabel, closeLabel }: Props) {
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

  const isActive = (item: StudioNavItem) => {
    if (item.exact) return pathname === item.href || pathname.startsWith(`${item.href}/courses/`);
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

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
          'space-y-6 overflow-y-auto bg-card p-4 lg:block lg:h-full',
          open ? 'block border-b border-line' : 'hidden',
        )}
      >
        {groups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-muted">
              {group.title}
            </p>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = ICONS[item.icon];
                const active = isActive(item);
                return (
                  <li key={item.href} className="flex items-center gap-1">
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setOpen(false)}
                      className={cn(
                        'flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition',
                        active
                          ? 'bg-ink text-paper'
                          : 'text-ink-soft hover:bg-paper hover:text-ink',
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
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
