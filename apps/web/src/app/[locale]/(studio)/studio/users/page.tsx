import Link from 'next/link';
import { Search } from 'lucide-react';
import { getDb, isSuperAdminEmail, type Role } from '@one/db';
import { PageHeader } from '@/components/studio/ui';
import { UsersManager, type StudioUserRow } from '@/components/studio/users-manager';
import { fmt } from '@/i18n';
import { getT } from '@/i18n/server';
import { routes } from '@/lib/routes';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

const PAGE_SIZE = 50;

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
  const page = Math.max(1, Number(typeof sp.page === 'string' ? sp.page : 1) || 1);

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
  const [total, users] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        sessions: { orderBy: { updatedAt: 'desc' }, take: 1, select: { updatedAt: true } },
        _count: { select: { enrollments: true, certificates: true } },
      },
    }),
  ]);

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

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const baseHref = routes.studio(locale, 'users');
  const pageUrl = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (roleFilter) params.set('role', roleFilter);
    if (p > 1) params.set('page', String(p));
    const qs = params.toString();
    return qs ? `${baseHref}?${qs}` : baseHref;
  };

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

      {totalPages > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <span>{fmt(t.pageInfo, { page, totalPages, total })}</span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link href={pageUrl(page - 1)} className="btn btn-ghost !py-1.5 text-xs">
                ← {t.prev}
              </Link>
            ) : null}
            {page < totalPages ? (
              <Link href={pageUrl(page + 1)} className="btn btn-ghost !py-1.5 text-xs">
                {t.next} →
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
