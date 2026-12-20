import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Award, Calendar, CheckCircle2, Flame, ShieldCheck } from 'lucide-react';
import { LOCALES } from '@one/core';
import { getDb, getPublicPortfolio } from '@one/db';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/profiles/[handle]'>): Promise<Metadata> {
  const locale = await getLocale();
  const { handle } = await params;
  const portfolio = await getPublicPortfolio(getDb(), handle);
  if (!portfolio) return { robots: { index: false, follow: false } };
  const isEn = locale === 'en';
  return pageMetadata({
    locale,
    title: isEn ? `${portfolio.name} · ONE Portfolio` : `${portfolio.name} · Portafolio ONE`,
    description: isEn
      ? `${portfolio.certificates.length} verified ONE certificates and ${portfolio.oneDays} ONE learning days.`
      : `${portfolio.certificates.length} certificados ONE verificables y ${portfolio.oneDays} días ONE de práctica.`,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.profile(l, portfolio.handle)])),
    noindex: true,
  });
}

interface CertSnapshot {
  titles?: Record<string, string>;
}

/** Portafolio público opt-in de un estudiante con sus certificados ONE verificables. */
export default async function PublicPortfolioPage({
  params,
}: PageProps<'/[locale]/profiles/[handle]'>) {
  const locale = await getLocale();
  const isEn = locale === 'en';
  const { handle } = await params;
  const portfolio = await getPublicPortfolio(getDb(), handle);
  if (!portfolio) notFound();

  const fmtDate = new Intl.DateTimeFormat(isEn ? 'en-US' : 'es-DO', { dateStyle: 'medium' });

  return (
    <div className="container-one py-12 space-y-10">
      <header className="card flex flex-wrap items-center gap-6 p-6 sm:p-8">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-sun font-display text-2xl font-extrabold text-on-sun">
          {portfolio.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="eyebrow">
            {isEn ? 'Verified ONE Portfolio' : 'Portafolio ONE verificable'}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
            {portfolio.name}
          </h1>
          <p className="mt-1 font-mono text-xs text-muted">
            @{portfolio.handle} · <Calendar className="inline size-3.5" aria-hidden />{' '}
            {isEn ? 'Member since' : 'Miembro desde'} {fmtDate.format(portfolio.memberSince)}
          </p>
        </div>
        <div className="flex gap-6 text-center">
          <div>
            <p className="font-display text-3xl font-extrabold text-sun-strong">
              <Flame className="mr-1 inline size-6" aria-hidden />
              {portfolio.oneDays}
            </p>
            <p className="text-xs text-muted">{isEn ? 'ONE Days' : 'Días ONE'}</p>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold text-sprout-strong">
              <CheckCircle2 className="mr-1 inline size-6" aria-hidden />
              {portfolio.completedCourses}
            </p>
            <p className="text-xs text-muted">{isEn ? 'Courses' : 'Cursos'}</p>
          </div>
          <div>
            <p className="font-display text-3xl font-extrabold text-sky-strong">
              <Award className="mr-1 inline size-6" aria-hidden />
              {portfolio.certificates.length}
            </p>
            <p className="text-xs text-muted">{isEn ? 'Certificates' : 'Certificados'}</p>
          </div>
        </div>
      </header>

      <section>
        <h2 className="text-2xl font-bold">
          {isEn ? 'Verified credentials' : 'Credenciales verificables'}
        </h2>
        {!portfolio.certificates.length ? (
          <p className="mt-4 text-muted">
            {isEn ? 'No certificates earned yet.' : 'Todavía no tiene certificados emitidos.'}
          </p>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {portfolio.certificates.map((cert) => {
              const snap = (cert.snapshot ?? {}) as CertSnapshot;
              const title =
                snap.titles?.[locale] ?? snap.titles?.es ?? snap.titles?.en ?? cert.refKey;
              return (
                <li key={cert.code}>
                  <Link
                    href={routes.certificate(locale, cert.code)}
                    className="card card-hover block p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sprout-soft px-2.5 py-0.5 text-xs font-bold text-sprout-strong">
                        {cert.kind === 'SPECIALIZATION'
                          ? isEn
                            ? 'Specialization'
                            : 'Especialización'
                          : isEn
                            ? 'Learning Path'
                            : 'Ruta'}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-muted">
                        <ShieldCheck className="size-3.5 text-sprout" aria-hidden />
                        {cert.code}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-bold">{title}</h3>
                    <p className="mt-2 text-sm text-muted">
                      {Math.round(cert.score * 100)} % · {fmtDate.format(cert.issuedAt)}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
