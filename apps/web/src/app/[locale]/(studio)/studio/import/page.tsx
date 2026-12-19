import { CourseImporter } from '@/components/studio/course-importer';
import { PageHeader } from '@/components/studio/ui';
import { getT } from '@/i18n/server';

export const instant = false;

export default async function StudioImportPage() {
  const { locale, t } = await getT();
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.studio.home.eyebrow}
        title={t.studio.import.title}
        lead={t.studio.import.lead}
      />
      <CourseImporter
        locale={locale}
        labels={t.studio.import}
        levels={t.course.level}
        common={t.studio.common}
      />
    </div>
  );
}
