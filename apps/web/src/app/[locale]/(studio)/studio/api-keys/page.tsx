import { getDb } from '@one/db';
import { createOrganization, revokeApiKey } from '@/app/actions/studio';
import { ApiKeyIssuer } from '@/components/studio/api-key-issuer';
import { Field, Panel } from '@/components/studio/ui';
import { getLocale } from '@/i18n/server';
import { getSessionUser } from '@/lib/session';
import { SITE_URL } from '@/lib/site';

export const instant = false;

export default async function ApiKeysStudio() {
  const locale = await getLocale();
  const user = await getSessionUser({ fresh: true });
  if (user?.role !== 'ADMIN') return <p className="text-muted">Solo los administradores gestionan organizaciones y API keys.</p>;
  const orgs = await getDb().organization.findMany({ orderBy: { createdAt: 'desc' }, include: { apiKeys: { orderBy: { createdAt: 'desc' } } } });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">Distribución: API y MCP</h1>
        <p className="mt-1 text-muted">
          REST: <code>{SITE_URL}/api/v1</code> · MCP: <code>{SITE_URL}/mcp</code> · Documentación: <code>{SITE_URL}/api/v1/docs</code>
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {orgs.map((org) => (
            <Panel key={org.id} title={org.name}>
              <p className="mb-3 text-xs text-muted">
                {org.slug} · dominios para embeds: {org.domains.join(', ') || '—'}
              </p>
              <ul className="mb-4 divide-y divide-line text-sm">
                {org.apiKeys.map((key) => (
                  <li key={key.id} className="flex flex-wrap items-center gap-3 py-2">
                    <code className="font-mono">{key.prefix}…</code>
                    <span>{key.name}</span>
                    <span className="text-xs text-muted">{key.rateLimitPerMin}/min · último uso {key.lastUsedAt ? key.lastUsedAt.toLocaleString(locale) : 'nunca'}</span>
                    {key.revokedAt ? (
                      <span className="ml-auto text-xs font-semibold text-danger">Revocada</span>
                    ) : (
                      <form action={revokeApiKey.bind(null, key.id)} className="ml-auto">
                        <button className="text-xs font-semibold text-danger hover:underline">Revocar</button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
              <ApiKeyIssuer organizationId={org.id} />
            </Panel>
          ))}
          {!orgs.length ? <p className="text-muted">Aún no hay organizaciones.</p> : null}
        </div>
        <Panel title="Nueva organización">
          <form action={createOrganization} className="space-y-3">
            <Field label="Nombre">
              <input name="name" required className="input" placeholder="Acme Corp" />
            </Field>
            <Field label="Slug" hint="opcional">
              <input name="slug" className="input font-mono text-sm" />
            </Field>
            <Field label="Dominios autorizados para embeber" hint="separados por comas">
              <input name="domains" className="input font-mono text-sm" placeholder="intranet.acme.com, lms.acme.com" />
            </Field>
            <button className="btn btn-primary w-full">Crear organización</button>
          </form>
        </Panel>
      </div>
    </div>
  );
}
