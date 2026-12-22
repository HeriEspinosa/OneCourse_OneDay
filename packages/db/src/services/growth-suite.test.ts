import { randomUUID } from 'node:crypto';
import { afterAll, describe, expect, it } from 'vitest';
import { getDb } from '../client';
import {
  listUserDonations,
  markDonationRefunded,
  markMonthlyDonationCanceled,
  recordDonation,
} from './billing';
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
    await recordReminderSent(db, {
      userId: user.id,
      kind: 'CONSOLIDATION_7D',
      refKey: 'spec:s1:path:p1',
    });
    await recordReminderSent(db, {
      userId: user.id,
      kind: 'CONSOLIDATION_7D',
      refKey: 'spec:s1:path:p1',
    });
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
    // `total` respeta el filtro de estado y `skip` pagina sin repetir elementos.
    expect(list.total).toBe(list.counts.RESOLVED);
    const firstPage = await listConceptFeedback(db, { status: 'RESOLVED', take: 1, skip: 0 });
    const secondPage = await listConceptFeedback(db, { status: 'RESOLVED', take: 1, skip: 1 });
    expect(firstPage.items).toHaveLength(1);
    if (list.total > 1) expect(secondPage.items[0]?.id).not.toBe(firstPage.items[0]?.id);
    else expect(secondPage.items).toHaveLength(0);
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

    const added = await addOrganizationMemberByEmail(db, {
      organizationId: org.id,
      email: member.email,
      role: 'MEMBER',
    });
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

    // Donación única y mensual voluntaria con registro idempotente + reembolso/cancelación
    const sessionId = `cs_test_${owner.id.slice(0, 8)}`;
    const piId = `pi_test_${owner.id.slice(0, 8)}`;
    await recordDonation(db, {
      stripeSessionId: sessionId,
      stripePaymentIntentId: piId,
      stripeCustomerId: `cus_test_${owner.id.slice(0, 8)}`,
      userId: member.id,
      donorEmail: member.email,
      donorName: 'Test Member',
      amountCents: 1500,
      currency: 'usd',
      frequency: 'ONE_TIME',
      message: 'Gracias por los cursos gratis',
    });
    // Idempotente ante reintentos de webhook
    await recordDonation(db, {
      stripeSessionId: sessionId,
      stripePaymentIntentId: piId,
      userId: member.id,
      amountCents: 1500,
      currency: 'usd',
      frequency: 'ONE_TIME',
    });

    const userDon = await listUserDonations(db, member.id);
    expect(userDon.donations.length).toBe(1);
    expect(userDon.donations[0]?.amountCents).toBe(1500);
    expect(userDon.hasStripeCustomer).toBe(true);

    await markDonationRefunded(db, piId);
    const afterRefund = await listUserDonations(db, member.id);
    expect(afterRefund.donations[0]?.status).toBe('REFUNDED');

    const subId = `sub_don_${owner.id.slice(0, 8)}`;
    await recordDonation(db, {
      stripeSessionId: `cs_monthly_${owner.id.slice(0, 8)}`,
      stripeSubscriptionId: subId,
      userId: member.id,
      amountCents: 500,
      currency: 'usd',
      frequency: 'MONTHLY',
    });
    await markMonthlyDonationCanceled(db, subId);
    const monthly = await db.donation.findUnique({ where: { stripeSubscriptionId: subId } });
    expect(monthly?.status).toBe('CANCELED');

    if (path) {
      await unassignPathFromOrganization(db, org.id, path.id);
    }
  });
});
