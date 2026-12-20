import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowLeft } from 'lucide-react';
import { type Locale } from '@one/core';
import { getDb, getOrganizationMembership, getOrganizationTeamDashboard } from '@one/db';
import { TeamDashboardClient } from '@/components/teams/team-dashboard-client';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';

export const instant = false;

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function TeamDetail({ slug, locale }: { slug: string; locale: Locale }) {
  const isEn = locale === 'en';
  const { getSessionUser } = await import('@/lib/session');
  const user = await getSessionUser({ fresh: true });
  if (!user) redirect(routes.signIn(locale, routes.team(locale, slug)));

  const db = getDb();
  const orgRow = await db.organization.findUnique({ where: { slug }, select: { id: true } });
  if (!orgRow) notFound();

  const membership = await getOrganizationMembership(db, orgRow.id, user.id);
  if (!membership && user.role !== 'ADMIN') notFound();

  const canManage = user.role === 'ADMIN' || membership?.role === 'OWNER' || membership?.role === 'MANAGER';

  const [dashboard, allPaths] = await Promise.all([
    getOrganizationTeamDashboard(db, orgRow.id, locale),
    db.path.findMany({
      orderBy: { order: 'asc' },
      include: { translations: true },
    }),
  ]);
  if (!dashboard) notFound();

  const availablePaths = allPaths.map((p) => {
    const tr = p.translations.find((t) => t.locale === locale) ?? p.translations[0];
    return { id: p.id, title: tr?.title ?? p.key };
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6">
        <div>
          <Link href={routes.teams(locale)} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> {isEn ? 'All teams' : 'Todos los equipos'}
          </Link>
          <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">{dashboard.name}</h1>
          <p className="mt-1 font-mono text-xs text-muted">
            {dashboard.slug} · {isEn ? 'Plan:' : 'Plan:'} {dashboard.subscription?.tier ?? 'FREE'}
          </p>
        </div>
        <Link href={routes.pricing(locale)} className="btn btn-ghost text-sm">
          {isEn ? 'Manage team plan' : 'Gestionar plan del equipo'}
        </Link>
      </header>

      <TeamDashboardClient
        organizationId={dashboard.id}
        locale={locale}
        canManage={canManage}
        assignments={dashboard.assignments.map((a) => ({
          ...a,
          dueDate: a.dueDate ? a.dueDate.toISOString() : null,
        }))}
        members={dashboard.members.map((m) => ({
          userId: m.userId,
          name: m.name,
          email: m.email,
          role: m.role,
          oneDays: m.oneDays,
          certificatesCount: m.certificatesCount,
          pathProgress: m.pathProgress,
        }))}
        availablePaths={availablePaths}
      />
    </div>
  );
}

export default async function TeamDetailPage({ params }: PageProps<'/[locale]/teams/[slug]'>) {
  const locale = await getLocale();
  const { slug } = await params;
  return (
    <div className="container-one py-10">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-card" />}>
        <TeamDetail slug={slug} locale={locale} />
      </Suspense>
    </div>
  );
}
