'use server';

import { refresh } from 'next/cache';
import { after } from 'next/server';
import { parse as parseYaml } from 'yaml';
import { describeIssue, evaluateObjective, isLocale, LOCALES, ONE_LAWS, slugify, type Locale, type OneCheckReport } from '@one/core';
import { compileNotion, htmlToMarkdown } from '@one/content';
import {
  createApiKeys,
  EditorialError,
  getDb,
  lastSubmitter,
  publishCourse,
  publishWithAudit,
  reindexGraph,
  requestChanges,
  savePracticeDraft,
  submitForReview,
  unpublishWithAudit,
  upsertPaths,
  upsertSpecializations,
  upsertTerms,
  type TermInput,
} from '@one/db';
import { compilePractice, verifyReference, type CodeKey, type CodeSpec } from '@one/practice';
import { noticeEmail, sendEmail } from '@/lib/email';
import { reportError } from '@/lib/mclog';
import { pingIndexNow, revalidateCatalog } from '@/lib/publishing';
import { routes } from '@/lib/routes';
import { getCodeRunner } from '@/lib/services';
import { getSessionUser, type SessionUser } from '@/lib/session';
import { absolute } from '@/lib/site';
import { createStreamUpload, streamUrls } from '@/lib/storage';

/** Autoría: solo EDITOR/ADMIN. Todo se valida en el servidor. */

async function requireEditor(): Promise<SessionUser> {
  const user = await getSessionUser({ fresh: true });
  if (!user || (user.role !== 'EDITOR' && user.role !== 'ADMIN')) throw new Error('forbidden');
  return user;
}

async function requireAdmin(): Promise<SessionUser> {
  const user = await requireEditor();
  if (user.role !== 'ADMIN') throw new Error('forbidden');
  return user;
}

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const loc = (value: unknown): Locale => (isLocale(value) ? value : 'es');

export interface DescribedReport {
  ok: boolean;
  errors: number;
  warnings: number;
  totalMinutes: number;
  issues: Array<{ severity: 'error' | 'warning'; category: string; message: string; locale?: string; concept?: string }>;
}

function describe(report: OneCheckReport, locale: Locale): DescribedReport {
  return {
    ok: report.ok,
    errors: report.errors,
    warnings: report.warnings,
    totalMinutes: report.totalMinutes,
    issues: report.issues.map((i) => ({ severity: i.severity, category: i.category, message: describeIssue(i, locale), locale: i.locale, concept: i.concept })),
  };
}

// ─── Cursos ───────────────────────────────────────────────────────────────

export async function createCourse(form: FormData): Promise<{ id: string } | { error: string }> {
  await requireEditor();
  const locale = loc(form.get('locale'));
  const title = str(form, 'title');
  if (title.length < 3) return { error: 'title' };
  const slug = slugify(title);
  const key = slugify(str(form, 'key') || title);
  const db = getDb();
  if (await db.course.findUnique({ where: { key } })) return { error: 'key-taken' };
  const course = await db.course.create({
    data: { key, level: (str(form, 'level') as 'BEGINNER') || 'BEGINNER', translations: { create: { locale, title, slug, summary: '', outcomes: [] } } },
  });
  return { id: course.id };
}

