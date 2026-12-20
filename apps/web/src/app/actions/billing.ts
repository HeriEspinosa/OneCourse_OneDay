'use server';

import { z } from 'zod';
import { isLocale } from '@one/core';
import { getDb, getEffectivePlan, getOrganizationMembership } from '@one/db';
import { routes } from '@/lib/routes';
import { getSessionUser } from '@/lib/session';
import { absolute } from '@/lib/site';
import { getStripe, getStripePriceId, isStripeEnabled } from '@/lib/stripe';

const checkoutSchema = z.object({
  tier: z.enum(['PRO', 'TEAMS']),
  locale: z.string(),
  organizationId: z.string().min(1).max(128).optional(),
  seats: z.number().int().min(1).max(500).default(1),
});

/** Crea una sesión de Stripe Checkout para activar un plan Pro (individual) o Teams (organización). */
export async function createCheckoutSessionAction(
  input: z.infer<typeof checkoutSchema>,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  if (!isStripeEnabled()) return { ok: false, error: 'stripe-unconfigured' };

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-input' };

  const stripe = getStripe();
  const priceId = getStripePriceId(parsed.data.tier);
  if (!stripe || !priceId) return { ok: false, error: 'price-unconfigured' };

  const locale = isLocale(parsed.data.locale) ? parsed.data.locale : 'es';
  const db = getDb();

  let customerId: string | undefined;
  let organizationId: string | undefined;

  if (parsed.data.tier === 'TEAMS') {
    if (!parsed.data.organizationId) return { ok: false, error: 'organization-required' };
    const membership = await getOrganizationMembership(db, parsed.data.organizationId, user.id);
    if (!membership || (membership.role !== 'OWNER' && membership.role !== 'MANAGER')) {
      return { ok: false, error: 'forbidden' };
    }
    const org = await db.organization.findUnique({
      where: { id: parsed.data.organizationId },
      select: { id: true, stripeCustomerId: true },
    });
    if (!org) return { ok: false, error: 'not-found' };
    organizationId = org.id;
    customerId = org.stripeCustomerId ?? undefined;
  } else {
    const dbUser = await db.user.findUnique({ where: { id: user.id }, select: { stripeCustomerId: true } });
    customerId = dbUser?.stripeCustomerId ?? undefined;
  }

  const metadata: Record<string, string> = {
    tier: parsed.data.tier,
    ...(organizationId ? { organizationId } : { userId: user.id }),
  };

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    line_items: [{ price: priceId, quantity: parsed.data.tier === 'TEAMS' ? Math.max(2, parsed.data.seats) : 1 }],
    ...(customerId ? { customer: customerId } : { customer_email: user.email }),
    allow_promotion_codes: true,
    subscription_data: { metadata },
    metadata,
    success_url: `${absolute(routes.pricing(locale))}?checkout=success`,
    cancel_url: `${absolute(routes.pricing(locale))}?checkout=canceled`,
  });

  if (!session.url) return { ok: false, error: 'checkout-failed' };
  return { ok: true, url: session.url };
}

/** Abre el Stripe Customer Portal para gestionar métodos de pago, facturas o cancelación. */
export async function createBillingPortalAction(
  localeRaw: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  const stripe = getStripe();
  if (!stripe || !isStripeEnabled()) return { ok: false, error: 'stripe-unconfigured' };

  const locale = isLocale(localeRaw) ? localeRaw : 'es';
  const plan = await getEffectivePlan(getDb(), user.id);
  if (!plan.stripeCustomerId) return { ok: false, error: 'no-customer' };

  const portal = await stripe.billingPortal.sessions.create({
    customer: plan.stripeCustomerId,
    return_url: absolute(routes.pricing(locale)),
  });

  return { ok: true, url: portal.url };
}
