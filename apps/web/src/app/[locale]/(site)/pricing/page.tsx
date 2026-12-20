import type { Metadata } from 'next';
import { Suspense } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import { getDb, getEffectivePlan, listUserOrganizations } from '@one/db';
import { PageHero } from '@/components/catalog/bits';
import { PricingAction } from '@/components/site/pricing-actions';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getSessionUser } from '@/lib/session';
import { isStripeEnabled } from '@/lib/stripe';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return pageMetadata({
    locale,
    title: isEn ? 'Plans & Pricing' : 'Planes y precios',
    description: isEn
      ? 'Free open ONE courses, Pro individual certification tools, and Teams B2B learning workspaces.'
      : 'Cursos ONE abiertos gratis, plan Pro individual y espacios B2B para equipos y organizaciones.',
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.pricing(l)])),
  });
}

async function PricingGrid({ locale }: { locale: Locale }) {
  const isEn = locale === 'en';
  const stripeEnabled = isStripeEnabled();
  const user = await getSessionUser();
  const db = getDb();

  const [plan, orgs] = user
    ? await Promise.all([getEffectivePlan(db, user.id), listUserOrganizations(db, user.id)])
    : [null, []];

  const manageableOrgs = orgs
    .filter((o) => o.role === 'OWNER' || o.role === 'MANAGER')
    .map((o) => ({ id: o.id, name: o.name }));

  const plans = [
    {
      tier: 'FREE' as const,
      name: 'Free',
      price: isEn ? '$0' : '$0',
      period: isEn ? 'forever' : 'para siempre',
      desc: isEn ? 'Full access to the ONE Method catalog and hands-on practices.' : 'Acceso abierto al catálogo completo del Método ONE y sus prácticas.',
      features: isEn
        ? [
            '66 bilingual courses (ES & EN)',
            'Server-graded quizzes, code, SQL, HTML/CSS & simulations',
            'Personal ONE-day streak, bookmarks & notes',
            'Verifiable ONE Path & Specialization certificates',
          ]
        : [
            '66 cursos bilingües (ES y EN)',
            'Prácticas calificadas en servidor: quiz, código, SQL, HTML/CSS y simulaciones',
            'Racha de días ONE, marcadores y notas personales',
            'Certificados ONE verificables de Ruta y Especialización',
          ],
    },
    {
      tier: 'PRO' as const,
      name: 'Pro',
      price: isEn ? '$12' : '$12',
      period: isEn ? '/ month' : '/ mes',
      highlight: true,
      desc: isEn ? 'For professionals accelerating certifications and public proof of skill.' : 'Para profesionales que buscan certificar rutas y demostrar dominio.',
      features: isEn
        ? [
            'Everything in Free',
            '7-day spaced-review reminders for ONE-E specializations',
            'Public verified certificate portfolio (/profiles/handle)',
            'Priority sandbox execution & direct support of the catalog',
          ]
        : [
            'Todo lo incluido en Free',
            'Recordatorios automáticos de repaso a los 7 días (ONE-E)',
            'Portafolio público verificable de certificados (/perfiles/handle)',
            'Ejecución prioritaria en sandbox y apoyo directo al catálogo',
          ],
    },
    {
      tier: 'TEAMS' as const,
      name: 'Teams',
      price: isEn ? '$19' : '$19',
      period: isEn ? '/ seat / month' : '/ plaza / mes',
      desc: isEn ? 'B2B workspace to upskill engineering, product and business teams.' : 'Espacio B2B para capacitar equipos de ingeniería, producto y negocio.',
      features: isEn
        ? [
            'Everything in Pro for every seat',
            'Organization dashboard: assign ONE paths with due dates',
            'Real-time verified progress & certificate matrix per member',
            'REST API v1, MCP Server & allowlisted domain embeds',
          ]
        : [
            'Todo lo incluido en Pro para cada miembro',
            'Panel de organización: asigna rutas ONE con fechas objetivo',
            'Matriz de progreso verificado y certificados por miembro',
            'API REST v1, servidor MCP y embeds con lista blanca de dominios',
          ],
    },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {plans.map((p) => (
        <article
          key={p.tier}
          className={`card flex flex-col p-6 sm:p-7 ${p.highlight ? 'border-sun shadow-one' : ''}`}
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-2xl font-extrabold">{p.name}</h2>
            {plan?.tier === p.tier ? (
              <span className="rounded-full bg-sprout-soft px-2.5 py-0.5 text-xs font-bold text-sprout-strong">
                {isEn ? 'Active' : 'Activo'}
              </span>
            ) : p.highlight ? (
              <span className="rounded-full bg-sun-soft px-2.5 py-0.5 text-xs font-bold text-sun-strong">
                {isEn ? 'Popular' : 'Recomendado'}
              </span>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-muted">{p.desc}</p>
          <p className="mt-5 flex items-baseline gap-1.5">
            <span className="font-display text-4xl font-extrabold">{p.price}</span>
            <span className="text-sm text-muted">{p.period}</span>
          </p>
          <ul className="mt-6 flex-1 space-y-2.5 text-sm">
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-sprout" aria-hidden />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <PricingAction
              tier={p.tier}
              locale={locale}
              stripeEnabled={stripeEnabled}
              signedIn={Boolean(user)}
              currentTier={plan?.tier ?? 'FREE'}
              hasStripeCustomer={Boolean(plan?.stripeCustomerId)}
              manageableOrgs={manageableOrgs}
            />
          </div>
        </article>
      ))}
    </div>
  );
}

export default async function PricingPage() {
  const locale = await getLocale();
  const isEn = locale === 'en';
  return (
    <>
      <PageHero
        title={isEn ? 'Simple, transparent plans' : 'Planes claros y sin fricción'}
        lead={
          isEn
            ? 'Learn openly with the ONE Method, or unlock team tracking, API/MCP distribution and verified portfolios.'
            : 'Aprende abiertamente con el Método ONE o activa seguimiento de equipos, distribución API/MCP y portafolios.'
        }
      />
      <div className="container-one py-12">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-card" />}>
          <PricingGrid locale={locale} />
        </Suspense>
      </div>
    </>
  );
}