export async function updateCourse(courseId: string, form: FormData) {
  await requireEditor();
  const db = getDb();
  const level = str(form, 'level') as 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  await db.course.update({ where: { id: courseId }, data: { level } });

  for (const locale of LOCALES) {
    const title = str(form, `title.${locale}`);
    if (!title) continue;
    const data = {
      title,
      slug: slugify(str(form, `slug.${locale}`) || title),
      summary: str(form, `summary.${locale}`),
      outcomes: str(form, `outcomes.${locale}`).split('\n').map((l) => l.trim()).filter(Boolean),
      seoTitle: str(form, `seoTitle.${locale}`) || null,
      seoDescription: str(form, `seoDescription.${locale}`) || null,
    };
    await db.courseTranslation.upsert({ where: { courseId_locale: { courseId, locale } }, create: { courseId, locale, ...data }, update: data });
  }

  const termIds = form.getAll('terms').map(String);
  await db.courseTerm.deleteMany({ where: { courseId } });
  if (termIds.length) await db.courseTerm.createMany({ data: termIds.map((termId) => ({ courseId, termId })) });

  await db.courseRelation.deleteMany({ where: { fromId: courseId } });
  const relations = (['NEXT', 'PREREQUISITE', 'RELATED'] as const).flatMap((type) =>
    form.getAll(`rel.${type}`).map(String).filter((toId) => toId && toId !== courseId).map((toId) => ({ fromId: courseId, toId, type })),
  );
  if (relations.length) await db.courseRelation.createMany({ data: relations, skipDuplicates: true });
  refresh();
}

export async function addConcept(courseId: string, form: FormData) {
  await requireEditor();
  const db = getDb();
  const locale = loc(form.get('locale'));
  const title = str(form, 'title');
  if (!title) return;
  const order = await db.concept.count({ where: { courseId } });
  const key = `${slugify(title)}-${Date.now().toString(36).slice(-4)}`;
  await db.concept.create({
    data: {
      courseId,
      key,
      order,
      estimatedMinutes: 30,
      translations: { create: { locale, title, slug: slugify(title), objective: '', source: '' } },
    },
  });
  refresh();
}

/** Reordena todos los conceptos de un curso (arrastrar y soltar en Studio). */
export async function reorderConcepts(courseId: string, orderedIds: string[]) {
  await requireEditor();
  const db = getDb();
  const current = await db.concept.findMany({ where: { courseId }, select: { id: true, order: true } });
  const same = current.length === orderedIds.length && new Set(orderedIds).size === orderedIds.length && current.every((c) => orderedIds.includes(c.id));
  if (!same) return { ok: false as const };
  const order = new Map(current.map((c) => [c.id, c.order]));
  await db.$transaction(orderedIds.flatMap((id, i) => (order.get(id) === i ? [] : [db.concept.update({ where: { id }, data: { order: i } })])));
  refresh();
  return { ok: true as const };
}

export async function deleteConcept(conceptId: string) {
  await requireEditor();
  const db = getDb();
  const concept = await db.concept.delete({ where: { id: conceptId } });
  const rest = await db.concept.findMany({ where: { courseId: concept.courseId }, orderBy: { order: 'asc' } });
  await db.$transaction(rest.map((c, i) => db.concept.update({ where: { id: c.id }, data: { order: i } })));
  refresh();
}

// ─── Conceptos (ciclo O·N·E) ──────────────────────────────────────────────

export interface ConceptPayload {
  minutes: number;
  translations: Partial<Record<Locale, { title: string; slug: string; objective: string; source: string }>>;
  practiceYaml: string;
}

export async function saveConcept(conceptId: string, payload: ConceptPayload): Promise<{ ok: true } | { ok: false; error: string }> {
  const user = await requireEditor();
  const db = getDb();
  let authoring: unknown = null;
  if (payload.practiceYaml.trim()) {
    try {
      authoring = parseYaml(payload.practiceYaml);
    } catch (error) {
      return { ok: false, error: `YAML: ${(error as Error).message}` };
    }
  }

  await db.concept.update({ where: { id: conceptId }, data: { estimatedMinutes: Math.max(1, Math.round(payload.minutes)) } });
  for (const locale of LOCALES) {
    const t = payload.translations[locale];
    if (!t?.title.trim()) continue;
    const data = { title: t.title.trim(), slug: slugify(t.slug || t.title), objective: t.objective.trim(), source: t.source };
    const existing = await db.conceptTranslation.findUnique({ where: { conceptId_locale: { conceptId, locale } } });
    await db.conceptTranslation.upsert({ where: { conceptId_locale: { conceptId, locale } }, create: { conceptId, locale, ...data }, update: data });
    if (!existing || existing.source !== data.source || existing.objective !== data.objective) {
      await db.contentRevision.create({ data: { conceptId, locale, objective: data.objective, source: data.source, authorId: user.id } });
    }
  }
  if (authoring) await savePracticeDraft(db, conceptId, authoring, payload.practiceYaml);
  return { ok: true };
}

