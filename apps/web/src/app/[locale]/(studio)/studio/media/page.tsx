import { listAssets } from '@/app/actions/studio-media';
import { MediaLibrary } from '@/components/studio/media-library';
import { PageHeader } from '@/components/studio/ui';
import { getT } from '@/i18n/server';

export const instant = false;

export default async function StudioMediaPage() {
  const { locale, t } = await getT();
  const initial = await listAssets({ kind: 'ALL', take: 48 });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.studio.home.eyebrow}
        title={t.studio.media.title}
        lead={t.studio.media.lead}
      />
      <MediaLibrary
        locale={locale}
        initialItems={initial.items}
        initialCursor={initial.nextCursor}
        labels={t.studio.media}
        common={t.studio.common}
      />
    </div>
  );
}
