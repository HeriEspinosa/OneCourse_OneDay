'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { BRAND, isLocale } from '@one/core';
import { getDb, listUserDonations } from '@one/db';
import { routes } from '@/lib/routes';
import { rateLimiter } from '@/lib/services';
import { getSessionUser } from '@/lib/session';
import { absolute } from '@/lib/site';
import { getDonationPriceId, getDonationProductId, getStripe, isStripeEnabled } from '@/lib/stripe';

const donationSchema = z.object({
  amountUsd: z.number().min(2).max(5000),
  frequency: z.enum(['ONE_TIME', 'MONTHLY']).default('ONE_TIME'),
  message: z.string().trim().max(300).optional(),
  locale: z.string(),
});

/**
 * Crea una sesión de Stripe Checkout para una donación voluntaria (única o mensual).
 * No exige iniciar sesión: cualquier visitante agradecido puede aportar.
 * Toda la plataforma, cursos, certificados y equipos son 100 % gratuitos.
 */
export async function createDonationCheckoutAction(
  input: z.infer<typeof donationSchema>,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  if (!isStripeEnabled()) return { ok: false, error: 'stripe-unconfigured' };

  const parsed = donationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: 'invalid-amount' };

  const user = await getSessionUser();
  const h = await headers();
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const limit = await rateLimiter('donate-checkout', 15, 600).limit(user?.id ?? ip);
  if (!limit.success) return { ok: false, error: 'rate-limited' };

  const stripe = getStripe();
  if (!stripe) return { ok: false, error: 'stripe-unconfigured' };

  const locale = isLocale(parsed.data.locale) ? parsed.data.locale : 'es';
  const amountCents = Math.round(parsed.data.amountUsd * 100);
  const productId = getDonationProductId();
  const isMonthly = parsed.data.frequency === 'MONTHLY';

  let customerId: string | undefined;
  if (user) {
    const dbUser = await getDb().user.findUnique({
      where: { id: user.id },
      select: { stripeCustomerId: true },
    });
    customerId = dbUser?.stripeCustomerId ?? undefined;
  }

  const metadata: Record<string, string> = {
    kind: 'donation',
    frequency: parsed.data.frequency,
    ...(user ? { userId: user.id } : {}),
    ...(parsed.data.message ? { message: parsed.data.message } : {}),
  };

  const productSpec = productId
    ? { product: productId }
    : {
        product_data: {
          name: locale === 'en' ? `Donation — ${BRAND.name}` : `Donación — ${BRAND.name}`,
          description:
            locale === 'en'
              ? 'Voluntary contribution to keep all ONE courses and certificates free.'
              : 'Aporte voluntario para mantener todos los cursos y certificados ONE gratuitos.',
          tax_code: 'txcd_90000001',
        },
      };

  const session = await stripe.checkout.sessions.create({
    mode: isMonthly ? 'subscription' : 'payment',
    ...(!isMonthly ? { submit_type: 'donate' as const } : {}),
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amountCents,
          tax_behavior: 'inclusive',
          ...productSpec,
          ...(isMonthly ? { recurring: { interval: 'month' } } : {}),
        },
        quantity: 1,
      },
    ],
    ...(customerId ? { customer: customerId } : user ? { customer_email: user.email } : {}),
    ...(isMonthly ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
    metadata,
    locale: locale === 'en' ? 'en' : 'es',
    success_url: `${absolute(routes.donate(locale))}?thanks=1`,
    cancel_url: `${absolute(routes.donate(locale))}?canceled=1`,
  });

  if (!session.url) return { ok: false, error: 'checkout-failed' };
  return { ok: true, url: session.url };
}

/**
 * Abre Stripe Checkout usando directamente el precio de monto libre (`STRIPE_DONATION_PRICE_ID`),
 * permitiendo al donante escribir el monto directamente en la página hospedada de Stripe.
 */
export async function createCustomDonationCheckoutAction(
  localeRaw: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const stripe = getStripe();
  const priceId = getDonationPriceId();
  if (!stripe || !isStripeEnabled() || !priceId) return { ok: false, error: 'stripe-unconfigured' };

  const user = await getSessionUser();
  const locale = isLocale(localeRaw) ? localeRaw : 'es';

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    submit_type: 'donate',
    line_items: [{ price: priceId, quantity: 1 }],
    ...(user ? { customer_email: user.email } : {}),
    metadata: { kind: 'donation', frequency: 'ONE_TIME', ...(user ? { userId: user.id } : {}) },
    locale: locale === 'en' ? 'en' : 'es',
    success_url: `${absolute(routes.donate(locale))}?thanks=1`,
    cancel_url: `${absolute(routes.donate(locale))}?canceled=1`,
  });

  if (!session.url) return { ok: false, error: 'checkout-failed' };
  return { ok: true, url: session.url };
}

/** Abre el Stripe Customer Portal para que un donante mensual gestione o cancele su aporte voluntario. */
export async function createDonorPortalAction(
  localeRaw: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const user = await getSessionUser({ fresh: true });
  if (!user) return { ok: false, error: 'unauthorized' };
  const stripe = getStripe();
  if (!stripe || !isStripeEnabled()) return { ok: false, error: 'stripe-unconfigured' };

  const locale = isLocale(localeRaw) ? localeRaw : 'es';
  const info = await listUserDonations(getDb(), user.id);
  if (!info.stripeCustomerId) return { ok: false, error: 'no-customer' };

  const portal = await stripe.billingPortal.sessions.create({
    customer: info.stripeCustomerId,
    return_url: absolute(routes.donate(locale)),
  });

  return { ok: true, url: portal.url };
}