/** Historial de la Noción y el Objetivo de un concepto (una revisión por guardado con cambios). */
export async function listRevisions(conceptId: string, locale: string) {
  await requireEditor();
  const rows = await getDb().contentRevision.findMany({
    where: { conceptId, locale: loc(locale) },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { id: true, createdAt: true, author: { select: { name: true, email: true } } },
  });
  return rows.map((r) => ({ id: r.id, createdAt: r.createdAt.toISOString(), author: r.author ? r.author.name || r.author.email : null }));
}

export async function getRevision(id: string) {
  await requireEditor();
  return getDb().contentRevision.findUniqueOrThrow({ where: { id }, select: { id: true, objective: true, source: true } });
}

/** Vista previa de la Noción con el mismo pipeline que la publicación. */
export async function previewNotion(markdown: string, uiLocale: string) {
  await requireEditor();
  const ids = [...markdown.matchAll(/asset(?:="|:)([A-Za-z0-9_-]+)/g)].map((m) => m[1]!);
  const assets = ids.length ? await getDb().asset.findMany({ where: { id: { in: ids } } }) : [];
  const out = await compileNotion(markdown, { assets: Object.fromEntries(assets.map((a) => [a.id, a])) });
  const locale = loc(uiLocale);
  return {
    html: out.html,
    wordCount: out.wordCount,
    readingMinutes: out.readingMinutes,
    issues: out.issues.map((i) => ({ severity: i.severity, message: describeIssue({ ...i, code: `content.${i.code}`, category: 'content' }, locale) })),
  };
}

export async function checkObjective(text: string, locale: string) {
  return evaluateObjective(text, loc(locale), ONE_LAWS.maxObjectiveChars);
}

/** Valida la práctica: esquema, separación spec/key y (código) que la referencia pase sus tests. */
export async function validatePractice(yaml: string) {
  await requireEditor();
  let authoring: unknown;
  try {
    authoring = parseYaml(yaml);
  } catch (error) {
    return { ok: false, type: null, issues: [`YAML: ${(error as Error).message}`], locales: [] as string[] };
  }
  const compiled = compilePractice(authoring);
  if (compiled.type === 'CODE') {
    const runner = await getCodeRunner();
    for (const [locale, entry] of Object.entries(compiled.locales)) {
      const issues = await verifyReference(entry.spec as CodeSpec, entry.key as CodeKey, runner);
      compiled.issues.push(...issues.map((i) => `[${locale}] ${i}`));
    }
  }
  return { ok: compiled.issues.length === 0, type: compiled.type, issues: compiled.issues, locales: Object.keys(compiled.locales) };
}

export async function importHtml(html: string) {
  await requireEditor();
  return htmlToMarkdown(html.slice(0, 500_000));
}

// ─── Publicación ──────────────────────────────────────────────────────────

export async function checkCourse(courseId: string, uiLocale: string) {
  await requireEditor();
  const result = await publishCourse(getDb(), courseId, { dryRun: true, runner: await getCodeRunner() });
  return describe(result.report, loc(uiLocale));
}

/**
 * Avisos por correo DESPUÉS de responder (`after`): la acción no espera a SMTP/Resend
 * y un fallo de envío no rompe el flujo. Lotes pequeños para no saturar el servidor de correo.
 */
function notifyLater(build: () => Promise<{ to: string[]; email: ReturnType<typeof noticeEmail> } | null>) {
  after(async () => {
    const message = await build();
    if (!message) return;
    for (let i = 0; i < message.to.length; i += 5) {
      const results = await Promise.allSettled(message.to.slice(i, i + 5).map((address) => sendEmail({ to: address, ...message.email })));
      for (const r of results) if (r.status === 'rejected') await reportError(r.reason, { service: 'email', kind: 'studio-notice', subject: message.email.subject });
    }
  });
}

async function courseTitle(courseId: string) {
  const t = await getDb().courseTranslation.findMany({ where: { courseId }, select: { locale: true, title: true } });
  return (t.find((x) => x.locale === 'es') ?? t[0])?.title ?? 'Curso';
}

const studioCourseUrl = (courseId: string) => absolute(routes.studio('es', 'courses', courseId));
const displayName = (user: SessionUser) => user.name || user.email;

/** Editor → revisión. Solo llega a revisión lo que pasa el ONE Check. */
export async function submitReview(courseId: string, note: string, uiLocale: string) {
  const user = await requireEditor();
  try {
    const result = await submitForReview(getDb(), { courseId, actorId: user.id, note, runner: await getCodeRunner() });
    if (result.submitted) {
      notifyLater(async () => {
        // Cualquier miembro del equipo puede revisar: se avisa a todos menos a quien envía.
        const team = await getDb().user.findMany({
          where: { role: { in: ['EDITOR', 'ADMIN'] }, NOT: { id: user.id } },
          // Administradores primero, luego quien trabajó más recientemente; con tope para equipos grandes.
          orderBy: [{ role: 'desc' }, { updatedAt: 'desc' }],
          select: { email: true },
          take: 50,
        });
        const title = await courseTitle(courseId);
        return {
          to: team.map((a) => a.email),
          email: noticeEmail({ title: `Revisión pendiente: ${title}`, body: `${displayName(user)} envió «${title}» a revisión. Ya pasó el ONE Check.`, note, cta: 'Revisar en Studio', url: studioCourseUrl(courseId) }),
        };
      });
    }
    refresh();
    return { ok: true as const, submitted: result.submitted, report: describe(result.report, loc(uiLocale)) };
  } catch (error) {
    if (error instanceof EditorialError) return { ok: false as const, error: error.code };
    throw error;
  }
}

/** Revisor (editor o administrador) → devuelve el curso a borrador con una nota obligatoria. */
export async function requestCourseChanges(courseId: string, note: string) {
  const user = await requireEditor();
  try {
    await requestChanges(getDb(), { courseId, actorId: user.id, note });
  } catch (error) {
    if (error instanceof EditorialError) return { ok: false as const, error: error.code };
    throw error;
  }
  notifyLater(async () => {
    const author = await lastSubmitter(getDb(), courseId);
    if (!author || author.id === user.id) return null;
    const title = await courseTitle(courseId);
    return {
      to: [author.email],
      email: noticeEmail({ title: `Cambios pedidos: ${title}`, body: `${displayName(user)} revisó «${title}» y pidió cambios antes de publicarlo.`, note, cta: 'Abrir en Studio', url: studioCourseUrl(courseId) }),
    };
  });
  refresh();
  return { ok: true as const };
}

/** Editores y administradores publican; si había una revisión pendiente, cuenta como aprobada. */
export async function publish(courseId: string, uiLocale: string, note?: string) {
  const user = await requireEditor();
  const result = await publishWithAudit(getDb(), { courseId, actorId: user.id, note, runner: await getCodeRunner() });
  if (result.published) {
    revalidateCatalog(result.tags);
    const urls = Object.entries(result.slugs).map(([l, slug]) => absolute(routes.course(l as Locale, slug!)));
    // IndexNow y avisos, después de responder.
    after(() => pingIndexNow(urls));
    if (result.approved) {
      notifyLater(async () => {
        const author = await lastSubmitter(getDb(), courseId);
        if (!author || author.id === user.id) return null;
        const title = await courseTitle(courseId);
        return {
          to: [author.email],
          email: noticeEmail({ title: `Publicado: ${title}`, body: `${displayName(user)} aprobó y publicó «${title}». Ya está en el sitio, la API y el MCP.`, note, cta: 'Ver en Studio', url: studioCourseUrl(courseId) }),
        };
      });
    }
  }
  refresh();
  return { published: result.published, report: describe(result.report, loc(uiLocale)) };
}

export async function unpublish(courseId: string) {
  const user = await requireEditor();
  revalidateCatalog(await unpublishWithAudit(getDb(), { courseId, actorId: user.id }));
  refresh();
}

// ─── Recursos ─────────────────────────────────────────────────────────────

export async function createVideoUpload(title: string) {
  await requireEditor();
  const upload = await createStreamUpload();
  if (!upload) return { error: 'stream-not-configured' as const };
  const urls = streamUrls(upload.uid);
  const asset = await getDb().asset.create({ data: { kind: 'VIDEO', providerId: upload.uid, title, ...urls } });
  return { uploadURL: upload.uploadURL, assetId: asset.id };
}

// ─── Grafo: taxonomías, rutas, especializaciones ─────────────────────────

export async function saveTerm(form: FormData) {
  await requireEditor();
  const kind = str(form, 'kind') as TermInput['kind'];
  const translations: TermInput['translations'] = {};
  for (const locale of LOCALES) {
    const name = str(form, `name.${locale}`);
    if (name) translations[locale] = { name, slug: slugify(str(form, `slug.${locale}`) || name), description: str(form, `description.${locale}`) };
  }
  const key = str(form, 'key') || `${kind.toLowerCase()}/${slugify(translations.es?.name ?? translations.en?.name ?? 'term')}`;
  await upsertTerms(getDb(), [{ key, kind, parent: str(form, 'parent') || undefined, translations }]);
  await reindexGraph(getDb());
  revalidateCatalog(['graph', 'catalog', 'search']);
  refresh();
}

export async function saveSequence(kind: 'path' | 'specialization', form: FormData) {
  await requireEditor();
  const translations: Record<string, { title: string; slug: string; summary: string; outcomes?: string[] }> = {};
  for (const locale of LOCALES) {
    const title = str(form, `title.${locale}`);
    if (title) {
      translations[locale] = {
        title,
        slug: slugify(str(form, `slug.${locale}`) || title),
        summary: str(form, `summary.${locale}`),
        outcomes: str(form, `outcomes.${locale}`).split('\n').map((l) => l.trim()).filter(Boolean),
      };
    }
  }
  const items = str(form, 'items').split(/[\s,]+/).filter(Boolean);
  const key = str(form, 'key') || slugify(translations.es?.title ?? translations.en?.title ?? 'ruta');
  const input = { key, items, translations };
  if (kind === 'path') await upsertPaths(getDb(), [input]);
  else await upsertSpecializations(getDb(), [input]);
  await reindexGraph(getDb());
  revalidateCatalog(['graph', 'catalog', 'search']);
  refresh();
}

// ─── Distribución: organizaciones y API keys (solo ADMIN) ────────────────

export async function createOrganization(form: FormData) {
  await requireAdmin();
  const name = str(form, 'name');
  if (!name) return;
  await getDb().organization.create({
    data: { name, slug: slugify(str(form, 'slug') || name), domains: str(form, 'domains').split(/[\s,]+/).filter(Boolean) },
  });
  refresh();
}

export async function issueApiKey(organizationId: string, name: string) {
  await requireAdmin();
  const { key, record } = await createApiKeys(getDb()).issue({ organizationId, name: name || 'default' });
  refresh();
  return { key, prefix: record.prefix };
}

export async function revokeApiKey(id: string) {
  await requireAdmin();
  await createApiKeys(getDb()).revoke(id);
  refresh();
}
