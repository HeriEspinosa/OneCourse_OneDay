import 'server-only';
import Stripe from 'stripe';

const PLACEHOLDERS = /^(change-me|changeme|todo|xxx)/i;

function envValue(name: string): string | null {
  const val = process.env[name]?.trim();
  if (!val || PLACEHOLDERS.test(val)) return null;
  return val;
}

/** Indica si la pasarela de donaciones voluntarias con Stripe está activa en este entorno. */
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

/** Producto de donación en Stripe (opcional; p. ej. `prod_…` con `tax_code: txcd_90000001`). */
export function getDonationProductId(): string | null {
  return envValue('STRIPE_DONATION_PRODUCT_ID');
}

/** Precio de monto libre en Stripe (opcional; `custom_unit_amount` en USD). */
export function getDonationPriceId(): string | null {
  return envValue('STRIPE_DONATION_PRICE_ID');
}
