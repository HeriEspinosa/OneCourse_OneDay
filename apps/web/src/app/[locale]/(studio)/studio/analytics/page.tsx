import { connection } from 'next/server';
import { Award, BookCheck, Users } from 'lucide-react';
import { getCourseAnalytics, getDb, getStudioOverview } from '@one/db';
import { AnalyticsView } from '@/components/studio/analytics-view';
import { PageHeader, StatCard } from '@/components/studio/ui';
import { fmt } from '@/i18n';
import { getT } from '@/i18n/server';

export const instant = false;

export default async function StudioAnalyticsPage() {
  await connection();
  const { locale, t: messages } = await getT();
  const db = getDb();
  const [overview, analytics] = await Promise.all([
    getStudioOverview(db),
    getCourseAnalytics(db, locale),
  ]);
  const kpis = messages.studio.home.kpis;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={messages.studio.nav.editorialGroup}
        title={messages.studio.analytics.title}
        lead={messages.studio.analytics.lead}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={kpis.enrollments}
          value={overview.enrollments.total}
          hint={fmt(kpis.last30d, { n: overview.enrollments.last30Days })}
          icon={<Users className="size-5" />}
          tone="sun"
        />
        <StatCard
          label={kpis.published}
          value={overview.courses.published}
          hint={fmt(kpis.ofTotal, { total: overview.courses.total })}
          icon={<BookCheck className="size-5" />}
          tone="sprout"
        />
        <StatCard
          label={kpis.certificates}
          value={overview.certificates.active}
          hint={kpis.activeCerts}
          icon={<Award className="size-5" />}
          tone="sprout"
        />
        <StatCard
          label={messages.studio.nav.users}
          value={overview.users}
          icon={<Users className="size-5" />}
          tone="sky"
        />
      </div>

      <AnalyticsView
        locale={locale}
        courses={analytics.courses}
        hardConcepts={analytics.hardConcepts}
        labels={messages.studio.analytics}
        statusLabels={messages.studio.status}
        paginationLabels={messages.common.pagination}
      />
    </div>
  );
}
