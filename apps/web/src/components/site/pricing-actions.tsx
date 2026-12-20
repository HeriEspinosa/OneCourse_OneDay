'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { ArrowRight, ExternalLink } from 'lucide-react';
import type { Locale } from '@one/core';
import { createBillingPortalAction, createCheckoutSessionAction } from '@/app/actions/billing';
import { routes } from '@/lib/routes';

interface OrgOption {
  id: string;
  name: string;
}

/** Botones interactivos de Checkout y Customer Portal de Stripe en `/planes`. */
export function PricingAction({
  tier,
  locale,
  stripeEnabled,
  signedIn,
  currentTier,
  hasStripeCustomer,
  manageableOrgs,
}: {
  tier: 'FREE' | 'PRO' | 'TEAMS';
  locale: Locale;
  stripeEnabled: boolean;
  signedIn: boolean;
  currentTier: 'FREE' | 'PRO' | 'TEAMS';
  hasStripeCustomer: boolean;
  manageableOrgs: OrgOption[];
}) {
  const isEn = locale === 'en';
  const [orgId, setOrgId] = useState(manageableOrgs[0]?.id ?? '');
  const [seats, setSeats] = useState(5);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  if (tier === 'FREE') {
    return (
      <Link href={signedIn ? routes.learning(locale) : routes.courses(locale)} className="btn btn-ghost w-full justify-center">
        {signedIn ? (isEn ? 'Go to My learning' : 'Ir a Mi aprendizaje') : isEn ? 'Start learning free' : 'Empezar gratis'}
      </Link>
    );
  }

  if (!signedIn) {
    return (
      <Link href={routes.signIn(locale, routes.pricing(locale))} className="btn btn-ink w-full justify-center">
        {isEn ? 'Sign in to continue' : 'Inicia sesión para continuar'}
      </Link>
    );
  }

  if (currentTier === tier && hasStripeCustomer && stripeEnabled) {
    return (
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          setError(null);
          startTransition(async () => {
            const res = await createBillingPortalAction(locale);
            if (res.ok) window.location.assign(res.url);
            else setError(isEn ? 'Could not open billing portal.' : 'No se pudo abrir el portal de facturación.');
          });
        }}
        className="btn btn-ghost w-full justify-center"
      >
        {isEn ? 'Manage subscription' : 'Gestionar suscripción'} <ExternalLink className="size-4" aria-hidden />
      </button>
    );
  }

  if (!stripeEnabled) {
    return (
      <div className="space-y-2">
        <Link href={tier === 'TEAMS' ? routes.teams(locale) : routes.learning(locale)} className="btn btn-sun w-full justify-center">
          {tier === 'TEAMS' ? (isEn ? 'Open Teams workspace' : 'Abrir panel de Equipos') : isEn ? 'Included in open beta' : 'Incluido en acceso abierto'}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
        <p className="text-center text-xs text-muted">
          {isEn ? 'Stripe checkout activates once configured in production.' : 'El pago con Stripe se activa al configurar las claves en producción.'}
        </p>
      </div>
    );
  }

  if (tier === 'TEAMS' && !manageableOrgs.length) {
    return (
      <Link href={routes.teams(locale)} className="btn btn-sun w-full justify-center">
        {isEn ? 'Create your team first' : 'Crea tu equipo primero'} <ArrowRight className="size-4" aria-hidden />
      </Link>
    );
  }

  const startCheckout = () => {
    setError(null);
    startTransition(async () => {
      const res = await createCheckoutSessionAction({
        tier,
        locale,
        organizationId: tier === 'TEAMS' ? orgId : undefined,
        seats: tier === 'TEAMS' ? seats : 1,
      });
      if (res.ok) window.location.assign(res.url);
      else setError(isEn ? 'Could not start Stripe Checkout. Verify price IDs.' : 'No se pudo iniciar Stripe Checkout. Revisa los precios configurados.');
    });
  };

  return (
    <div className="space-y-3">
      {tier === 'TEAMS' ? (
        <div className="grid grid-cols-[1fr_5rem] gap-2">
          <select
            value={orgId}
            onChange={(e) => setOrgId(e.target.value)}
            aria-label={isEn ? 'Organization' : 'Organización'}
            className="rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs text-ink"
          >
            {manageableOrgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={2}
            max={500}
            value={seats}
            onChange={(e) => setSeats(Math.max(2, Number(e.target.value) || 2))}
            aria-label={isEn ? 'Seats' : 'Plazas'}
            className="rounded-lg border border-line bg-paper px-2.5 py-1.5 text-xs text-ink"
          />
        </div>
      ) : null}
      <button type="button" disabled={pending} onClick={startCheckout} className="btn btn-sun w-full justify-center">
        {tier === 'TEAMS' ? (isEn ? 'Subscribe team' : 'Suscribir equipo') : isEn ? 'Upgrade to Pro' : 'Pasar a Pro'}
      </button>
      {error ? <p className="text-xs text-warn">{error}</p> : null}
    </div>
  );
}
