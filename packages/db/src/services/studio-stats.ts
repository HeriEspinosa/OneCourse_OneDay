import type { Locale } from '@one/core';
import type { Db } from '../client';

/**
 * Métricas ejecutivas y analítica de aprendizaje para Studio.
 * Agrega datos de cursos, inscripciones, intentos y certificados sin cargar filas innecesarias.
 */

export interface StudioOverview {
  courses: { total: number; draft: number; review: number; published: number; archived: number };
  enrollments: { total: number; last30Days: number };
  certificates: { active: number; revoked: number };
  assets: number;
  users: number;
}

export interface CourseAnalyticsRow {
  id: string;
  key: string;
  title: string;
  status: string;
  enrollments: number;
  completions: number;
  attempts: number;
  passedAttempts: number;
  passRate: number;
  avgScore: number;
}

export interface HardConceptRow {
  conceptId: string;
  courseId: string;
  courseTitle: string;
  conceptTitle: string;
  attempts: number;
  passed: number;
  passRate: number;
  avgScore: number;
}

export interface CourseAnalyticsResult {
  courses: CourseAnalyticsRow[];
  hardConcepts: HardConceptRow[];
}

export async function getStudioOverview(db: Db): Promise<StudioOverview> {
  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const [statusGroups, enrollmentsTotal, enrollments30d, activeCerts, revokedCerts, assets, users] =
    await Promise.all([
      db.course.groupBy({ by: ['status'], _count: { _all: true } }),
      db.enrollment.count(),
      db.enrollment.count({ where: { startedAt: { gte: since30d } } }),
      db.certificate.count({ where: { revokedAt: null } }),
      db.certificate.count({ where: { revokedAt: { not: null } } }),
      db.asset.count(),
      db.user.count(),
    ]);

  const byStatus = new Map(statusGroups.map((g) => [g.status, g._count._all]));
  const draft = byStatus.get('DRAFT') ?? 0;
  const review = byStatus.get('REVIEW') ?? 0;
  const published = byStatus.get('PUBLISHED') ?? 0;
  const archived = byStatus.get('ARCHIVED') ?? 0;

  return {
    courses: { total: draft + review + published + archived, draft, review, published, archived },
    enrollments: { total: enrollmentsTotal, last30Days: enrollments30d },
    certificates: { active: activeCerts, revoked: revokedCerts },
    assets,
    users,
  };
}

export async function getCourseAnalytics(db: Db, locale: Locale): Promise<CourseAnalyticsResult> {
  const [courses, enrollTotals, enrollCompleted, attemptStats, passedStats] = await Promise.all([
    db.course.findMany({
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        key: true,
        status: true,
        translations: { select: { locale: true, title: true } },
        concepts: {
          select: {
            id: true,
            key: true,
            translations: { select: { locale: true, title: true } },
          },
        },
      },
    }),
    db.enrollment.groupBy({ by: ['courseId'], _count: { _all: true } }),
    db.enrollment.groupBy({
      by: ['courseId'],
      where: { completedAt: { not: null } },
      _count: { _all: true },
    }),
    db.attempt.groupBy({
      by: ['conceptId'],
      where: { status: 'SUBMITTED' },
      _count: { _all: true },
      _avg: { score: true },
    }),
    db.attempt.groupBy({
      by: ['conceptId'],
      where: { status: 'SUBMITTED', passed: true },
      _count: { _all: true },
    }),
  ]);

  const enrollMap = new Map(enrollTotals.map((r) => [r.courseId, r._count._all]));
  const completedMap = new Map(enrollCompleted.map((r) => [r.courseId, r._count._all]));
  const attemptMap = new Map(
    attemptStats.map((r) => [r.conceptId, { count: r._count._all, avg: r._avg.score ?? 0 }]),
  );
  const passedMap = new Map(passedStats.map((r) => [r.conceptId, r._count._all]));

  const pickTitle = (translations: Array<{ locale: string; title: string }>, fallback: string) =>
    (translations.find((t) => t.locale === locale) ?? translations[0])?.title ?? fallback;

  const courseRows: CourseAnalyticsRow[] = [];
  const hardCandidates: HardConceptRow[] = [];

  for (const course of courses) {
    const courseTitle = pickTitle(course.translations, course.key);
    let attempts = 0;
    let passedAttempts = 0;
    let weightedScore = 0;

    for (const concept of course.concepts) {
      const stat = attemptMap.get(concept.id);
      if (!stat) continue;
      const passed = passedMap.get(concept.id) ?? 0;
      attempts += stat.count;
      passedAttempts += passed;
      weightedScore += stat.avg * stat.count;

      if (stat.count >= 5) {
        hardCandidates.push({
          conceptId: concept.id,
          courseId: course.id,
          courseTitle,
          conceptTitle: pickTitle(concept.translations, concept.key),
          attempts: stat.count,
          passed,
          passRate: stat.count ? passed / stat.count : 0,
          avgScore: stat.avg,
        });
      }
    }

    courseRows.push({
      id: course.id,
      key: course.key,
      title: courseTitle,
      status: course.status,
      enrollments: enrollMap.get(course.id) ?? 0,
      completions: completedMap.get(course.id) ?? 0,
      attempts,
      passedAttempts,
      passRate: attempts ? passedAttempts / attempts : 0,
      avgScore: attempts ? weightedScore / attempts : 0,
    });
  }

  hardCandidates.sort((a, b) => a.passRate - b.passRate || b.attempts - a.attempts);

  return {
    courses: courseRows,
    hardConcepts: hardCandidates.slice(0, 10),
  };
}
