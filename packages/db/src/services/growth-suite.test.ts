import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import { getEffectivePlan, syncStripeSubscription } from './billing';
import { listConceptFeedback, resolveConceptFeedback, submitConceptFeedback } from './feedback';
import { getConceptNote, upsertConceptNote } from './notes';
import { getPublicPortfolio, recordReminderSent, updateLearnerPreferences } from './reminders';
import {
  addOrganizationMemberByEmail,
  assignPathToOrganization,
  getOrganizationTeamDashboard,
  listUserOrganizations,
  unassignPathFromOrganization,
} from './teams';

const db = getDb();
const createdUsers: string[] = [];
const createdOrgs: string[] = [];

afterAll(async () => {
  if (createdOrgs.length) await db.organization.deleteMany({ where: { id: { in: createdOrgs } } });
  if (createdUsers.length) await db.user.deleteMany({ where: { id: { in: createdUsers } } });
});

async function makeUser(prefix: string) {
  const id = randomUUID();
  const email = `${prefix}-${id.slice(0, 8)}@test.one`;
  await db.user.create({ data: { id, email, name: `Test ${prefix}` } });
  createdUsers.push(id);
  return { id, email };
}

describe('product growth suite (@one/db)', () => {
  it('preferencias de estudiante y portafolio público opt-in sin exponer correo', async () => {
    const user = await makeUser('portfolio');
    const handle = `dev-${user.id.slice(0, 8)}`;

    expect(await getPublicPortfolio(db, handle)).toBeNull();

    const invalid = await updateLearnerPreferences(db, user.id, { handle: 'BAD HANDLE!' });
    expect(invalid).toEqual({ ok: false, error: 'invalid-handle' });

    const saved = await updateLearnerPreferences(db, user.id, {
      emailReminders: false,
      publicProfile: true,
      handle,
    });
    expect(saved).toEqual({ ok: true, handle });

    const portfolio = await getPublicPortfolio(db, handle);
    expect(portfolio).not.toBeNull();
    expect(portfolio?.handle).toBe(handle);
    expect(JSON.stringify(portfolio)).not.toContain(user.email);

    // Registro idempotente de recordatorios 7d
    await recordReminderSent(db, { userId: user.id, kind: 'CONSOLIDATION_7D', refKey: 'spec:s1:path:p1' });
    await recordReminderSent(db, { userId: user.id, kind: 'CONSOLIDATION_7D', refKey: 'spec:s1:path:p1' });
    const count = await db.reminderLog.count({ where: { userId: user.id } });
    expect(count).toBe(1);
  });

  it('notas personales, marcadores y feedback de conceptos', async () => {
    const user = await makeUser('notes');
    const concept = await db.concept.findFirst({ select: { id: true, courseId: true } });
    if (!concept) return;

    await upsertConceptNote(db, {
      userId: user.id,
      conceptId: concept.id,
      courseId: concept.courseId,
      bookmarked: true,
      content: 'Idea clave del concepto',
    });
    const note = await getConceptNote(db, user.id, concept.id);
    expect(note?.bookmarked).toBe(true);
    expect(note?.content).toBe('Idea clave del concepto');

    // Vaciar marcador + texto limpia la fila
    await upsertConceptNote(db, {
      userId: user.id,
      conceptId: concept.id,
      courseId: concept.courseId,
      bookmarked: false,
      content: '',
    });
    expect(await getConceptNote(db, user.id, concept.id)).toBeNull();

    const fb = await submitConceptFeedback(db, {
      userId: user.id,
      conceptId: concept.id,
      courseId: concept.courseId,
      locale: 'es',
      kind: 'ERROR',
      rating: 4,
      message: 'Ejemplo con errata menor en el código',
    });
    const resolved = await resolveConceptFeedback(db, {
      id: fb.id,
      status: 'RESOLVED',
      actorId: user.id,
      resolutionNote: 'Corregido en Studio',
    });
    expect(resolved.status).toBe('RESOLVED');
    const list = await listConceptFeedback(db, { status: 'RESOLVED', take: 5 });
    expect(list.items.some((i) => i.id === fb.id)).toBe(true);
  });

  it('equipos B2B (miembros, asignación de rutas) y sincronización Stripe idempotente', async () => {
    const owner = await makeUser('owner');
    const member = await makeUser('member');
    const slug = `team-${owner.id.slice(0, 8)}`;

    const org = await db.organization.create({
      data: {
        name: 'Equipo Prueba',
        slug,
        domains: ['intranet.prueba.test'],
        members: { create: { userId: owner.id, role: 'OWNER' } },
      },
    });
    createdOrgs.push(org.id);

    const added = await addOrganizationMemberByEmail(db, { organizationId: org.id, email: member.email, role: 'MEMBER' });
    expect(added.ok).toBe(true);

    const path = await db.path.findFirst({ select: { id: true } });
    if (path) {
      await assignPathToOrganization(db, {
        organizationId: org.id,
        pathId: path.id,
        assignedById: owner.id,
        note: 'Onboarding técnico',
      });
    }

    const orgs = await listUserOrganizations(db, member.id);
    expect(orgs.some((o) => o.id === org.id)).toBe(true);

    const dash = await getOrganizationTeamDashboard(db, org.id, 'es');
    expect(dash?.members.length).toBe(2);

    // Antes de Stripe: plan FREE
    expect((await getEffectivePlan(db, member.id)).tier).toBe('FREE');

    // Sincronizar suscripción Stripe TEAMS para la organización → miembro hereda TEAMS
    const subId = `sub_test_${owner.id.slice(0, 8)}`;
    const cusId = `cus_test_${owner.id.slice(0, 8)}`;
    await syncStripeSubscription(db, {
      stripeSubscriptionId: subId,
      stripeCustomerId: cusId,
      stripePriceId: 'price_teams_test',
      tier: 'TEAMS',
      status: 'ACTIVE',
      seats: 10,
      currentPeriodEnd: new Date(Date.now() + 30 * 86400_000),
      cancelAtPeriodEnd: false,
      organizationId: org.id,
    });

    const effective = await getEffectivePlan(db, member.id);
    expect(effective.tier).toBe('TEAMS');
    expect(effective.source).toBe('organization');

    if (path) {
      await unassignPathFromOrganization(db, org.id, path.id);
    }
  });
});
