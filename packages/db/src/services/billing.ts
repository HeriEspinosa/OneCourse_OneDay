import type { Db } from '../client';
import type { PlanTier, SubscriptionStatus } from '../generated/prisma/client';

const ACTIVE_STATUSES: SubscriptionStatus[] = ['ACTIVE', 'TRIALING'];
const TIER_RANK: Record<PlanTier, number> = { FREE: 0, PRO: 1, TEAMS: 2 };

export interface EffectivePlan {
  tier: PlanTier;
  status: SubscriptionStatus;
  source: 'free' | 'user' | 'organization';
  seats: number;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  stripeCustomerId: string | null;
}

/**
 * Resuelve el plan vigente de un usuario considerando su suscripción individual
 * y las suscripciones activas de las organizaciones a las que pertenece.
 */
export async function getEffectivePlan(db: Db, userId: string): Promise<EffectivePlan> {
  const [user, userSubs, memberships] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { stripeCustomerId: true } }),
    db.subscription.findMany({
      where: { userId, status: { in: ACTIVE_STATUSES } },
      orderBy: { updatedAt: 'desc' },
    }),
    db.organizationMember.findMany({
      where: { userId },
      select: {
        organization: {
          select: {
            stripeCustomerId: true,
            subscriptions: {
              where: { status: { in: ACTIVE_STATUSES } },
              orderBy: { updatedAt: 'desc' },
              take: 1,
            },
          },
        },
      },
    }),
  ]);

  let best: EffectivePlan = {
    tier: 'FREE',
    status: 'ACTIVE',
    source: 'free',
    seats: 1,
    currentPeriodEnd: null,
    cancelAtPeriodEnd: false,
    stripeCustomerId: user?.stripeCustomerId ?? null,
  };

  for (const sub of userSubs) {
    if (TIER_RANK[sub.tier] > TIER_RANK[best.tier]) {
      best = {
        tier: sub.tier,
        status: sub.status,
        source: 'user',
        seats: sub.seats,
        currentPeriodEnd: sub.currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        stripeCustomerId: sub.stripeCustomerId ?? user?.stripeCustomerId ?? null,
      };
    }
  }

  for (const m of memberships) {
    const sub = m.organization.subscriptions[0];
    if (sub && TIER_RANK[sub.tier] > TIER_RANK[best.tier]) {
      best = {
        tier: sub.tier,
        status: sub.status,
        source: 'organization',
        seats: sub.seats,
        currentPeriodEnd: sub.currentPeriodEnd,
        cancelAtPeriodEnd: sub.cancelAtPeriodEnd,
        stripeCustomerId: sub.stripeCustomerId ?? m.organization.stripeCustomerId ?? best.stripeCustomerId,
      };
    }
  }

  return best;
}

export interface SyncSubscriptionInput {
  stripeSubscriptionId: string;
  stripeCustomerId: string;
  stripePriceId: string | null;
  tier: PlanTier;
  status: SubscriptionStatus;
  seats: number;
  currentPeriodEnd: Date | null;
  cancelAtPeriodEnd: boolean;
  userId?: string | null;
  organizationId?: string | null;
}

/**
 * Sincroniza una suscripción de Stripe de forma idempotente (llamado por `/api/webhooks/stripe`).
 * Asocia el `stripeCustomerId` al usuario u organización correspondiente si aún no estaba guardado.
 */
export async function syncStripeSubscription(db: Db, input: SyncSubscriptionInput) {
  let userId = input.userId ?? null;
  let organizationId = input.organizationId ?? null;

  // Si el webhook (p. ej. customer.subscription.updated) no trae metadata, resolvemos por stripeCustomerId.
  if (!userId && !organizationId) {
    const [existingSub, existingUser, existingOrg] = await Promise.all([
      db.subscription.findUnique({
        where: { stripeSubscriptionId: input.stripeSubscriptionId },
        select: { userId: true, organizationId: true },
      }),
      db.user.findUnique({ where: { stripeCustomerId: input.stripeCustomerId }, select: { id: true } }),
      db.organization.findUnique({ where: { stripeCustomerId: input.stripeCustomerId }, select: { id: true } }),
    ]);
    userId = existingSub?.userId ?? existingUser?.id ?? null;
    organizationId = existingSub?.organizationId ?? existingOrg?.id ?? null;
  }

  if (userId) {
    await db.user.updateMany({
      where: { id: userId, stripeCustomerId: null },
      data: { stripeCustomerId: input.stripeCustomerId },
    });
  }
  if (organizationId) {
    await db.organization.updateMany({
      where: { id: organizationId, stripeCustomerId: null },
      data: { stripeCustomerId: input.stripeCustomerId },
    });
  }

  return db.subscription.upsert({
    where: { stripeSubscriptionId: input.stripeSubscriptionId },
    create: {
      stripeSubscriptionId: input.stripeSubscriptionId,
      stripeCustomerId: input.stripeCustomerId,
      stripePriceId: input.stripePriceId,
      tier: input.tier,
      status: input.status,
      seats: Math.max(1, input.seats),
      currentPeriodEnd: input.currentPeriodEnd,
      cancelAtPeriodEnd: input.cancelAtPeriodEnd,
      userId,
      organizationId,
    },
    update: {
      stripeCustomerId: input.stripeCustomerId,
      stripePriceId: input.stripePriceId,
      tier: input.tier,
      status: input.status,
      seats: Math.max(1, input.seats),
      currentPeriodEnd: input.currentPeriodEnd,
      cancelAtPeriodEnd: input.cancelAtPeriodEnd,
      ...(userId ? { userId } : {}),
      ...(organizationId ? { organizationId } : {}),
    },
  });
}
