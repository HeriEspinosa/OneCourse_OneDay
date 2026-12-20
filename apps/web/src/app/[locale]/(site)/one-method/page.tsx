import type { Metadata } from 'next';
import Link from 'next/link';
import { BadgeCheck, CalendarDays, Lightbulb, ShieldCheck, Sprout } from 'lucide-react';
import { LOCALES } from '@one/core';
import { LogoMark } from '@one/ui';
import { CertificationRules } from '@/components/certification/certification-rules';
import { OneCycleStrip } from '@/components/one/one-cycle-strip';
import { JsonLd } from '@/components/seo/json-ld';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { breadcrumbLd, methodLd, pageMetadata } from '@/lib/seo';

const LAW_ICONS = [Lightbulb, Sprout, CalendarDays];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: `${t.method.title}: ${t.one.tagline}`,
    description: t.method.lead,
    type: 'article',
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.method(l)])),
  });
}

export default async function MethodPage() {
  const locale = await getLocale();
  const t = getMessages(locale);

  return (
    <>
      <JsonLd
        data={[
          methodLd(locale),
          breadcrumbLd([
            { name: t.nav.home, href: routes.home(locale) },
            { name: t.method.title, href: routes.method(locale) },
          ]),
        ]}
      />

      <section className="sunrise relative overflow-hidden border-b border-line">
        <div className="container-one py-20 text-center sm:py-28">
          <LogoMark className="mx-auto size-16" />
          <p className="eyebrow mt-6">{t.method.title}</p>
          <h1 className="mx-auto mt-3 max-w-4xl text-5xl font-extrabold leading-[1.02] sm:text-7xl">
            {t.one.tagline}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted sm:text-xl">{t.method.lead}</p>
        </div>
      </section>

      <article className="container-one">
        <section className="mx-auto max-w-3xl py-16">
          <h2 className="eyebrow">{t.method.manifestoTitle}</h2>
          <div className="mt-6 space-y-5 font-display text-2xl font-semibold leading-snug sm:text-3xl">
            {t.method.manifesto.map((line, i) => (
              <p key={i} className={i === 0 ? 'text-ink' : 'text-ink-soft'}>
                {line}
              </p>
            ))}
          </div>
        </section>

        <section className="py-10">
          <h2 className="text-3xl font-bold sm:text-4xl">{t.method.lawsTitle}</h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {t.one.laws.map((law, i) => {
              const Icon = LAW_ICONS[i]!;
              return (
                <li key={law.title} className="card p-6">
                  <span className="font-display text-sm font-extrabold text-muted">0{i + 1}</span>
                  <Icon className="mt-3 size-7 text-sun-strong" aria-hidden />
                  <h3 className="mt-3 text-2xl font-extrabold">{law.title}</h3>
                  <p className="mt-2 text-muted">{law.text}</p>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="py-16">
          <h2 className="text-3xl font-bold sm:text-4xl">{t.method.cycleTitle}</h2>
          <p className="mt-2 max-w-2xl text-muted">{t.method.cycleLead}</p>
          <div className="mt-8">
            <OneCycleStrip locale={locale} />
          </div>
        </section>

        <section id="certificacion" className="scroll-mt-24 py-16">
          <p className="eyebrow">{t.certification.eyebrow}</p>
          <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t.certification.title}</h2>
          <p className="mt-2 max-w-2xl text-muted">{t.certification.lead}</p>
          <div className="mt-8">
            <CertificationRules locale={locale} headingLevel={3} />
          </div>
          <Link href={routes.certificates(locale)} className="btn btn-ghost mt-8">
            {t.certification.page.verifyTitle} →
          </Link>
        </section>

        <section className="grid gap-6 py-10 lg:grid-cols-2">
          <div className="card p-8">
            <ShieldCheck className="size-8 text-sprout" aria-hidden />
            <h2 className="mt-4 text-2xl font-bold">{t.method.rigorTitle}</h2>
            <ul className="mt-4 space-y-3">
              {t.method.rigor.map((item) => (
                <li key={item} className="flex gap-3 text-ink-soft">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sprout" aria-hidden />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="card bg-ink p-8 text-paper">
            <BadgeCheck className="size-8 text-sun" aria-hidden />
            <h2 className="mt-4 text-2xl font-bold">{t.method.guaranteeTitle}</h2>
            <p className="mt-4 text-lg opacity-85">{t.method.guarantee}</p>
            <Link href={routes.courses(locale)} className="btn btn-sun mt-8">
              {t.method.cta} →
            </Link>
          </div>
        </section>
      </article>
    </>
  );
}
