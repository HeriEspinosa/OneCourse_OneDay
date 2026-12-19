import { AnnouncementBar } from '@/components/site/announcement-bar';
import { Footer } from '@/components/site/footer';
import { Header } from '@/components/site/header';
import { getLocale } from '@/i18n/server';

export default async function SiteLayout({ children }: LayoutProps<'/[locale]'>) {
  const locale = await getLocale();
  return (
    <>
      <AnnouncementBar locale={locale} />
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
