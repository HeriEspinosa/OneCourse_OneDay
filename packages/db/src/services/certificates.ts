import { randomBytes } from 'node:crypto';
import {
  CERTIFICATION_RULES,
  consolidationOpensAt,
  evaluatePathCertificate,
  evaluateSpecializationCertificate,
  formatCertificateCode,
  normalizeCertificateCode,
  type CertificateKind,
  type CertificationVerdict,
  type ConceptEvidence,
  type Locale,
  type PathRequirementId,
  type SpecializationRequirementId,
} from '@one/core';
import type { Db } from '../client';
import { Prisma } from '../generated/prisma/client';

/**
 * Certificación ONE: evalúa la evidencia (intentos calificados en el servidor) y emite
 * credenciales verificables. Las reglas viven en `@one/core` (certification.ts); aquí solo
 * se reúnen los datos y se guarda una instantánea inmutable de lo acreditado.
 */

const utcDay = (date: Date) => date.toISOString().slice(0, 10);

export interface CertificateSnapshot {
  rulesVersion: number;
  titles: Partial<Record<Locale, string>>;
  summaries: Partial<Record<Locale, string>>;
  /** Solo especializaciones: competencias acreditadas por idioma. */
  outcomes?: Partial<Record<Locale, string[]>>;
  /** Solo especializaciones: rutas incluidas (con su certificado). */
  paths?: Array<{
    key: string;
    titles: Partial<Record<Locale, string>>;
    certificateCode: string | null;
  }>;
  courses: Array<{
    key: string;
    titles: Partial<Record<Locale, string>>;
    slugs: Partial<Record<Locale, string>>;
    minutes: number;
  }>;
  evidence: {
    concepts: number;
    averageScore: number;
    activeDays: number;
    firstPassAt: string | null;
    lastPassAt: string | null;
  };
}

export interface CertificateView {
  code: string;
  kind: CertificateKind;
  refKey: string;
  /** Slug actual de la ruta/especialización en el idioma pedido (si sigue publicada). */
  slug: string | null;
  title: string;
  summary: string;
  recipientName: string;
  score: number;
  minutes: number;
  issuedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  rulesVersion: number;
  outcomes: string[];
  courses: Array<{ key: string; title: string; slug: string | null; minutes: number }>;
  paths: Array<{ key: string; title: string; certificateCode: string | null }>;
  evidence: CertificateSnapshot['evidence'];
}

export interface PathProgress {
  id: string;
  key: string;
  slug: string;
  title: string;
  courseCount: number;
  verdict: CertificationVerdict<PathRequirementId>;
  certificate: { code: string; issuedAt: string } | null;
}

export interface SpecializationProgress {
  id: string;
  key: string;
  slug: string;
  title: string;
  verdict: CertificationVerdict<SpecializationRequirementId>;
  certificate: { code: string; issuedAt: string } | null;
  /** Por ruta: desde cuándo cuenta el repaso y un concepto sugerido para repasar. */
  consolidation: Array<{
    pathKey: string;
    title: string;
    done: boolean;
    opensAt: string | null;
    review: { courseSlug: string; conceptSlug: string; title: string } | null;
  }>;
}

const pick = <T>(rows: Array<{ locale: Locale } & T>, locale: Locale) =>
  rows.find((r) => r.locale === locale) ?? rows[0];
const byLocale = <T, K extends keyof T>(rows: Array<{ locale: Locale } & T>, key: K) =>
  Object.fromEntries(rows.map((r) => [r.locale, r[key]])) as Partial<Record<Locale, T[K]>>;

