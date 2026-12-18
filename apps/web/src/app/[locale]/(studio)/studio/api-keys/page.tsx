import { getDb } from '@one/db';
import { createOrganization, revokeApiKey } from '@/app/actions/studio';
import { ApiKeyIssuer } from '@/components/studio/api-key-issuer';
import { Field, Panel } from '@/components/studio/ui';
import { getT } from '@/i18n/server';
import { getSessionUser } from '@/lib/session';
import { SITE_URL } from '@/lib/site';

export const instant = false;

export default async function ApiKeysStudio() {
  const { locale, t: messages } = await getT();
  const t = messages.studio.apiKeys;
  const user = await getSessionUser({ fresh: true });
  if (user?.role !== 'ADMIN') return <p className="text-muted">{t.adminOnly}</p>;
  const orgs = await getDb().organization.findMany({ orderBy: { createdAt: 'desc' }, include: { apiKeys: { orderBy: { createdAt: 'desc' } } } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t.title}</h1>
        <p className="mt-1 text-muted">
          REST: <code>{SITE_URL}/api/v1</code> · MCP: <code>{SITE_URL}/mcp</code> · {t.docs}: <code>{SITE_URL}/api/v1/docs</code>
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {orgs.map((org) => (
            <Panel key={org.id} title={org.name}>
              <p className="mb-3 text-xs text-muted">
                {org.slug} · {t.domains}: {org.domains.join(', ') || '—'}
              </p>
              <ul className="mb-4 divide-y divide-line text-sm">
                {org.apiKeys.map((key) => (
                  <li key={key.id} className="flex flex-wrap items-center gap-3 py-2">
                    <code className="font-mono">{key.prefix}…</code>
                    <span>{key.name}</span>
                    <span className="text-xs text-muted">{key.rateLimitPerMin}/min · {t.lastUsed} {key.lastUsedAt ? key.lastUsedAt.toLocaleString(locale) : t.never}</span>
                    {key.revokedAt ? (
                      <span className="ml-auto text-xs font-semibold text-danger">{t.revoked}</span>
                    ) : (
                      <form action={revokeApiKey.bind(null, key.id)} className="ml-auto">
                        <button className="text-xs font-semibold text-danger hover:underline">{t.revoke}</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
              <ApiKeyIssuer organizationId={org.id} labels={t} />
            </Panel>
          ))}
          {!orgs.length ? <p className="text-muted">{t.noOrgs}</p> : null}
        </div>
        <Panel title={t.newOrg}>
          <form action={createOrganization} className="space-y-3">
            <Field label={t.name}>
              <input name="name" required className="input" placeholder="Acme Corp" />
            </Field>
            <Field label={t.slug} hint={t.optional}>
              <input name="slug" className="input font-mono text-sm" />
            </Field>
            <Field label={t.allowedDomains} hint={t.commaSeparated}>
              <input name="domains" className="input font-mono text-sm" placeholder="intranet.acme.com, lms.acme.com" />
            </Field>
            <button className="btn btn-primary w-full">{t.createOrg}</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
