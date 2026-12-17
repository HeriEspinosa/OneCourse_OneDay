import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LOCALES, normalizeCertificateCode, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { CertificationRules } from '@/components/certification/certification-rules';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale).certification;
  return pageMetadata({
    locale,
    title: t.title,
    description: t.lead,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.certificates(l)])),
  });
}

const firstParam = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value)?.trim() ?? '';

/**
 * - `?code=…`: valida el formato y lleva a la página del certificado.
 * - `?missing=…`: lo pone el Proxy al reescribir aquí, con estado 404, un código que no existe.
 */
async function VerifyForm({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: PageProps<'/[locale]/certificates'>['searchParams'];
}) {
  const t = getMessages(locale).certification.page;
  const params = await searchParams;
  const missing = firstParam(params.missing).slice(0, 64);
  const input = missing || firstParam(params.code);
  const code = !missing && input ? normalizeCertificateCode(input) : null;
  if (code) redirect(routes.certificate(locale, code));

  return (
    <form action={routes.certificates(locale)} method="get" className="card mt-8 max-w-xl p-5">
      <label htmlFor="code" className="font-semibold">
        {t.verifyLabel}
      </label>
      <div className="mt-2 flex flex-wrap gap-2">
        <input
          id="code"
          name="code"
          defaultValue={input}
          required
          autoComplete="off"
          spellCheck={false}
          placeholder="ONE-R-XXXX-XXXX-XXXX"
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-4 py-2.5 font-mono uppercase"
        />
        <button type="submit" className="btn btn-primary">
          {t.verifyButton}
        </button>
      </div>
      {input ? (
        <p role="alert" className="mt-3 text-sm text-danger">
          {t.notFound}
        </p>
      ) : null}
    </form>
  );
}

export default async function CertificatesPage({
  searchParams,
}: PageProps<'/[locale]/certificates'>) {
  const locale = await getLocale();
  const t = getMessages(locale).certification;
  return (
    <>
      <PageHero eyebrow={t.eyebrow} title={t.title} lead={t.lead}>
        <h2 className="mt-8 text-xl font-bold">{t.page.verifyTitle}</h2>
        <p className="mt-1 text-muted">{t.page.verifyLead}</p>
        <Suspense fallback={<div className="card mt-8 h-32 max-w-xl animate-pulse" />}>
          <VerifyForm locale={locale} searchParams={searchParams} />
        </Suspense>
      </PageHero>
      <div className="container-one py-12">
        <CertificationRules locale={locale} />
        <section className="mt-10 max-w-3xl">
          <h2 className="text-2xl font-bold">{t.verifyTitle}</h2>
          <p className="mt-2 text-ink-soft">{t.verifyText}</p>
        </section>
      </div>
    </>
  );
}
