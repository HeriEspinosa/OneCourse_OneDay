import { getDb } from '@one/db';
import { createOrganization, revokeApiKey } from '@/app/actions/studio';
import { ApiKeyIssuer } from '@/components/studio/api-key-issuer';
import { DistributionSnippets, OrgActions } from '@/components/studio/org-manager';
import { Pagination } from '@/components/shared/pagination';
import { Field, PageHeader, Panel } from '@/components/studio/ui';
import { fmt } from '@/i18n';
import { getT } from '@/i18n/server';
import { buildPageHref, getPageInfo, pageParam, parsePageParam } from '@/lib/pagination';
import { routes } from '@/lib/routes';
import { SITE_URL } from '@/lib/site';
import { getStudioUser } from '@/lib/studio-auth';

export const instant = false;

/** Organizaciones por página: cada una es una sección con sus claves. */
const ORG_PAGE_SIZE = 5;

/**
 * Pantalla de API y MCP (solo ADMIN).
 *
 * Paso a paso (guion de video):
 * 1. Columna principal: una sección plegable por organización con sus claves y el emisor de claves nuevas.
 * 2. Las organizaciones se paginan de 5 en 5 (las más recientes primero).
 * 3. Columna lateral: crear organización y fragmentos de distribución, también plegables.
 */
export default async function ApiKeysStudio({
  searchParams,
}: PageProps<'/[locale]/studio/api-keys'>) {
  const { locale, t: messages } = await getT();
  const t = messages.studio.apiKeys;
  const common = messages.studio.common;
  const user = await getStudioUser();
  if (user?.role !== 'ADMIN') return <p className="text-muted">{t.adminOnly}</p>;

  const db = getDb();
  const total = await db.organization.count();
  const pageInfo = getPageInfo(parsePageParam((await searchParams).page), ORG_PAGE_SIZE, total);
  const orgs = await db.organization.findMany({
    orderBy: { createdAt: 'desc' },
    skip: pageInfo.skip,
    take: pageInfo.pageSize,
    include: { apiKeys: { orderBy: { createdAt: 'desc' } } },
  });
  const baseHref = routes.studio(locale, 'api-keys');
  const pageUrl = (p: number) => buildPageHref(baseHref, { page: pageParam(p) });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={messages.studio.nav.adminGroup}
        title={t.title}
        lead={`REST: ${SITE_URL}/api/v1 · MCP: ${SITE_URL}/mcp · ${t.docs}: ${SITE_URL}/api/v1/docs`}
      />

      <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {orgs.map((org, index) => (
            <Panel
              key={org.id}
              collapsible
              id={`org-${org.slug}`}
              // Con pocas organizaciones se ven todas; con muchas, solo la primera arranca abierta.
              defaultOpen={orgs.length <= 2 || index === 0}
              title={org.name}
              actions={
                <>
                  <span className="rounded-full bg-paper px-2.5 py-1 text-xs font-semibold text-muted">
                    {fmt(t.activeKeys, {
                      active: org.apiKeys.filter((key) => !key.revokedAt).length,
                      total: org.apiKeys.length,
                    })}
                  </span>
                  <OrgActions org={org} labels={t} common={common} />
                </>
              }
            >
              <p className="mb-3 text-xs text-muted">
                <code className="font-mono">{org.slug}</code> · {t.domains}:{' '}
                {org.domains.join(', ') || '—'}
              </p>
              <ul className="mb-4 divide-y divide-line text-sm">
                {org.apiKeys.map((key) => (
                  <li key={key.id} className="flex flex-wrap items-center gap-2.5 py-2">
                    <code className="font-mono text-xs">{key.prefix}…</code>
                    <span className="font-medium">{key.name}</span>
                    <span className="text-xs text-muted">
                      {key.rateLimitPerMin}/min · {key.scopes.join(', ')} · {t.lastUsed}{' '}
                      {key.lastUsedAt ? key.lastUsedAt.toLocaleString(locale) : t.never}
                    </span>
                    {key.revokedAt ? (
                      <span className="ml-auto text-xs font-semibold text-danger">{t.revoked}</span>
                    ) : (
                      <form action={revokeApiKey.bind(null, key.id)} className="ml-auto">
                        <button className="text-xs font-semibold text-danger hover:underline">
                          {t.revoke}
                        </button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
              <ApiKeyIssuer
                organizationId={org.id}
                labels={t}
                copyLabel={common.copy}
                copiedLabel={common.copied}
              />
            </Panel>
          ))}
          {!orgs.length ? <p className="text-muted">{t.noOrgs}</p> : null}
          <Pagination info={pageInfo} hrefFor={pageUrl} labels={messages.common.pagination} />
        </div>

        <div className="space-y-6">
          <Panel collapsible id="api-new-org" title={t.newOrg}>
            <form action={createOrganization} className="space-y-3">
              <Field label={t.name}>
                <input name="name" required className="input" placeholder="Acme Corp" />
              </Field>
              <Field label={t.slug} hint={t.optional}>
                <input name="slug" className="input font-mono text-sm" />
              </Field>
              <Field label={t.allowedDomains} hint={t.commaSeparated}>
                <input
                  name="domains"
                  className="input font-mono text-sm"
                  placeholder="intranet.acme.com, lms.acme.com"
                />
              </Field>
              <button className="btn btn-primary w-full">{t.createOrg}</button>
            </form>
          </Panel>

          <Panel collapsible id="api-snippets" title={t.snippets}>
            <DistributionSnippets siteUrl={SITE_URL} locale={locale} labels={t} common={common} />
          </Panel>
        </div>
      </div>
    </div>
  );
}
