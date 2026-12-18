import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ShieldAlert } from 'lucide-react';
import { BRAND } from '@one/core';
import { Logo } from '@one/ui';
import { fmt, getMessages } from '@/i18n';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { canEdit, getSessionUser } from '@/lib/session';

export const metadata: Metadata = { title: 'Studio', robots: { index: false, follow: false } };

// Studio depende de la sesión en cada petición: no se valida como navegación instantánea.
export const instant = false;

async function Gate({ children, locale }: { children: React.ReactNode; locale: 'es' | 'en' }) {
  const user = await getSessionUser({ fresh: true });
  if (!user) redirect(routes.signIn(locale, routes.studio(locale)));
  if (!canEdit(user)) {
    const t = getMessages(locale).studio.gate;
    return (
      <div className="container-one py-20">
        <div className="card mx-auto max-w-lg p-8 text-center">
          <ShieldAlert className="mx-auto size-10 text-warn" aria-hidden />
          <h1 className="mt-4 text-2xl font-bold">{t.title}</h1>
          <p className="mt-2 text-muted">{fmt(t.lead, { email: user.email, role: user.role })}</p>
          <pre className="mt-4 rounded-xl bg-ink p-3 text-left font-mono text-sm text-paper">pnpm admin:grant {user.email} EDITOR</pre>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

export default async function StudioLayout({ children }: LayoutProps<'/[locale]'>) {
  const { locale, t } = await getT();
  const labels = t.studio.nav;
  const nav = [
    { href: routes.studio(locale), label: labels.courses },
    { href: routes.studio(locale, 'taxonomy'), label: labels.graph },
    { href: routes.studio(locale, 'paths'), label: labels.paths },
    { href: routes.studio(locale, 'api-keys'), label: labels.apiKeys },
  ];
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-card">
        <div className="container-one flex h-14 items-center gap-6">
          <Link href={routes.studio(locale)} className="flex shrink-0 items-center gap-2">
            <Logo name={BRAND.name} compactName={BRAND.compactName} responsive />
            <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-bold text-on-sun">Studio</span>
          </Link>
          <nav className="flex gap-1 text-sm font-medium">
            {nav.map((item) => (
              <Link key={item.href} href={item.href} className="rounded-full px-3 py-1.5 text-ink-soft hover:bg-paper hover:text-ink">
                {item.label}
              </Link>
            ))}
          </nav>
          <Link href={routes.home(locale)} className="ml-auto text-sm text-muted hover:text-ink">
            {labels.viewSite}
          </Link>
        </div>
      </header>
      <main id="main" className="container-one py-8">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-card" />}>
          <Gate locale={locale}>{children}</Gate>
        </Suspense>
      </main>
    </div>
  );
}
