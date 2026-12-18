'use client';

import { useState } from 'react';
import { KeyRound } from 'lucide-react';
import { issueApiKey } from '@/app/actions/studio';
import type { Messages } from '@/i18n';

/** Emite una API key y la muestra UNA vez (solo se guarda su hash). */
export function ApiKeyIssuer({ organizationId, labels }: { organizationId: string; labels: Pick<Messages['studio']['apiKeys'], 'keyName' | 'issue' | 'copyNow'> }) {
  const [name, setName] = useState('');
  const [key, setKey] = useState<string | null>(null);
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder={labels.keyName} />
        <button
          type="button"
          className="btn btn-primary"
          onClick={async () => {
            const res = await issueApiKey(organizationId, name);
            setKey(res.key);
            setName('');
          }}
        >
          <KeyRound className="size-4" aria-hidden /> {labels.issue}
        </button>
      </div>
      {key ? (
        <div className="rounded-xl border border-warn/40 bg-warn-soft p-3 text-sm">
          <p className="font-semibold">{labels.copyNow}</p>
          <code className="mt-1 block break-all font-mono">{key}</code>
        </div>
      ) : null}
    </div>
  );
}
