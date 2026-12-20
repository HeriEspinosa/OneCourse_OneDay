import type { Locale } from '@one/core';
import { getMessages } from '@/i18n';
import { recommend } from '@/lib/data';
import { CourseCard } from './course-card';
import { SectionTitle } from './bits';

/** "Tu siguiente paso": cada curso lleva a otro según el grafo de aprendizaje. */
export async function NextSteps({ locale, courseId }: { locale: Locale; courseId: string }) {
  const t = getMessages(locale);
  const steps = await recommend(locale, courseId);
  if (!steps.length) return null;
  return (
    <section className="py-12">
      <SectionTitle title={t.course.nextStep} lead={t.course.nextStepLead} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {steps.map((step) => (
          <CourseCard
            key={step.id}
            course={step}
            locale={locale}
            eyebrow={
              step.pathTitle
                ? `${t.course.reasons['path-next']} · ${step.pathTitle}`
                : t.course.reasons[step.reasons[0] ?? 'shared-terms']
            }
          />
        ))}
      </div>
    </section>
  );
}
