import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { Bookmark, CheckCircle2, Flame, Heart, StickyNote, Users } from 'lucide-react';
import { LOCALES, type Locale } from '@one/core';
import {
  getDb,
  getLearnerPreferences,
  listUserDonations,
  listUserNotes,
  listUserOrganizations,
} from '@one/db';
import { PageHero } from '@/components/catalog/bits';
import { CertificatesPanel } from '@/components/certification/certificates-panel';
import { AccountData } from '@/components/site/account-data';
import { PreferencesPanel } from '@/components/site/preferences-panel';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';
import { getLearning } from '@/lib/services';
import { getSessionUser } from '@/lib/session';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  return pageMetadata({
    locale,
    title: t.learning.title,
    description: t.learning.streakHint,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.learning(l)])),
    noindex: true,
  });
}

async function Dashboard({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const user = await getSessionUser();
  if (!user) redirect(routes.signIn(locale, routes.learning(locale)));
  const learning = await getLearning();
  const db = getDb();
  const [streak, courses, notes, prefs, orgs, donationInfo] = await Promise.all([
    learning.streak(user.id),
    learning.myLearning(user.id, locale),
    listUserNotes(db, user.id, locale),
    getLearnerPreferences(db, user.id),
    listUserOrganizations(db, user.id),
    listUserDonations(db, user.id),
  ]);
  const inProgress = courses.filter((c) => !c.completedAt);
  const completed = courses.filter((c) => c.completedAt);
  const isEn = locale === 'en';

  return (
    <div className="space-y-12">
      <section className="card flex flex-wrap items-center gap-6 p-6">
        <span className="grid size-20 place-items-center rounded-full bg-sun-soft">
          <Flame className="size-10 text-sun-strong" aria-hidden />
        </span>
        <div className="flex-1">
          <p className="font-display text-5xl font-extrabold">{streak.current}</p>
          <p className="font-semibold">{t.learning.streak}</p>
          <p className="mt-1 text-sm text-muted">
            {streak.today ? t.learning.today : t.learning.notToday}
          </p>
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
                  <Link
                    href={routes.course(locale, course.slug)}
                    className="card card-hover block p-5"
                  >
                    <p className="flex items-center gap-2 font-bold">
                      {completedAt ? (
                        <CheckCircle2 className="size-5 text-sprout" aria-hidden />
                      ) : null}
                      {course.title}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {t.course.progress
                        .replace('{done}', String(passed))
                        .replace('{total}', String(total))}
                    </p>
                    <div className="mt-3 flex gap-1" aria-hidden>
                      {Array.from({ length: total }, (_, i) => (
                        <span
                          key={i}
                          className={`h-1.5 flex-1 rounded-full ${i < passed ? 'bg-sprout' : 'bg-line'}`}
                        />
                      ))}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null,
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Link href={routes.teams(locale)} className="card card-hover flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sky-soft text-sky-strong">
            <Users className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {isEn ? 'Teams & organizations' : 'Equipos y organizaciones'}
            </p>
            <p className="text-sm text-muted">
              {orgs.length
                ? isEn
                  ? `${orgs.length} active team(s) and assigned paths`
                  : `${orgs.length} equipo(s) y rutas asignadas`
                : isEn
                  ? 'Manage B2B team paths and progress'
                  : 'Gestiona rutas y progreso de tu equipo'}
            </p>
          </div>
        </Link>

        <Link href={routes.donate(locale)} className="card card-hover flex items-center gap-4 p-5">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-sun-soft text-sun-strong">
            <Heart className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold">
              {isEn ? 'Support OneCourse OneDay' : 'Apoyar OneCourse OneDay'}
            </p>
            <p className="text-sm text-muted">
              {donationInfo.donations.length
                ? isEn
                  ? `Thank you for your ${donationInfo.donations.length} voluntary contribution(s)`
                  : `Gracias por tu(s) ${donationInfo.donations.length} aporte(s) voluntario(s)`
                : isEn
                  ? '100% free platform — make a voluntary donation to support servers'
                  : 'Plataforma 100 % gratuita — haz una donación voluntaria'}
            </p>
          </div>
        </Link>
      </div>

      {notes.length ? (
        <section>
          <h2 className="mb-4 text-2xl font-bold">
            {isEn ? 'Bookmarks & personal notes' : 'Marcadores y notas personales'}
          </h2>
          <ul className="grid gap-3 md:grid-cols-2">
            {notes.map((n) => (
              <li key={n.conceptId}>
                <Link
                  href={routes.concept(locale, n.courseSlug, n.conceptSlug)}
                  className="card card-hover block p-5"
                >
                  <div className="flex items-center gap-2 text-xs text-muted">
                    {n.bookmarked ? (
                      <Bookmark className="size-3.5 text-sun-strong" aria-hidden />
                    ) : (
                      <StickyNote className="size-3.5 text-sky-strong" aria-hidden />
                    )}
                    <span>{n.courseTitle}</span>
                  </div>
                  <p className="mt-1 font-bold">{n.conceptTitle}</p>
                  {n.content ? (
                    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-sm text-muted">
                      {n.content}
                    </p>
                  ) : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <PreferencesPanel
        locale={locale}
        initial={{
          emailReminders: prefs?.emailReminders ?? true,
          publicProfile: prefs?.publicProfile ?? false,
          handle: prefs?.handle ?? null,
        }}
      />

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
