import 'server-only';
import Stripe from 'stripe';
import type { PlanTier, SubscriptionStatus } from '@one/db';

const PLACEHOLDERS = /^(change-me|changeme|todo|xxx)/i;

function envValue(name: string): string | null {
  const val = process.env[name]?.trim();
  if (!val || PLACEHOLDERS.test(val)) return null;
  return val;
}

/** Indica si la integración de cobros con Stripe está activa en este entorno. */
export function isStripeEnabled(): boolean {
  return Boolean(envValue('STRIPE_SECRET_KEY') && envValue('STRIPE_WEBHOOK_SECRET'));
}

let client: Stripe | null | undefined;

/** Instancia singleton del cliente Stripe (solo servidor). */
export function getStripe(): Stripe | null {
  if (client !== undefined) return client;
  const key = envValue('STRIPE_SECRET_KEY');
  client = key ? new Stripe(key) : null;
  return client;
}

export function getStripePriceId(tier: 'PRO' | 'TEAMS'): string | null {
  return tier === 'PRO' ? envValue('STRIPE_PRICE_PRO_MONTHLY') : envValue('STRIPE_PRICE_TEAMS_SEAT_MONTHLY');
}

export function resolveTierFromPriceId(priceId: string | null | undefined): PlanTier {
  if (!priceId) return 'FREE';
  if (priceId === envValue('STRIPE_PRICE_TEAMS_SEAT_MONTHLY')) return 'TEAMS';
  if (priceId === envValue('STRIPE_PRICE_PRO_MONTHLY')) return 'PRO';
  return 'PRO';
}

export function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case 'active':
      return 'ACTIVE';
    case 'trialing':
      return 'TRIALING';
    case 'past_due':
    case 'unpaid':
      return 'PAST_DUE';
    case 'canceled':
    case 'incomplete_expired':
      return 'CANCELED';
    default:
      return 'INCOMPLETE';
  }
}
