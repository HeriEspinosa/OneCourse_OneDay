import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ShieldAlert } from 'lucide-react';
import { BRAND, type Locale } from '@one/core';
import { getDb } from '@one/db';
import { Logo } from '@one/ui';
import { LocaleSwitcher } from '@/components/site/locale-switcher';
import { ThemeToggle } from '@/components/site/theme-toggle';
import { CommandPalette, type CommandSection } from '@/components/studio/command-palette';
import { StudioSidebar, type StudioNavGroup } from '@/components/studio/sidebar';
import { ToastProvider } from '@/components/studio/toast';
import { fmt, getMessages } from '@/i18n';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { canEdit } from '@/lib/session';
import { getStudioUser } from '@/lib/studio-auth';

export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } };

// Studio depende de la sesión en cada petición: no se valida como navegación instantánea.
export const instant = false;

async function Gate({ children, locale }: { children: React.ReactNode; locale: Locale }) {
  const user = await getStudioUser();
  if (!user) redirect(routes.signIn(locale, routes.studio(locale)));
  if (!canEdit(user)) {
    const t = getMessages(locale).studio.gate;
    return (
      <div className="container-one py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-warn" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold">{t.title}</h1>
          <p className="mt-2 text-muted">{fmt(t.lead, { email: user.email, role: user.role })}</p>
          <pre className="mt-4 rounded-xl bg-ink p-3 text-left font-mono text-sm text-paper">
            pnpm admin:grant {user.email} EDITOR
          </pre>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

/** Construye la barra lateral con los grupos Editorial y Administración y el contador de pendientes. */
async function StudioNav({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const labels = t.studio.nav;
  const [user, pendingCount, openFeedbackCount] = await Promise.all([
    getStudioUser(),
    getDb()
      .course.count({ where: { status: 'REVIEW' } })
      .catch(() => 0),
    getDb()
      .conceptFeedback.count({ where: { status: 'OPEN' } })
      .catch(() => 0),
  ]);
  const isAdmin = user?.role === 'ADMIN';
  const feedbackLabel = locale === 'en' ? 'Feedback' : 'Feedback';

  const groups: StudioNavGroup[] = [
    {
      title: labels.editorialGroup,
      items: [
        {
          href: routes.studio(locale),
          label: labels.courses,
          icon: 'courses',
          exact: true,
          badge: pendingCount,
        },
        { href: routes.studio(locale, 'import'), label: labels.import, icon: 'import' },
        { href: routes.studio(locale, 'media'), label: labels.media, icon: 'media' },
        { href: routes.studio(locale, 'taxonomy'), label: labels.graph, icon: 'graph' },
        { href: routes.studio(locale, 'paths'), label: labels.paths, icon: 'paths' },
        { href: routes.studio(locale, 'analytics'), label: labels.analytics, icon: 'analytics' },
        {
          href: routes.studio(locale, 'feedback'),
          label: feedbackLabel,
          icon: 'feedback',
          badge: openFeedbackCount,
        },
      ],
    },
    {
      title: labels.adminGroup,
      items: isAdmin
        ? [
            { href: routes.studio(locale, 'users'), label: labels.users, icon: 'users' },
            {
              href: routes.studio(locale, 'certificates'),
              label: labels.certificates,
              icon: 'certificates',
            },
            {
              href: routes.studio(locale, 'donations'),
              label: locale === 'en' ? 'Donations' : 'Donaciones',
              icon: 'donations',
            },
            {
              href: routes.studio(locale, 'donations'),
              label: locale === 'en' ? 'Donations' : 'Donaciones',
              icon: 'donations',
            },
            { href: routes.studio(locale, 'api-keys'), label: labels.apiKeys, icon: 'apiKeys' },
            { href: routes.studio(locale, 'site'), label: labels.site, icon: 'site' },
            { href: routes.studio(locale, 'system'), label: labels.system, icon: 'system' },
          ]
        : [{ href: routes.studio(locale, 'api-keys'), label: labels.apiKeys, icon: 'apiKeys' }],
    },
  ];

  return (
    <StudioSidebar
      groups={groups}
      navLabel={labels.navLabel}
      openLabel={labels.openMenu}
      closeLabel={labels.closeMenu}
    />
  );
}

/** Insignia de rol en la barra superior de Studio (lectura dinámica dentro de Suspense). */
async function StudioRoleBadge({ locale }: { locale: Locale }) {
  const user = await getStudioUser();
  if (!user) return null;
  const t = getMessages(locale);
  const roleLabel = t.nav.roles[user.role];
  return (
    <span
      className={
        user.role === 'ADMIN'
          ? 'hidden rounded-full bg-sun-soft px-2.5 py-0.5 text-xs font-bold text-sun-strong sm:inline-flex'
          : 'hidden rounded-full bg-sky-soft px-2.5 py-0.5 text-xs font-bold text-sky-strong sm:inline-flex'
      }
      title={user.email}
    >
      {roleLabel}
    </span>
  );
}

export default async function StudioLayout({ children }: LayoutProps<'/[locale]'>) {
  const { locale, t } = await getT();
  const labels = t.studio.nav;
  const sections: CommandSection[] = [
    { href: routes.studio(locale), label: labels.courses },
    { href: routes.studio(locale, 'import'), label: labels.import },
    { href: routes.studio(locale, 'media'), label: labels.media },
    { href: routes.studio(locale, 'taxonomy'), label: labels.graph },
    { href: routes.studio(locale, 'paths'), label: labels.paths },
    { href: routes.studio(locale, 'analytics'), label: labels.analytics },
    { href: routes.studio(locale, 'feedback'), label: 'Feedback' },
    { href: routes.studio(locale, 'users'), label: labels.users },
    { href: routes.studio(locale, 'certificates'), label: labels.certificates },
    {
      href: routes.studio(locale, 'donations'),
      label: locale === 'en' ? 'Donations' : 'Donaciones',
    },
    {
      href: routes.studio(locale, 'donations'),
      label: locale === 'en' ? 'Donations' : 'Donaciones',
    },
    { href: routes.studio(locale, 'api-keys'), label: labels.apiKeys },
    { href: routes.studio(locale, 'site'), label: labels.site },
    { href: routes.studio(locale, 'system'), label: labels.system },
  ];

  return (
    <ToastProvider>
      <div className="min-h-dvh bg-paper">
        <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
          <div className="flex h-14 items-center gap-3 px-4 sm:px-6">
            <Link href={routes.studio(locale)} className="flex shrink-0 items-center gap-2">
              <Logo name={BRAND.name} compactName={BRAND.compactName} responsive />
              <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-on-sun">
                Studio
              </span>
            </Link>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <CommandPalette
                locale={locale}
                sections={sections}
                labels={t.studio.command}
                statusLabels={t.studio.status}
                closeLabel={t.studio.common.close}
              />
              <LocaleSwitcher locale={locale} label={t.nav.language} />
              <ThemeToggle label={t.nav.theme} />
              <Suspense fallback={null}>
                <StudioRoleBadge locale={locale} />
              </Suspense>
              <Link
                href={routes.home(locale)}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-muted hover:bg-paper hover:text-ink"
              >
                {labels.viewSite}
              </Link>
            </div>
          </div>
        </header>

        <div className="lg:grid lg:grid-cols-[15rem_1fr]">
          <Suspense
            fallback={
              <aside className="hidden border-r border-line bg-card p-4 lg:block">
                <div className="space-y-2">
                  <div className="h-8 animate-pulse rounded-xl bg-paper" />
                  <div className="h-8 animate-pulse rounded-xl bg-paper" />
                  <div className="h-8 animate-pulse rounded-xl bg-paper" />
                </div>
              </aside>
            }
          >
            <StudioNav locale={locale} />
          </Suspense>

          <main id="main" className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
              <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-card" />}>
                <Gate locale={locale}>{children}</Gate>
              </Suspense>
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
