import type { Locale } from '@one/core';
import type { Db } from '../client';

export interface SavedConceptNote {
  conceptId: string;
  courseId: string;
  bookmarked: boolean;
  content: string;
  updatedAt: Date;
  conceptTitle: string;
  conceptSlug: string;
  courseTitle: string;
  courseSlug: string;
}

/** Obtiene el marcador y nota personal de un estudiante para un concepto concreto. */
export async function getConceptNote(db: Db, userId: string, conceptId: string) {
  return db.conceptNote.findUnique({
    where: { userId_conceptId: { userId, conceptId } },
    select: { bookmarked: true, content: true, updatedAt: true },
  });
}

/** Crea o actualiza el marcador y/o nota personal del estudiante en un concepto. */
export async function upsertConceptNote(
  db: Db,
  params: {
    userId: string;
    conceptId: string;
    courseId: string;
    bookmarked?: boolean;
    content?: string;
  },
) {
  const existing = await db.conceptNote.findUnique({
    where: { userId_conceptId: { userId: params.userId, conceptId: params.conceptId } },
  });

  const nextBookmarked = params.bookmarked ?? existing?.bookmarked ?? false;
  const nextContent =
    params.content !== undefined ? params.content.trim() : (existing?.content ?? '');

  // Si el estudiante quita el marcador y deja la nota vacía, eliminamos la fila para no acumular basura.
  if (!nextBookmarked && !nextContent) {
    if (existing) {
      await db.conceptNote.delete({
        where: { userId_conceptId: { userId: params.userId, conceptId: params.conceptId } },
      });
    }
    return { bookmarked: false, content: '', updatedAt: new Date() };
  }

  return db.conceptNote.upsert({
    where: { userId_conceptId: { userId: params.userId, conceptId: params.conceptId } },
    create: {
      userId: params.userId,
      conceptId: params.conceptId,
      courseId: params.courseId,
      bookmarked: nextBookmarked,
      content: nextContent,
    },
    update: {
      bookmarked: nextBookmarked,
      content: nextContent,
    },
    select: { bookmarked: true, content: true, updatedAt: true },
  });
}

/** Lista los marcadores y notas del estudiante enriquecidos con slugs y títulos publicados. */
export async function listUserNotes(
  db: Db,
  userId: string,
  locale: Locale,
): Promise<SavedConceptNote[]> {
  const notes = await db.conceptNote.findMany({
    where: { userId },
    orderBy: { updatedAt: 'desc' },
    take: 100,
  });
  if (!notes.length) return [];

  const conceptIds = notes.map((n) => n.conceptId);
  const courseIds = [...new Set(notes.map((n) => n.courseId))];

  const [concepts, courses] = await Promise.all([
    db.publishedConcept.findMany({
      where: { conceptId: { in: conceptIds }, locale },
      select: { conceptId: true, title: true, slug: true },
    }),
    db.publishedCourse.findMany({
      where: { courseId: { in: courseIds }, locale },
      select: { courseId: true, title: true, slug: true },
    }),
  ]);

  const conceptMap = new Map(concepts.map((c) => [c.conceptId, c]));
  const courseMap = new Map(courses.map((c) => [c.courseId, c]));

  return notes
    .map((n) => {
      const c = conceptMap.get(n.conceptId);
      const course = courseMap.get(n.courseId);
      if (!c || !course) return null;
      return {
        conceptId: n.conceptId,
        courseId: n.courseId,
        bookmarked: n.bookmarked,
        content: n.content,
        updatedAt: n.updatedAt,
        conceptTitle: c.title,
        conceptSlug: c.slug,
        courseTitle: course.title,
        courseSlug: course.slug,
      };
    })
    .filter((item): item is SavedConceptNote => item !== null);
}
