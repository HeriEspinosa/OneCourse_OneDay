import { getDb, getSetting, listLegalOverrides } from '@one/db';
import { SiteManager, type LegalOverrideItem } from '@/components/studio/site-manager';
import { PageHeader } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import { AnnouncementSchema, type AnnouncementConfig } from '@/lib/site-content';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

const DEFAULT_ANNOUNCEMENT: AnnouncementConfig = {
  enabled: false,
  tone: 'promo',
  message: { es: '', en: '' },
  linkText: { es: '', en: '' },
  linkUrl: '',
  startsAt: null,
  endsAt: null,
  dismissible: true,
  version: '1',
};

export default async function StudioSitePage() {
  const { locale, t: messages } = await getT();
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const db = getDb();
  const [setting, overrides] = await Promise.all([
    getSetting(db, 'announcement'),
    listLegalOverrides(db),
  ]);

  const parsed = setting ? AnnouncementSchema.safeParse(setting.value) : null;
  const initialAnnouncement = parsed?.success ? parsed.data : DEFAULT_ANNOUNCEMENT;
  const initialOverrides: LegalOverrideItem[] = overrides.map((o) => ({
    kind: o.kind,
    locale: o.locale,
    title: o.title,
    lead: o.lead,
    body: o.body,
    updatedAt: o.updatedAt.toISOString(),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={messages.studio.nav.adminGroup}
        title={messages.studio.site.title}
        lead={messages.studio.site.lead}
      />
      <SiteManager
        uiLocale={locale}
        initialAnnouncement={initialAnnouncement}
        initialOverrides={initialOverrides}
        labels={messages.studio.site}
        common={messages.studio.common}
      />
    </div>
  );
}
