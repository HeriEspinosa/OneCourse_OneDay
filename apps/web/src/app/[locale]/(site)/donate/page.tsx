import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { CheckCircle2, Heart, Server, ShieldCheck, Sparkles } from 'lucide-react';
import { BRAND, LOCALES, type Locale } from '@one/core';
import { getDb, listUserDonations } from '@one/db';
import { PageHero } from '@/components/catalog/bits';
import { DonateForm } from '@/components/site/donate-form';
import { getLocale } from '@/i18n/server';
import { getStats } from '@/lib/data';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getSessionUser } from '@/lib/session';
import { getDonationPriceId, isStripeEnabled } from '@/lib/stripe';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const isEn = locale === 'en';
  const { courses } = await getStats(locale);
  return pageMetadata({
    locale,
    title: isEn ? `Support ${BRAND.name}` : `Apoyar ${BRAND.name}`,
    description: isEn
      ? `OneCourse OneDay, its ${courses} courses, verifiable certificates and teams are 100% free. Support infrastructure and new courses with a voluntary donation.`
      : `OneCourse OneDay, sus ${courses} cursos, certificados verificables y equipos son 100 % gratuitos. Apoya la infraestructura y nuevos cursos con una donación voluntaria.`,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.donate(l)])),
  });
}

async function DonateSection({
  locale,
  searchParams,
}: {
  locale: Locale;
  searchParams: Promise<{ thanks?: string }>;
}) {
  const isEn = locale === 'en';
  const sp = await searchParams;
  const thanks = sp.thanks === '1';
  const stripeEnabled = isStripeEnabled();
  const hasCustomPrice = Boolean(getDonationPriceId());
  const user = await getSessionUser();
  const donorInfo = user ? await listUserDonations(getDb(), user.id) : null;

  const pillars = isEn
    ? [
        {
          icon: Sparkles,
          title: 'Always 100% free',
          desc: 'Every course, hands-on practice, verifiable certificate, portfolio and team workspace is open at no cost.',
        },
        {
          icon: Server,
          title: 'Real infrastructure costs',
          desc: 'Donations cover isolated code-execution sandboxes (Vercel Sandbox), PostgreSQL (Neon), Redis, email and media hosting.',
        },
        {
          icon: ShieldCheck,
          title: 'Zero ads, zero data selling',
          desc: 'No advertising trackers, no paywalls, and no selling student data — ever.',
        },
      ]
    : [
        {
          icon: Sparkles,
          title: 'Siempre 100 % gratuito',
          desc: 'Todos los cursos, prácticas calificadas en servidor, certificados verificables, portafolios y equipos son abiertos sin costo.',
        },
        {
          icon: Server,
          title: 'Infraestructura real',
          desc: 'Los aportes cubren microVMs aisladas para ejecutar código (Vercel Sandbox), PostgreSQL (Neon), Redis, correos y alojamiento.',
        },
        {
          icon: ShieldCheck,
          title: 'Sin anuncios ni venta de datos',
          desc: 'Sin rastreadores publicitarios, sin muros de pago y sin comercializar los datos de los estudiantes.',
        },
      ];

  return (
    <div className="space-y-10">
      {thanks ? (
        <div className="rounded-2xl border border-sprout/40 bg-sprout-soft p-6 text-sprout-strong">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold">
            <CheckCircle2 className="size-6" aria-hidden />
            {isEn
              ? 'Thank you for supporting OneCourse OneDay!'
              : '¡Muchas gracias por apoyar OneCourse OneDay!'}
          </p>
          <p className="mt-2 text-sm text-ink-soft">
            {isEn
              ? 'Your voluntary contribution helps keep high-rigor, practical education open for everyone.'
              : 'Tu aporte voluntario ayuda a mantener esta plataforma práctica y rigurosa abierta para todos.'}
          </p>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <DonateForm
          locale={locale}
          stripeEnabled={stripeEnabled}
          hasCustomPrice={hasCustomPrice}
          hasDonorPortal={Boolean(donorInfo?.hasStripeCustomer)}
        />

        <aside className="space-y-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="card flex gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-sun-soft text-sun-strong">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div>
                  <h3 className="font-bold">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted">{item.desc}</p>
                </div>
              </div>
            );
          })}

          <div className="card p-5 text-sm">
            <p className="flex items-center gap-2 font-bold">
              <Heart className="size-4 text-sun-strong" aria-hidden />
              {isEn ? 'Prefer to help without donating?' : '¿Prefieres ayudar sin donar?'}
            </p>
            <p className="mt-1 text-muted">
              {isEn
                ? 'Share a course with a colleague, report errors using the feedback button inside any concept, or verify your certificates on LinkedIn.'
                : 'Comparte un curso con un colega, reporta erratas con el botón de feedback en cada concepto o comparte tus certificados en LinkedIn.'}
            </p>
            <Link
              href={routes.courses(locale)}
              className="mt-3 inline-block font-semibold text-sun-strong hover:underline"
            >
              {isEn ? 'Explore all free courses →' : 'Explorar todos los cursos gratis →'}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ thanks?: string }>;
}) {
  const locale = await getLocale();
  const isEn = locale === 'en';

  return (
    <>
      <PageHero
        title={
          isEn
            ? 'Keep OneCourse OneDay free for everyone'
            : 'Ayuda a mantener OneCourse OneDay gratis'
        }
        lead={
          isEn
            ? 'Every course, practice, certificate and team workspace is 100% free. Voluntary donations sustain servers and new courses.'
            : 'Todos los cursos, prácticas, certificados y equipos son 100 % gratuitos. Las donaciones voluntarias sostienen los servidores y nuevos cursos.'
        }
      />
      <div className="container-one py-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-card" />}>
          <DonateSection locale={locale} searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}
