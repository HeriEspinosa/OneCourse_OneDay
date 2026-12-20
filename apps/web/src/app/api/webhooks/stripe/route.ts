import type Stripe from 'stripe';
import { getDb, markDonationRefunded, markMonthlyDonationCanceled, recordDonation } from '@one/db';
import { reportError, reportInfo } from '@/lib/mclog';
import { getStripe } from '@/lib/stripe';

/**
 * Webhook oficial de Stripe para donaciones voluntarias (`/api/webhooks/stripe`).
 * Verifica estrictamente la firma HMAC (`stripe-signature`) sobre el cuerpo crudo
 * antes de registrar donaciones, reembolsos o cancelaciones de aportes mensuales.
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

  const db = getDb();

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const frequency =
          session.mode === 'subscription' || session.metadata?.frequency === 'MONTHLY'
            ? 'MONTHLY'
            : 'ONE_TIME';
        const paymentIntentId =
          typeof session.payment_intent === 'string'
            ? session.payment_intent
            : (session.payment_intent?.id ?? null);
        const subscriptionId =
          typeof session.subscription === 'string'
            ? session.subscription
            : (session.subscription?.id ?? null);
        const customerId =
          typeof session.customer === 'string' ? session.customer : (session.customer?.id ?? null);

        await recordDonation(db, {
          stripeSessionId: session.id,
          stripePaymentIntentId: paymentIntentId,
          stripeSubscriptionId: subscriptionId,
          stripeCustomerId: customerId,
          userId: session.metadata?.userId || null,
          donorEmail: session.customer_details?.email ?? session.customer_email ?? null,
          donorName: session.customer_details?.name ?? null,
          amountCents: session.amount_total ?? 0,
          currency: session.currency ?? 'usd',
          frequency,
          message: session.metadata?.message || null,
        });
        break;
      }
      case 'charge.refunded': {
        const charge = event.data.object;
        const paymentIntentId =
          typeof charge.payment_intent === 'string'
            ? charge.payment_intent
            : (charge.payment_intent?.id ?? null);
        if (paymentIntentId) {
          await markDonationRefunded(db, paymentIntentId);
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const sub = event.data.object;
        await markMonthlyDonationCanceled(db, sub.id);
        break;
      }
      default:
        break;
    }

    await reportInfo('Webhook Stripe de donación procesado', {
      service: 'stripe',
      type: event.type,
      eventId: event.id,
    });
    return Response.json({ received: true });
  } catch (error) {
    await reportError(error, { service: 'stripe', type: event.type, eventId: event.id });
    return Response.json({ error: 'processing-failed' }, { status: 500 });
  }
}
