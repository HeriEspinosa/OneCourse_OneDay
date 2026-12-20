import type Stripe from 'stripe';
import { getDb, syncStripeSubscription } from '@one/db';
import { reportError, reportInfo } from '@/lib/mclog';
import { getStripe, mapStripeStatus, resolveTierFromPriceId } from '@/lib/stripe';

function extractPeriodEnd(sub: Stripe.Subscription): Date | null {
  const itemEnd = sub.items.data[0]?.current_period_end;
  return typeof itemEnd === 'number' ? new Date(itemEnd * 1000) : null;
}

async function syncFromStripeSubscription(sub: Stripe.Subscription) {
  const customerId = typeof sub.customer === 'string' ? sub.customer : sub.customer.id;
  const item = sub.items.data[0];
  const priceId = item?.price?.id ?? null;
  const seats = item?.quantity ?? 1;
  const metaTier = sub.metadata?.tier;
  const tier =
    metaTier === 'PRO' || metaTier === 'TEAMS' || metaTier === 'FREE' ? metaTier : resolveTierFromPriceId(priceId);

  await syncStripeSubscription(getDb(), {
    stripeSubscriptionId: sub.id,
    stripeCustomerId: customerId,
    stripePriceId: priceId,
    tier,
    status: mapStripeStatus(sub.status),
    seats,
    currentPeriodEnd: extractPeriodEnd(sub),
    cancelAtPeriodEnd: Boolean(sub.cancel_at_period_end),
    userId: sub.metadata?.userId || null,
    organizationId: sub.metadata?.organizationId || null,
  });
}

/**
 * Webhook oficial de Stripe (`/api/webhooks/stripe`).
 * Verifica estrictamente la firma criptográfica HMAC (`stripe-signature`) sobre el cuerpo crudo
 * antes de sincronizar suscripciones de forma idempotente.
 */
export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    return Response.json({ error: 'stripe-unconfigured' }, { status: 503 });
  }

  const signature = request.headers.get('stripe-signature');
  if (!signature) {
    return Response.json({ error: 'missing-signature' }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return Response.json({ error: 'invalid-signature' }, { status: 400 });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        if (session.mode === 'subscription' && session.subscription) {
          const subId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
          const sub = await stripe.subscriptions.retrieve(subId);
          await syncFromStripeSubscription(sub);
        }
        break;
      }
      case 'customer.subscription.created':
      case 'customer.subscription.updated':
      case 'customer.subscription.deleted': {
        await syncFromStripeSubscription(event.data.object);
        break;
      }
      default:
        break;
    }

    await reportInfo('Webhook Stripe procesado', { service: 'stripe', type: event.type, eventId: event.id });
    return Response.json({ received: true });
  } catch (error) {
    await reportError(error, { service: 'stripe', type: event.type, eventId: event.id });
    return Response.json({ error: 'processing-failed' }, { status: 500 });
  }
}
