'use client';

import { useState } from 'react';
import { Copy, KeyRound } from 'lucide-react';
import { issueApiKeyWithOptions } from '@/app/actions/studio-admin';
import type { Messages } from '@/i18n';
import { useToast } from './toast';

const SCOPES = ['catalog:read', 'search:read', 'embed'] as const;

/** Emite una API key con scopes y rate-limit personalizados y la muestra UNA vez con copia en un clic. */
export function ApiKeyIssuer({
  organizationId,
  labels,
  copyLabel,
  copiedLabel,
}: {
  organizationId: string;
  labels: Messages['studio']['apiKeys'];
  copyLabel: string;
  copiedLabel: string;
}) {
  const { notify } = useToast();
  const [name, setName] = useState('');
  const [scopes, setScopes] = useState<string[]>([...SCOPES]);
  const [rateLimitPerMin, setRateLimitPerMin] = useState(120);
  const [busy, setBusy] = useState(false);
  const [issuedKey, setIssuedKey] = useState<string | null>(null);

  const toggleScope = (scope: string) =>
    setScopes((prev) =>
      prev.includes(scope)
        ? prev.length > 1
          ? prev.filter((s) => s !== scope)
          : prev
        : [...prev, scope],
    );

  return (
    <div className="space-y-3 rounded-xl border border-line bg-paper/50 p-3">
      <div className="flex flex-wrap items-end gap-2">
        <label className="min-w-44 flex-1 text-xs">
          <span className="font-semibold">{labels.keyName}</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input mt-1 !py-1.5 text-sm"
            placeholder="intranet-prod"
          />
        </label>
        <label className="w-32 text-xs">
          <span className="font-semibold">{labels.rateLimit}</span>
          <input
            type="number"
            min={10}
            max={10000}
            value={rateLimitPerMin}
            onChange={(e) => setRateLimitPerMin(Number(e.target.value))}
            className="input mt-1 !py-1.5 text-sm"
          />
        </label>
        <button
          type="button"
          disabled={busy}
          className="btn btn-primary !py-2 text-sm"
          onClick={async () => {
            setBusy(true);
            try {
              const res = await issueApiKeyWithOptions({
                organizationId,
                name: name.trim() || 'default',
                scopes,
                rateLimitPerMin,
              });
              if (res.ok) {
                setIssuedKey(res.key);
                setName('');
              }
            } finally {
              setBusy(false);
            }
          }}
        >
          <KeyRound className="size-4" aria-hidden /> {labels.issue}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs">
        <span className="font-semibold text-muted">{labels.scopes}:</span>
        {SCOPES.map((scope) => (
          <label key={scope} className="flex items-center gap-1.5 font-mono">
            <input
              type="checkbox"
              checked={scopes.includes(scope)}
              onChange={() => toggleScope(scope)}
              className="size-3.5 accent-[var(--sprout)]"
            />
            {scope}
          </label>
        ))}
      </div>

      {issuedKey ? (
        <div className="rounded-xl border border-warn/40 bg-warn-soft p-3 text-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="font-semibold">{labels.copyNow}</p>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(issuedKey);
                notify(copiedLabel, 'ok');
              }}
              className="btn btn-ghost !px-2.5 !py-1 text-xs"
            >
              <Copy className="size-3.5" aria-hidden /> {copyLabel}
            </button>
          </div>
          <code className="mt-1.5 block break-all font-mono text-xs">{issuedKey}</code>
        </div>
      ) : null}
    </div>
  );
}
