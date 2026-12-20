import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ArrowRight, Route, Users } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import { getDb, listUserOrganizations } from '@one/db';
import { PageHero } from '@/components/catalog/bits';
import { CreateTeamForm } from '@/components/teams/create-team-form';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getSessionUser } from '@/lib/session';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return pageMetadata({
    locale,
    title: isEn ? 'Teams & Organizations' : 'Equipos y organizaciones',
    description: isEn
      ? 'Assign ONE paths to your team and track verified progress and certificates.'
      : 'Asigna rutas ONE a tu equipo y sigue el progreso real y certificados verificables.',
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.teams(l)])),
    noindex: true,
  });
}

async function TeamsContent({ locale }: { locale: Locale }) {
  const isEn = locale === 'en';
  const user = await getSessionUser();
  if (!user) redirect(routes.signIn(locale, routes.teams(locale)));

  const orgs = await listUserOrganizations(getDb(), user.id);

  return (
    <div className="space-y-8">
      {orgs.length ? (
        <ul className="grid gap-4 md:grid-cols-2">
          {orgs.map((org) => (
            <li key={org.id}>
              <Link href={routes.team(locale, org.slug)} className="card card-hover block p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-sky-soft px-2.5 py-0.5 text-xs font-bold text-sky-strong">
                    {org.role}
                  </span>
                  <ArrowRight className="size-4 text-muted" aria-hidden />
                </div>
                <h2 className="mt-3 text-xl font-bold">{org.name}</h2>
                <p className="mt-2 flex items-center gap-4 text-sm text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Users className="size-4" aria-hidden /> {org.memberCount}{' '}
                    {isEn ? 'members' : 'miembros'}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Route className="size-4" aria-hidden /> {org.assignmentCount}{' '}
                    {isEn ? 'paths' : 'rutas'}
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      <CreateTeamForm locale={locale} />
    </div>
  );
}

export default async function TeamsPage() {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return (
    <>
      <PageHero
        title={isEn ? 'Teams & Organizations' : 'Equipos y organizaciones'}
        lead={
          isEn
            ? 'Manage members, assign ONE learning paths, and monitor verified completion.'
            : 'Gestiona miembros, asigna rutas ONE y supervisa el progreso con evidencia real.'
        }
      />
      <div className="container-one py-10">
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-card" />}>
          <TeamsContent locale={locale} />
        </Suspense>
      </div>
    </>
  );
}
