'use client';

import { useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { deleteMyAccount } from '@/app/actions/account';

interface Props {
  homeHref: string;
  labels: {
    title: string;
    lead: string;
    export: string;
    deleteTitle: string;
    deleteLead: string;
    confirmLabel: string;
    deleteButton: string;
    mismatch: string;
    deleting: string;
  };
}

/** Tus datos: descargarlos y borrar la cuenta. */
export function AccountData({ homeHref, labels }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="card space-y-4 p-6" aria-labelledby="account-data-title">
      <h2 id="account-data-title" className="text-xl font-bold">
        {labels.title}
      </h2>
      <p className="text-sm text-muted">{labels.lead}</p>
      <div className="flex flex-wrap gap-2">
        <a href="/api/account/export" className="btn btn-ghost" download>
          <Download className="size-4" aria-hidden /> {labels.export}
        </a>
        <button
          type="button"
          className="btn text-danger hover:bg-danger-soft"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
        >
          <Trash2 className="size-4" aria-hidden /> {labels.deleteTitle}
        </button>
      </div>
      {open ? (
        <form
          className="space-y-3 rounded-xl border border-danger/30 bg-danger-soft/40 p-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError(null);
            const res = await deleteMyAccount(
              String(new FormData(e.currentTarget).get('email') ?? ''),
            );
            if (res.ok) {
              window.location.href = homeHref;
              return;
            }
            setBusy(false);
            setError(labels.mismatch);
          }}
        >
          <p className="text-sm">{labels.deleteLead}</p>
          <label className="block text-sm font-semibold">
            {labels.confirmLabel}
            <input name="email" type="email" required autoComplete="off" className="input mt-1" />
          </label>
          {error ? <p className="text-sm text-danger">{error}</p> : null}
          <button
            type="submit"
            className="btn bg-danger text-paper hover:opacity-90"
            disabled={busy}
          >
            {busy ? labels.deleting : labels.deleteButton}
          </button>
        </form>
      ) : null}
    </section>
  );
}