export function createCertificates(db: Db) {
  /** Rutas con sus cursos publicados (en orden) y los conceptos publicados de cada curso. */
  async function loadPaths(where: Prisma.PathWhereInput = {}) {
    const paths = await db.path.findMany({
      where,
      orderBy: { order: 'asc' },
      include: {
        translations: true,
        courses: { orderBy: { order: 'asc' }, select: { courseId: true } },
      },
    });
    const courseIds = [...new Set(paths.flatMap((p) => p.courses.map((c) => c.courseId)))];
    const [concepts, courses] = await Promise.all([
      db.publishedConcept.findMany({
        where: { courseId: { in: courseIds } },
        select: {
          conceptId: true,
          courseId: true,
          locale: true,
          slug: true,
          title: true,
          order: true,
        },
      }),
      db.publishedCourse.findMany({
        where: { courseId: { in: courseIds } },
        select: {
          courseId: true,
          locale: true,
          slug: true,
          title: true,
          minutes: true,
          course: { select: { key: true } },
        },
      }),
    ]);
    const conceptsByCourse = new Map<string, string[]>();
    for (const c of concepts) {
      const list = conceptsByCourse.get(c.courseId) ?? [];
      if (!list.includes(c.conceptId)) list.push(c.conceptId);
      conceptsByCourse.set(c.courseId, list);
    }
    return {
      concepts,
      courses,
      paths: paths.map((p) => ({
        ...p,
        // Solo cuentan los cursos publicados en algún idioma.
        courseIds: p.courses.map((c) => c.courseId).filter((id) => conceptsByCourse.has(id)),
        conceptsOf: (courseId: string) => conceptsByCourse.get(courseId) ?? [],
      })),
    };
  }

  type LoadedPath = Awaited<ReturnType<typeof loadPaths>>['paths'][number];

  async function loadEvidence(userId: string, conceptIds: string[]) {
    const [progress, passes] = await Promise.all([
      db.conceptProgress.findMany({
        where: { userId, conceptId: { in: conceptIds } },
        select: { conceptId: true, status: true, bestScore: true },
      }),
      db.attempt.findMany({
        where: { userId, conceptId: { in: conceptIds }, passed: true, submittedAt: { not: null } },
        select: { conceptId: true, submittedAt: true, integrity: true },
        orderBy: { submittedAt: 'asc' },
      }),
    ]);
    const evidence = new Map<string, ConceptEvidence>();
    for (const p of progress)
      evidence.set(p.conceptId, {
        passed: p.status === 'PASSED',
        bestScore: p.bestScore,
        cleanPass: false,
      });
    for (const a of passes) {
      const flags = (a.integrity as { flags?: unknown[] } | null)?.flags;
      if (Array.isArray(flags) && flags.length === 0) {
        const e = evidence.get(a.conceptId);
        if (e) e.cleanPass = true;
      }
    }
    return {
      evidence,
      passes: passes.map((a) => ({ conceptId: a.conceptId, at: a.submittedAt! })),
    };
  }

  function pathConcepts(path: LoadedPath) {
    return [...new Set(path.courseIds.flatMap((id) => path.conceptsOf(id)))];
  }

  function evaluatePath(
    path: LoadedPath,
    evidence: Map<string, ConceptEvidence>,
    passes: Array<{ conceptId: string; at: Date }>,
  ) {
    const ids = new Set(pathConcepts(path));
    const activeDays = new Set(passes.filter((p) => ids.has(p.conceptId)).map((p) => utcDay(p.at)))
      .size;
    return {
      activeDays,
      verdict: evaluatePathCertificate({
        courses: path.courseIds.map((id) => ({ conceptIds: path.conceptsOf(id) })),
        evidence,
        activeDays,
      }),
    };
  }

  async function newCode(kind: CertificateKind) {
    for (let i = 0; i < 5; i++) {
      const code = formatCertificateCode(kind, randomBytes(8));
      if (!(await db.certificate.findUnique({ where: { code }, select: { id: true } })))
        return code;
    }
    throw new Error('no se pudo generar un código de certificado único');
  }

  /** Inserta el certificado; si ya existía (carrera entre dos envíos), devuelve null sin fallar. */
  async function insert(
    data: Omit<Prisma.CertificateUncheckedCreateInput, 'code'> & { kind: CertificateKind },
  ) {
    try {
      return await db.certificate.create({
        data: { ...data, code: await newCode(data.kind) },
        select: { code: true, kind: true, refKey: true },
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')
        return null;
      throw error;
    }
  }

  function courseSnapshot(loaded: Awaited<ReturnType<typeof loadPaths>>, courseIds: string[]) {
    return [...new Set(courseIds)].flatMap((id) => {
      const rows = loaded.courses.filter((c) => c.courseId === id);
      if (!rows.length) return [];
      return [
        {
          key: rows[0]!.course.key,
          titles: Object.fromEntries(rows.map((r) => [r.locale, r.title])),
          slugs: Object.fromEntries(rows.map((r) => [r.locale, r.slug])),
          minutes: Math.max(...rows.map((r) => r.minutes)),
        },
      ];
    });
  }

  function passWindow(passes: Array<{ conceptId: string; at: Date }>, conceptIds: Set<string>) {
    const dates = passes.filter((p) => conceptIds.has(p.conceptId)).map((p) => p.at.getTime());
    return {
      firstPassAt: dates.length ? new Date(Math.min(...dates)).toISOString() : null,
      lastPassAt: dates.length ? new Date(Math.max(...dates)).toISOString() : null,
    };
  }

  /** Rutas y especializaciones en las que el estudiante tiene actividad. */
  async function relevant(userId: string, courseId?: string) {
    const enrollments = await db.enrollment.findMany({
      where: { userId, ...(courseId ? { courseId } : {}) },
      select: { courseId: true },
    });
    const courseIds = enrollments.map((e) => e.courseId);
    const owned = await db.certificate.findMany({
      where: { userId },
      select: { pathId: true, specializationId: true },
    });
    const pathFilter: Prisma.PathWhereInput = {
      OR: [
        { courses: { some: { courseId: { in: courseIds } } } },
        { id: { in: owned.flatMap((c) => (c.pathId ? [c.pathId] : [])) } },
      ],
    };
    const loaded = await loadPaths(pathFilter);
    const specs = await db.specialization.findMany({
      where: {
        OR: [
          { paths: { some: { pathId: { in: loaded.paths.map((p) => p.id) } } } },
          { id: { in: owned.flatMap((c) => (c.specializationId ? [c.specializationId] : [])) } },
        ],
      },
      orderBy: { order: 'asc' },
      include: {
        translations: true,
        paths: { orderBy: { order: 'asc' }, select: { pathId: true } },
      },
    });
    // Las especializaciones necesitan todas sus rutas, aunque el estudiante aún no las haya empezado.
    const missing = specs
      .flatMap((s) => s.paths.map((p) => p.pathId))
      .filter((id) => !loaded.paths.some((p) => p.id === id));
    const full = missing.length
      ? await loadPaths({
          id: { in: [...new Set([...loaded.paths.map((p) => p.id), ...missing])] },
        })
      : loaded;
    return { loaded: full, specs };
  }

  async function evaluateAll(userId: string, courseId?: string) {
    const { loaded, specs } = await relevant(userId, courseId);
    const allConcepts = [...new Set(loaded.paths.flatMap(pathConcepts))];
    const [{ evidence, passes }, certificates] = await Promise.all([
      loadEvidence(userId, allConcepts),
      db.certificate.findMany({
        where: { userId, revokedAt: null },
        select: { code: true, kind: true, pathId: true, specializationId: true, issuedAt: true },
      }),
    ]);
    return { loaded, specs, evidence, passes, certificates };
  }

  return {
    /**
     * Emite todos los certificados que el estudiante ya ganó. Idempotente.
     * Con `courseId`, solo revisa las rutas de ese curso (y sus especializaciones): lo usa el calificador tras aprobar.
     */
    async issueEligible(userId: string, options: { courseId?: string } = {}) {
      const user = await db.user.findUnique({ where: { id: userId }, select: { name: true } });
      const recipientName = user?.name.trim();
      // Sin nombre no hay credencial: el certificado es público y debe identificar a la persona.
      if (!recipientName) return [];
      const state = await evaluateAll(userId, options.courseId);
      const issued: Array<{ code: string; kind: CertificateKind; refKey: string }> = [];
      const pathCerts = new Map(
        state.certificates.filter((c) => c.pathId).map((c) => [c.pathId!, c]),
      );

      for (const path of state.loaded.paths) {
        if (pathCerts.has(path.id)) continue;
        const { verdict, activeDays } = evaluatePath(path, state.evidence, state.passes);
        if (!verdict.eligible) continue;
        const ids = new Set(pathConcepts(path));
        const courses = courseSnapshot(state.loaded, path.courseIds);
        const snapshot: CertificateSnapshot = {
          rulesVersion: CERTIFICATION_RULES.version,
          titles: byLocale(path.translations, 'title'),
          summaries: byLocale(path.translations, 'summary'),
          courses,
          evidence: {
            concepts: ids.size,
            averageScore: verdict.averageScore,
            activeDays,
            ...passWindow(state.passes, ids),
          },
        };
        const row = await insert({
          userId,
          kind: 'PATH',
          pathId: path.id,
          refKey: path.key,
          recipientName,
          score: verdict.averageScore,
          minutes: courses.reduce((s, c) => s + c.minutes, 0),
          rulesVersion: CERTIFICATION_RULES.version,
          snapshot: snapshot as unknown as Prisma.InputJsonValue,
        });
        if (row) {
          issued.push(row);
          pathCerts.set(path.id, {
            code: row.code,
            kind: 'PATH',
            pathId: path.id,
            specializationId: null,
            issuedAt: new Date(),
          });
        }
      }

      const owned = new Set(
        state.certificates.flatMap((c) => (c.specializationId ? [c.specializationId] : [])),
      );
      for (const spec of state.specs) {
        if (owned.has(spec.id)) continue;
        const paths = spec.paths.flatMap((sp) =>
          state.loaded.paths.filter((p) => p.id === sp.pathId),
        );
        const conceptIds = [...new Set(paths.flatMap(pathConcepts))];
        const verdict = evaluateSpecializationCertificate({
          conceptIds,
          evidence: state.evidence,
          paths: paths.map((p) => {
            const ids = new Set(pathConcepts(p));
            return {
              certifiedAt: pathCerts.get(p.id)?.issuedAt ?? null,
              passDates: state.passes.filter((x) => ids.has(x.conceptId)).map((x) => x.at),
            };
          }),
        });
        if (!verdict.eligible) continue;
        const ids = new Set(conceptIds);
        const courses = courseSnapshot(
          state.loaded,
          paths.flatMap((p) => p.courseIds),
        );
        const snapshot: CertificateSnapshot = {
          rulesVersion: CERTIFICATION_RULES.version,
          titles: byLocale(spec.translations, 'title'),
          summaries: byLocale(spec.translations, 'summary'),
          outcomes: byLocale(spec.translations, 'outcomes'),
          paths: paths.map((p) => ({
            key: p.key,
            titles: byLocale(p.translations, 'title'),
            certificateCode: pathCerts.get(p.id)?.code ?? null,
          })),
          courses,
          evidence: {
            concepts: ids.size,
            averageScore: verdict.averageScore,
            activeDays: new Set(
              state.passes.filter((p) => ids.has(p.conceptId)).map((p) => utcDay(p.at)),
            ).size,
            ...passWindow(state.passes, ids),
          },
        };
        const row = await insert({
          userId,
          kind: 'SPECIALIZATION',
          specializationId: spec.id,
          refKey: spec.key,
          recipientName,
          score: verdict.averageScore,
          minutes: courses.reduce((s, c) => s + c.minutes, 0),
          rulesVersion: CERTIFICATION_RULES.version,
          snapshot: snapshot as unknown as Prisma.InputJsonValue,
        });
        if (row) issued.push(row);
      }
      return issued;
    },

    /** Progreso hacia cada certificado (para "Mi aprendizaje"). No emite nada. */
    async overview(
      userId: string,
      locale: Locale,
    ): Promise<{ paths: PathProgress[]; specializations: SpecializationProgress[] }> {
      const state = await evaluateAll(userId);
      const certByPath = new Map(
        state.certificates.filter((c) => c.pathId).map((c) => [c.pathId!, c]),
      );
      const certBySpec = new Map(
        state.certificates.filter((c) => c.specializationId).map((c) => [c.specializationId!, c]),
      );
      const enrolled = new Set(
        (await db.enrollment.findMany({ where: { userId }, select: { courseId: true } })).map(
          (e) => e.courseId,
        ),
      );

      const paths: PathProgress[] = state.loaded.paths
        .filter((p) => p.courseIds.some((id) => enrolled.has(id)) || certByPath.has(p.id))
        .flatMap((path) => {
          const t = pick(path.translations, locale);
          if (!t) return [];
          const cert = certByPath.get(path.id);
          return [
            {
              id: path.id,
              key: path.key,
              slug: t.slug,
              title: t.title,
              courseCount: path.courseIds.length,
              verdict: evaluatePath(path, state.evidence, state.passes).verdict,
              certificate: cert ? { code: cert.code, issuedAt: cert.issuedAt.toISOString() } : null,
            },
          ];
        });

      const specializations: SpecializationProgress[] = state.specs.flatMap((spec) => {
        const t = pick(spec.translations, locale);
        if (!t) return [];
        const specPaths = spec.paths.flatMap((sp) =>
          state.loaded.paths.filter((p) => p.id === sp.pathId),
        );
        const conceptIds = [...new Set(specPaths.flatMap(pathConcepts))];
        const perPath = specPaths.map((p) => {
          const ids = new Set(pathConcepts(p));
          return {
            path: p,
            certifiedAt: certByPath.get(p.id)?.issuedAt ?? null,
            passDates: state.passes.filter((x) => ids.has(x.conceptId)).map((x) => x.at),
          };
        });
        const verdict = evaluateSpecializationCertificate({
          conceptIds,
          evidence: state.evidence,
          paths: perPath,
        });
        const cert = certBySpec.get(spec.id);
        return [
          {
            id: spec.id,
            key: spec.key,
            slug: t.slug,
            title: t.title,
            verdict,
            certificate: cert ? { code: cert.code, issuedAt: cert.issuedAt.toISOString() } : null,
            consolidation: perPath.map(({ path, certifiedAt, passDates }) => {
              const done = certifiedAt
                ? passDates.some((d) => d >= consolidationOpensAt(certifiedAt))
                : false;
              // Sugerencia de repaso: el concepto con menor dominio de la ruta (recuperación donde más falta).
              const weakest = pathConcepts(path)
                .map((id) => ({ id, score: state.evidence.get(id)?.bestScore ?? 0 }))
                .sort((a, b) => a.score - b.score)[0];
              const concept = weakest
                ? (state.loaded.concepts.find(
                    (c) => c.conceptId === weakest.id && c.locale === locale,
                  ) ?? state.loaded.concepts.find((c) => c.conceptId === weakest.id))
                : undefined;
              const course = concept
                ? state.loaded.courses.find(
                    (c) => c.courseId === concept.courseId && c.locale === concept.locale,
                  )
                : undefined;
              return {
                pathKey: path.key,
                title: pick(path.translations, locale)?.title ?? path.key,
                done,
                opensAt: certifiedAt ? consolidationOpensAt(certifiedAt).toISOString() : null,
                review:
                  concept && course
                    ? { courseSlug: course.slug, conceptSlug: concept.slug, title: concept.title }
                    : null,
              };
            }),
          },
        ];
      });

      return { paths, specializations };
    },

    /** Lectura PÚBLICA para la página de verificación. Solo datos que el certificado muestra. */
    async verify(rawCode: string, locale: Locale): Promise<CertificateView | null> {
      const code = normalizeCertificateCode(rawCode);
      if (!code) return null;
      const row = await db.certificate.findUnique({
        where: { code },
        select: {
          code: true,
          kind: true,
          refKey: true,
          recipientName: true,
          score: true,
          minutes: true,
          issuedAt: true,
          revokedAt: true,
          revokedReason: true,
          rulesVersion: true,
          snapshot: true,
          path: { select: { translations: { select: { locale: true, slug: true } } } },
          specialization: { select: { translations: { select: { locale: true, slug: true } } } },
        },
      });
      if (!row) return null;
      const s = row.snapshot as unknown as CertificateSnapshot;
      const tr = <T>(m: Partial<Record<Locale, T>> | undefined): T | undefined =>
        m ? (m[locale] ?? Object.values(m)[0]) : undefined;
      const slugs = row.path?.translations ?? row.specialization?.translations ?? [];
      return {
        code: row.code,
        kind: row.kind,
        refKey: row.refKey,
        slug: slugs.find((t) => t.locale === locale)?.slug ?? null,
        title: tr(s.titles) ?? row.refKey,
        summary: tr(s.summaries) ?? '',
        recipientName: row.recipientName,
        score: row.score,
        minutes: row.minutes,
        issuedAt: row.issuedAt.toISOString(),
        revokedAt: row.revokedAt?.toISOString() ?? null,
        revokedReason: row.revokedReason,
        rulesVersion: row.rulesVersion,
        outcomes: tr(s.outcomes) ?? [],
        courses: s.courses.map((c) => ({
          key: c.key,
          title: tr(c.titles) ?? c.key,
          slug: c.slugs[locale] ?? null,
          minutes: c.minutes,
        })),
        paths: (s.paths ?? []).map((p) => ({
          key: p.key,
          title: tr(p.titles) ?? p.key,
          certificateCode: p.certificateCode,
        })),
        evidence: s.evidence,
      };
    },

    async listForUser(userId: string, locale: Locale) {
      const rows = await db.certificate.findMany({
        where: { userId },
        orderBy: { issuedAt: 'desc' },
        select: {
          code: true,
          kind: true,
          snapshot: true,
          issuedAt: true,
          revokedAt: true,
          score: true,
        },
      });
      return rows.map((r) => {
        const titles = (r.snapshot as unknown as CertificateSnapshot).titles;
        return {
          code: r.code,
          kind: r.kind,
          title: titles[locale] ?? Object.values(titles)[0] ?? r.code,
          issuedAt: r.issuedAt.toISOString(),
          revoked: Boolean(r.revokedAt),
          score: r.score,
        };
      });
    },

    /**
     * Comprobación ligera para el Proxy: ¿existe un certificado (vigente o revocado) con este código?
     * Solo consulta la clave única, para decidir el estado HTTP (200 o 404) antes de que empiece el streaming.
     */
    async exists(rawCode: string): Promise<boolean> {
      const code = normalizeCertificateCode(rawCode);
      if (!code) return false;
      return (await db.certificate.count({ where: { code } })) > 0;
    },

    /** Revocación (fraude comprobado, error de emisión). La verificación pública lo mostrará. */
    async revoke(rawCode: string, reason: string) {
      const code = normalizeCertificateCode(rawCode);
      if (!code) return null;
      return db.certificate
        .update({
          where: { code },
          data: { revokedAt: new Date(), revokedReason: reason },
          select: { code: true },
        })
        .catch(() => null);
    },

    /** Restaura un certificado revocado por error (vuelve a verificarse como vigente). */
    async restore(rawCode: string) {
      const code = normalizeCertificateCode(rawCode);
      if (!code) return null;
      return db.certificate
        .update({
          where: { code },
          data: { revokedAt: null, revokedReason: null },
          select: { code: true },
        })
        .catch(() => null);
    },
  };
}

export type Certificates = ReturnType<typeof createCertificates>;
