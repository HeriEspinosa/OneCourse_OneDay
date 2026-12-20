import type { Db } from '../client';
import type { DonationFrequency, DonationStatus } from '../generated/prisma/client';

export interface RecordDonationInput {
  stripeSessionId: string;
  stripePaymentIntentId?: string | null;
  stripeSubscriptionId?: string | null;
  stripeCustomerId?: string | null;
  userId?: string | null;
  donorEmail?: string | null;
  donorName?: string | null;
  amountCents: number;
  currency: string;
  frequency: DonationFrequency;
  message?: string | null;
}

/**
 * Registra una donación voluntaria recibida vía Stripe de forma idempotente (por `stripeSessionId`).
 * OneCourse OneDay es 100 % gratuito; las donaciones no desbloquean contenido ni imponen límites.
 */
export async function recordDonation(db: Db, input: RecordDonationInput) {
  let userId = input.userId ?? null;
  const email = input.donorEmail?.trim().toLowerCase() || null;

  if (!userId && email) {
    const existing = await db.user.findUnique({ where: { email }, select: { id: true } });
    userId = existing?.id ?? null;
  }

  if (userId && input.stripeCustomerId) {
    await db.user.updateMany({
      where: { id: userId, stripeCustomerId: null },
      data: { stripeCustomerId: input.stripeCustomerId },
    });
  }

  return db.donation.upsert({
    where: { stripeSessionId: input.stripeSessionId },
    create: {
      stripeSessionId: input.stripeSessionId,
      stripePaymentIntentId: input.stripePaymentIntentId ?? null,
      stripeSubscriptionId: input.stripeSubscriptionId ?? null,
      userId,
      donorEmail: email,
      donorName: input.donorName?.trim() || null,
      amountCents: Math.max(0, Math.round(input.amountCents)),
      currency: input.currency.toLowerCase(),
      frequency: input.frequency,
      status: 'COMPLETED',
      message: input.message?.trim() || null,
    },
    update: {
      status: 'COMPLETED',
      ...(input.stripePaymentIntentId ? { stripePaymentIntentId: input.stripePaymentIntentId } : {}),
      ...(input.stripeSubscriptionId ? { stripeSubscriptionId: input.stripeSubscriptionId } : {}),
      ...(userId ? { userId } : {}),
    },
  });
}

/** Marca una donación como reembolsada cuando llega `charge.refunded` desde Stripe. */
export async function markDonationRefunded(db: Db, stripePaymentIntentId: string) {
  return db.donation.updateMany({
    where: { stripePaymentIntentId },
    data: { status: 'REFUNDED' },
  });
}

/** Marca una donación mensual voluntaria como cancelada cuando el donante la detiene en Stripe. */
export async function markMonthlyDonationCanceled(db: Db, stripeSubscriptionId: string) {
  return db.donation.updateMany({
    where: { stripeSubscriptionId },
    data: { status: 'CANCELED' },
  });
}

/** Lista las donaciones voluntarias realizadas por un usuario autenticado (para «Mi aprendizaje»). */
export async function listUserDonations(db: Db, userId: string) {
  const [user, donations] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { stripeCustomerId: true } }),
    db.donation.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      select: {
        id: true,
        amountCents: true,
        currency: true,
        frequency: true,
        status: true,
        message: true,
        createdAt: true,
      },
    }),
  ]);
  return {
    hasStripeCustomer: Boolean(user?.stripeCustomerId),
    stripeCustomerId: user?.stripeCustomerId ?? null,
    donations,
  };
}

/** Estadísticas agregadas públicas/de agradecimiento (sin exponer datos personales de donantes). */
export async function getDonationStats(db: Db): Promise<{ count: number; totalCentsUsd: number }> {
  const agg = await db.donation.aggregate({
    where: { status: 'COMPLETED' satisfies DonationStatus, currency: 'usd' },
    _count: { _all: true },
    _sum: { amountCents: true },
  });
  return { count: agg._count._all, totalCentsUsd: agg._sum.amountCents ?? 0 };
}
