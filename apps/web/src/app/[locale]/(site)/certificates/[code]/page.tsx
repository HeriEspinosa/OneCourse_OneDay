import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { BadgeCheck, CheckCircle2, ShieldAlert } from 'lucide-react';
import { BRAND, LOCALES, LOCALE_META, type Locale } from '@one/core';
import { CertificateSeal } from '@one/ui';
import { PrintButton } from '@/components/certification/print-button';
import { JsonLd } from '@/components/seo/json-ld';
import { fmt, formatMinutes, getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getCertificates } from '@/lib/services';
import { absolute } from '@/lib/site';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale).certification;
  // Un certificado lleva el nombre de una persona: se verifica con el enlace, pero no se indexa.
  return pageMetadata({
    locale,
    title: t.page.verifyTitle,
    description: t.verifyText,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.certificates(l)])),
    useSegmentOgImage: true,
    noindex: true,
  });
}

const formatDate = (iso: string, locale: Locale) =>
  new Intl.DateTimeFormat(LOCALE_META[locale].hreflang, {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(iso));

function linkedInUrl(params: { title: string; issuedAt: string; url: string; code: string }) {
  const date = new Date(params.issuedAt);
  const query = new URLSearchParams({
    startTask: 'CERTIFICATION_NAME',
    name: params.title,
    organizationName: BRAND.name,
    issueYear: String(date.getUTCFullYear()),
    issueMonth: String(date.getUTCMonth() + 1),
    certUrl: params.url,
    certId: params.code,
  });
  return `https://www.linkedin.com/profile/add?${query}`;
}

async function Certificate({
  locale,
  params,
}: {
  locale: Locale;
  params: PageProps<'/[locale]/certificates/[code]'>['params'];
}) {
  const t = getMessages(locale).certification;
  const p = t.page;
  const cert = await getCertificates().verify(decodeURIComponent((await params).code), locale);
  if (!cert) notFound();

  const url = absolute(routes.certificate(locale, cert.code));
  const kindLabel = cert.kind === 'PATH' ? p.kindPath : p.kindSpec;
  const revoked = Boolean(cert.revokedAt);
  const target = cert.slug
    ? cert.kind === 'PATH'
      ? routes.path(locale, cert.slug)
      : routes.specialization(locale, cert.slug)
    : null;
  const stats = [
    { label: p.score, value: `${Math.round(cert.score * 100)} %` },
    { label: p.duration, value: formatMinutes(cert.minutes, locale) },
    { label: p.days, value: String(cert.evidence.activeDays) },
    { label: p.concepts, value: String(cert.evidence.concepts) },
  ];

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'EducationalOccupationalCredential',
          name: `${kindLabel}: ${cert.title}`,
          description: cert.summary,
          credentialCategory: kindLabel,
          url,
          identifier: cert.code,
          dateCreated: cert.issuedAt,
          recognizedBy: {
            '@type': 'EducationalOrganization',
            name: BRAND.name,
            url: absolute(routes.home(locale)),
          },
          ...(cert.outcomes.length ? { competencyRequired: cert.outcomes } : {}),
        }}
      />

      <div
        className={`border-b ${revoked ? 'border-danger/30 bg-danger-soft' : 'border-line bg-sprout-soft'} print:hidden`}
      >
        <div className="container-one flex flex-wrap items-center gap-3 py-3" role="status">
          {revoked ? (
            <ShieldAlert className="size-5 text-danger" aria-hidden />
          ) : (
            <BadgeCheck className="size-5 text-sprout-strong" aria-hidden />
          )}
          <p className="font-semibold">{revoked ? p.revoked : p.valid}</p>
          <p className="text-sm text-ink-soft">
            {revoked
              ? fmt(p.revokedText, { date: formatDate(cert.revokedAt!, locale) })
              : p.validText}
          </p>
        </div>
      </div>

      <div className="container-one py-10 print:py-0">
        <article
          className={`card relative mx-auto max-w-4xl overflow-hidden p-8 text-center sm:p-14 print:border-2 print:shadow-none ${revoked ? 'opacity-70' : ''}`}
        >
          <div
            className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-sun via-sky to-sprout"
            aria-hidden
          />
          <CertificateSeal title={BRAND.name} />
          <p className="eyebrow mt-5">{kindLabel}</p>
          <p className="mt-8 text-sm uppercase tracking-widest text-muted">{p.awardedTo}</p>
          <h1 className="mt-2 font-display text-4xl font-extrabold sm:text-5xl">
            {cert.recipientName}
          </h1>
          <p className="mt-6 text-muted">{p.reason}</p>
          <h2 className="mx-auto mt-2 max-w-2xl text-2xl font-bold sm:text-3xl">
            {target ? (
              <Link href={target} className="hover:underline">
                {cert.title}
              </Link>
            ) : (
              cert.title
            )}
          </h2>
          {cert.summary ? (
            <p className="mx-auto mt-3 max-w-2xl text-ink-soft">{cert.summary}</p>
          ) : null}

          <dl className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-2xl border border-line p-4">
                <dt className="text-xs uppercase tracking-wide text-muted">{s.label}</dt>
                <dd className="mt-1 font-display text-2xl font-extrabold">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mx-auto mt-10 grid max-w-3xl gap-8 text-left sm:grid-cols-2">
            {cert.paths.length ? (
              <section>
                <h3 className="font-bold">{p.paths}</h3>
                <ul className="mt-2 space-y-1 text-sm">
                  {cert.paths.map((path) => (
                    <li key={path.key} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sprout" aria-hidden />
                      {path.certificateCode ? (
                        <Link
                          href={routes.certificate(locale, path.certificateCode)}
                          className="hover:underline"
                        >
                          {path.title}
                        </Link>
                      ) : (
                        path.title
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
            <section>
              <h3 className="font-bold">{p.courses}</h3>
              <ul className="mt-2 space-y-1 text-sm">
                {cert.courses.map((c) => (
                  <li key={c.key} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sprout" aria-hidden />
                    {c.slug ? (
                      <Link href={routes.course(locale, c.slug)} className="hover:underline">
                        {c.title}
                      </Link>
                    ) : (
                      c.title
                    )}
                  </li>
                ))}
              </ul>
            </section>
            {cert.outcomes.length ? (
              <section className="sm:col-span-2">
                <h3 className="font-bold">{p.outcomes}</h3>
                <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  {cert.outcomes.map((o) => (
                    <li key={o} className="flex gap-2">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sprout" aria-hidden />{' '}
                      {o}
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className="mt-12 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6 text-left text-sm">
            <div>
              <p className="text-muted">{p.issued}</p>
              <p className="font-semibold">{formatDate(cert.issuedAt, locale)}</p>
            </div>
            <div>
              <p className="text-muted">{p.code}</p>
              <p className="font-mono font-semibold">{cert.code}</p>
            </div>
            <div className="max-w-xs">
              <p className="text-muted">{p.share}</p>
              <p className="break-all font-mono text-xs">{url}</p>
            </div>
          </div>
          <p className="mt-4 text-left text-xs text-muted">
            {fmt(p.rules, { n: cert.rulesVersion })}{' '}
            <Link href={routes.certificates(locale)} className="underline print:no-underline">
              {t.howLink}
            </Link>
          </p>
        </article>

        {!revoked ? (
          <div className="mx-auto mt-6 flex max-w-4xl flex-wrap justify-center gap-3 print:hidden">
            <PrintButton label={p.print} />
            <a
              href={linkedInUrl({
                title: `${kindLabel}: ${cert.title}`,
                issuedAt: cert.issuedAt,
                url,
                code: cert.code,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              {p.linkedin}
            </a>
          </div>
        ) : null}
      </div>
    </>
  );
}

export default async function CertificatePage({
  params,
}: PageProps<'/[locale]/certificates/[code]'>) {
  const locale = await getLocale();
  return (
    <Suspense
      fallback={
        <div className="container-one py-10">
          <div className="card mx-auto h-[36rem] max-w-4xl animate-pulse" />
        </div>
      }
    >
      <Certificate locale={locale} params={params} />
    </Suspense>
  );
}
