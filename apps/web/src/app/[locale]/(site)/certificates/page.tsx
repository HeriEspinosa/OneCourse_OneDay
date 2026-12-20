import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { LOCALES, normalizeCertificateCode, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { CertificationRules } from '@/components/certification/certification-rules';
import { VerifyForm } from '@/components/certification/verify-form';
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

/** `?code=…`: si el formato es válido, lleva a la página del certificado (allí el Proxy decide 200 o 404). */
async function CodeRedirect({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: PageProps<'/[locale]/certificates'>['searchParams'];
}) {
  const t = getMessages(locale).certification.page;
  const { code: param } = await searchParams;
  const input = (Array.isArray(param) ? param[0] : param)?.trim() ?? '';
  const code = input ? normalizeCertificateCode(input) : null;
  if (code) redirect(routes.certificate(locale, code));
  // Formato inválido: se queda aquí con lo escrito y el aviso.
  return (
    <VerifyForm
      action={routes.certificates(locale)}
      labels={t}
      defaultValue={input}
      notFound={Boolean(input)}
    />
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
          <CodeRedirect locale={locale} searchParams={searchParams} />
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
