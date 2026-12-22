'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Database, RefreshCw, Sparkles } from 'lucide-react';
import {
  reindexGraphAction,
  revalidateSiteCacheAction,
  runMaintenanceAction,
} from '@/app/actions/studio-admin';
import { fmt, type Messages } from '@/i18n';
import { useToast } from './toast';

interface Props {
  pendingCleanup: { sessions: number; verifications: number; attempts: number };
  labels: Messages['studio']['system'];
}

/**
 * Operaciones del sistema en un clic: revalidar caché, reindexar el grafo y limpieza de mantenimiento.
 * La actividad editorial y la bitácora se muestran aparte, paginadas en el servidor.
 */
export function SystemOperations({ pendingCleanup, labels: t }: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [busy, setBusy] = useState<'cache' | 'reindex' | 'cleanup' | null>(null);

  const runCache = async () => {
    setBusy('cache');
    try {
      await revalidateSiteCacheAction();
      notify(t.revalidateOk, 'ok');
    } finally {
      setBusy(null);
    }
  };

  const runReindex = async () => {
    setBusy('reindex');
    try {
      await reindexGraphAction();
      notify(t.reindexOk, 'ok');
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  const runCleanup = async () => {
    setBusy('cleanup');
    try {
      const res = await runMaintenanceAction();
      notify(
        fmt(t.maintenanceOk, {
          sessions: res.expiredSessions,
          verifications: res.expiredVerifications,
          attempts: res.expiredAttempts,
        }),
        'ok',
      );
      router.refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
        <div>
          <p className="font-display font-bold">{t.revalidate}</p>
          <p className="mt-1 text-xs text-muted">{t.revalidateHint}</p>
        </div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void runCache()}
          className="btn btn-ghost w-full !py-2 text-sm"
        >
          <RefreshCw className="size-4" aria-hidden /> {t.revalidate}
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
        <div>
          <p className="font-display font-bold">{t.reindex}</p>
          <p className="mt-1 text-xs text-muted">{t.reindexHint}</p>
        </div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void runReindex()}
          className="btn btn-ghost w-full !py-2 text-sm"
        >
          <Database className="size-4" aria-hidden /> {t.reindex}
        </button>
      </div>

      <div className="flex flex-col justify-between gap-3 rounded-xl border border-line bg-paper/60 p-4">
        <div>
          <p className="font-display font-bold">{t.maintenance}</p>
          <p className="mt-1 text-xs text-muted">{fmt(t.maintenanceHint, pendingCleanup)}</p>
        </div>
        <button
          type="button"
          disabled={busy !== null}
          onClick={() => void runCleanup()}
          className="btn btn-primary w-full !py-2 text-sm"
        >
          <Sparkles className="size-4" aria-hidden /> {t.maintenance}
        </button>
      </div>
    </div>
  );
}
