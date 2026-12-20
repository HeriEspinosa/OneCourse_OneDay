import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LOCALES } from '@one/core';
import { LogoMark } from '@one/ui';
import { SignInForm } from '@/components/site/sign-in-form';
import { getMessages } from '@/i18n';
import { getLocale } from '@/i18n/server';
import { MAGIC_LINK_ENABLED, SOCIAL_PROVIDERS } from '@/lib/auth';
import { routes } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = getMessages(locale);
  const description = MAGIC_LINK_ENABLED ? t.auth.lead : t.auth.leadSocial;
  return pageMetadata({
    locale,
    title: t.nav.signIn,
    description,
    paths: Object.fromEntries(LOCALES.map((l) => [l, routes.signIn(l)])),
    noindex: true,
  });
}

export default async function SignInPage() {
  const locale = await getLocale();
  const t = getMessages(locale);
  const lead = MAGIC_LINK_ENABLED
    ? t.auth.lead
    : SOCIAL_PROVIDERS.length
      ? t.auth.leadSocial
      : null;
  return (
    <div className="sunrise">
      <div className="container-one grid min-h-[70vh] place-items-center py-16">
        <div className="card w-full max-w-md p-8 shadow-one">
          <LogoMark className="size-10" />
          <h1 className="mt-5 text-3xl font-extrabold">{t.auth.title}</h1>
          {lead ? <p className="mt-2 text-muted">{lead}</p> : null}
          <div className="mt-8">
            <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-paper" />}>
              <SignInForm
                locale={locale}
                magicLinkEnabled={MAGIC_LINK_ENABLED}
                providers={SOCIAL_PROVIDERS}
                labels={t.auth}
              />
            </Suspense>
          </div>
          <p className="mt-6 text-xs text-muted">
            {t.auth.terms}{' '}
            <Link href={routes.termsOfUse(locale)} className="underline hover:text-ink">
              {t.footer.terms}
            </Link>{' '}
            ·{' '}
            <Link href={routes.privacy(locale)} className="underline hover:text-ink">
              {t.footer.privacy}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
