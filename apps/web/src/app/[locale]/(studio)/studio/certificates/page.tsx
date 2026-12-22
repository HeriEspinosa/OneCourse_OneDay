import { Search } from 'lucide-react';
import { getDb } from '@one/db';
import {
  CertificatesManager,
  type StudioCertificateRow,
} from '@/components/studio/certificates-manager';
import { Pagination } from '@/components/studio/pagination';
import { PageHeader } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import {
  DEFAULT_ADMIN_PAGE_SIZE,
  buildPageHref,
  getPageInfo,
  pageParam,
  parsePageParam,
} from '@/lib/pagination';
import { routes } from '@/lib/routes';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

export default async function StudioCertificatesPage({
  searchParams,
}: PageProps<'/[locale]/studio/certificates'>) {
  const { locale, t: messages } = await getT();
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const t = messages.studio.certificates;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const statusParam = typeof sp.status === 'string' ? sp.status : '';
  const kindParam = typeof sp.kind === 'string' ? sp.kind : '';
  const kindFilter: 'PATH' | 'SPECIALIZATION' | undefined =
    kindParam === 'PATH' || kindParam === 'SPECIALIZATION' ? kindParam : undefined;
  const requestedPage = parsePageParam(sp.page);

  const where = {
    ...(statusParam === 'active'
      ? { revokedAt: null }
      : statusParam === 'revoked'
        ? { revokedAt: { not: null } }
        : {}),
    ...(kindFilter ? { kind: kindFilter } : {}),
    ...(q
      ? {
          OR: [
            { code: { contains: q, mode: 'insensitive' as const } },
            { recipientName: { contains: q, mode: 'insensitive' as const } },
            { refKey: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const db = getDb();
  // Primero se cuenta para acotar la página pedida al rango existente (p. ej. ?page=999).
  const total = await db.certificate.count({ where });
  const pageInfo = getPageInfo(requestedPage, DEFAULT_ADMIN_PAGE_SIZE, total);
  const certs = await db.certificate.findMany({
    where,
    orderBy: { issuedAt: 'desc' },
    skip: pageInfo.skip,
    take: pageInfo.pageSize,
    select: {
      id: true,
      code: true,
      kind: true,
      refKey: true,
      recipientName: true,
      score: true,
      issuedAt: true,
      revokedAt: true,
      revokedReason: true,
      user: { select: { email: true } },
    },
  });

  const rows: StudioCertificateRow[] = certs.map((c) => ({
    id: c.id,
    code: c.code,
    kind: c.kind,
    refKey: c.refKey,
    recipientName: c.recipientName,
    userEmail: c.user.email,
    score: c.score,
    issuedAt: c.issuedAt.toISOString(),
    revokedAt: c.revokedAt?.toISOString() ?? null,
    revokedReason: c.revokedReason,
    verifyUrl: routes.certificate(locale, c.code),
  }));

  const baseHref = routes.studio(locale, 'certificates');
  const pageUrl = (p: number) =>
    buildPageHref(baseHref, { q, status: statusParam, kind: kindParam, page: pageParam(p) });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={messages.studio.nav.adminGroup} title={t.title} lead={t.lead} />

      <form action={baseHref} method="get" className="card flex flex-wrap items-center gap-2.5 p-3">
        <div className="relative min-w-52 flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 size-4 text-muted"
            aria-hidden
          />
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder={t.searchPlaceholder}
            aria-label={t.searchPlaceholder}
            className="input !py-1.5 !pl-9 text-sm"
          />
        </div>
        <select name="status" defaultValue={statusParam} className="input !w-auto !py-1.5 text-sm">
          <option value="">{t.statusAll}</option>
          <option value="active">{t.statusActive}</option>
          <option value="revoked">{t.statusRevoked}</option>
        </select>
        <select name="kind" defaultValue={kindParam} className="input !w-auto !py-1.5 text-sm">
          <option value="">{t.kindAll}</option>
          <option value="PATH">{t.kindPath}</option>
          <option value="SPECIALIZATION">{t.kindSpec}</option>
        </select>
        <button type="submit" className="btn btn-primary !py-1.5 text-sm">
          {messages.nav.search}
        </button>
      </form>

      <CertificatesManager locale={locale} rows={rows} labels={t} common={messages.studio.common} />

      <Pagination info={pageInfo} hrefFor={pageUrl} labels={messages.studio.pagination} />
    </div>
  );
}
