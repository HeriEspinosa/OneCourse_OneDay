import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { CheckCircle2, Flame } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import { PageHero } from '@/components/catalog/bits';
import { CertificatesPanel } from '@/components/certification/certificates-panel';
import { AccountData } from '@/components/site/account-data';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getLearning } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({ locale, title: t.learning.title, description: t.learning.streakHint, paths: Object.fromEntries(LOCALES.map((l) => [l, routes.learning(l)])), noindex: true });
}

async function Dashboard({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const user = await getSessionUser();
  if (!user) redirect(routes.signIn(locale, routes.learning(locale)));
  const learning = await getLearning();
  const [streak, courses] = await Promise.all([learning.streak(user.id), learning.myLearning(user.id, locale)]);
  const inProgress = courses.filter((c) => !c.completedAt);
  const completed = courses.filter((c) => c.completedAt);

  return (
    <div className="space-y-12">
      <section className="card flex flex-wrap items-center gap-6 p-6">
        <span className="grid size-20 place-items-center rounded-full bg-sun-soft">
          <Flame className="size-10 text-sun-strong" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-display text-5xl font-extrabold">{streak.current}</p>
          <p className="font-semibold">{t.learning.streak}</p>
          <p className="mt-1 text-sm text-muted">{streak.today ? t.learning.today : t.learning.notToday}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-3xl font-extrabold">{streak.totalDays}</p>
          <p className="text-sm text-muted">{t.learning.totalDays}</p>
        </div>
        <p className="basis-full text-xs text-muted">{t.learning.streakHint}</p>
      </section>

      <CertificatesPanel userId={user.id} locale={locale} />

      {!courses.length ? (
        <div className="card p-8 text-center">
          <p className="text-muted">{t.learning.empty}</p>
          <Link href={routes.courses(locale)} className="btn btn-sun mt-4">
            {t.learning.explore}
          </Link>
        </div>
      ) : null}

      {[
        { title: t.learning.inProgress, list: inProgress },
        { title: t.learning.completed, list: completed },
      ].map((group) =>
        group.list.length ? (
          <section key={group.title}>
            <h2 className="mb-4 text-2xl font-bold">{group.title}</h2>
            <ul className="grid gap-3 md:grid-cols-2">
              {group.list.map(({ course, passed, total, completedAt }) => (
                <li key={course.id}>
                  <Link href={routes.course(locale, course.slug)} className="card card-hover block p-5">
                    <p className="flex items-center gap-2 font-bold">
                      {completedAt ? <CheckCircle2 className="size-5 text-sprout" aria-hidden /> : null}
                      {course.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">{t.course.progress.replace('{done}', String(passed)).replace('{total}', String(total))}</p>
                    <div className="mt-3 flex gap-1" aria-hidden>
                      {Array.from({ length: total }, (_, i) => (
                        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < passed ? 'bg-sprout' : 'bg-line'}`} />
                      ))}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}

      <AccountData homeHref={routes.home(locale)} labels={t.learning.data} />
    </div>
  );
}

export default async function MyLearningPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  return (
    <>
      <PageHero title={t.learning.title} lead={t.one.tagline} />
      <div className="container-one py-10">
        <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-card" />}>
          <Dashboard locale={locale} />
        </Suspense>
      </div>
    </>
  );
}
