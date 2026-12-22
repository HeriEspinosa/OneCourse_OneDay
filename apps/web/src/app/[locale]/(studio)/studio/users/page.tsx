import { Search } from 'lucide-react';
import { getDb, isSuperAdminEmail, type Role } from '@one/db';
import { Pagination } from '@/components/studio/pagination';
import { PageHeader } from '@/components/studio/ui';
import { UsersManager, type StudioUserRow } from '@/components/studio/users-manager';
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

export default async function StudioUsersPage({
  searchParams,
}: PageProps<'/[locale]/studio/users'>) {
  const { locale, t: messages } = await getT();
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN')
    return <p className="text-muted">{messages.studio.apiKeys.adminOnly}</p>;

  const t = messages.studio.users;
  const sp = await searchParams;
  const q = typeof sp.q === 'string' ? sp.q.trim() : '';
  const roleParam = typeof sp.role === 'string' ? sp.role : '';
  const roleFilter = (['LEARNER', 'EDITOR', 'ADMIN'] as const).includes(roleParam as Role)
    ? (roleParam as Role)
    : undefined;
  const requestedPage = parsePageParam(sp.page);

  const where = {
    ...(roleFilter ? { role: roleFilter } : {}),
    ...(q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' as const } },
            { name: { contains: q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
  };

  const db = getDb();
  // Primero se cuenta para acotar la página pedida al rango existente (p. ej. ?page=999).
  const total = await db.user.count({ where });
  const pageInfo = getPageInfo(requestedPage, DEFAULT_ADMIN_PAGE_SIZE, total);
  const users = await db.user.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    skip: pageInfo.skip,
    take: pageInfo.pageSize,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      sessions: { orderBy: { updatedAt: 'desc' }, take: 1, select: { updatedAt: true } },
      _count: { select: { enrollments: true, certificates: true } },
    },
  });

  const rows: StudioUserRow[] = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt.toISOString(),
    lastSessionAt: u.sessions[0]?.updatedAt.toISOString() ?? null,
    enrollments: u._count.enrollments,
    certificates: u._count.certificates,
    isSuperAdmin: isSuperAdminEmail(u.email),
    isSelf: u.id === user.id,
  }));

  const baseHref = routes.studio(locale, 'users');
  const pageUrl = (p: number) =>
    buildPageHref(baseHref, { q, role: roleFilter, page: pageParam(p) });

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
        <select
          name="role"
          defaultValue={roleFilter ?? ''}
          className="input !w-auto !py-1.5 text-sm"
        >
          <option value="">{t.roleAll}</option>
          <option value="ADMIN">{messages.nav.roles.ADMIN}</option>
          <option value="EDITOR">{messages.nav.roles.EDITOR}</option>
          <option value="LEARNER">{messages.nav.roles.LEARNER}</option>
        </select>
        <button type="submit" className="btn btn-primary !py-1.5 text-sm">
          {messages.nav.search}
        </button>
      </form>

      <UsersManager
        locale={locale}
        rows={rows}
        labels={t}
        roleLabels={messages.nav.roles}
        common={messages.studio.common}
      />

      <Pagination info={pageInfo} hrefFor={pageUrl} labels={messages.studio.pagination} />
    </div>
  );
}
