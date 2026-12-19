'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Ban, ExternalLink, RotateCcw } from 'lucide-react';
import { restoreCertificateAction, revokeCertificateAction } from '@/app/actions/studio-admin';
import { fmt, type Messages } from '@/i18n';
import { Dialog } from './dialog';
import { useToast } from './toast';
import { EmptyState, Field } from './ui';

export interface StudioCertificateRow {
  id: string;
  code: string;
  kind: 'PATH' | 'SPECIALIZATION';
  refKey: string;
  recipientName: string;
  userEmail: string;
  score: number;
  issuedAt: string;
  revokedAt: string | null;
  revokedReason: string | null;
  verifyUrl: string;
}

interface Props {
  locale: string;
  rows: StudioCertificateRow[];
  labels: Messages['studio']['certificates'];
  common: Messages['studio']['common'];
}

/** Tabla administrativa de certificados con verificación pública, revocación con motivo y restauración. */
export function CertificatesManager({ locale, rows, labels: t, common }: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [revoking, setRevoking] = useState<StudioCertificateRow | null>(null);
  const [reason, setReason] = useState('');
  const [busyCode, setBusyCode] = useState<string | null>(null);

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revoking || reason.trim().length < 3) return;
    setBusyCode(revoking.code);
    try {
      const res = await revokeCertificateAction(revoking.code, reason.trim());
      if (res.ok) {
        setRevoking(null);
        setReason('');
        notify(t.revokedOk, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusyCode(null);
    }
  };

  const handleRestore = async (code: string) => {
    setBusyCode(code);
    try {
      const res = await restoreCertificateAction(code);
      if (res.ok) {
        notify(t.restoredOk, 'ok');
        router.refresh();
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusyCode(null);
    }
  };

  if (!rows.length) return <EmptyState title={t.empty} />;

  return (
    <>
      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-line bg-paper/60 text-xs uppercase text-muted">
              <th className="px-4 py-3">{t.colCode}</th>
              <th className="px-4 py-3">{t.colRecipient}</th>
              <th className="px-4 py-3">{t.colRef}</th>
              <th className="px-4 py-3">{t.colScore}</th>
              <th className="px-4 py-3">{t.colStatus}</th>
              <th className="px-4 py-3 text-right">{t.colActions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.id} className="hover:bg-paper/40">
                <td className="px-4 py-3">
                  <code className="font-mono text-xs font-bold">{row.code}</code>
                  <p className="mt-0.5 text-xs text-muted">
                    {new Date(row.issuedAt).toLocaleDateString(locale)}
                  </p>
                </td>
                <td className="px-4 py-3">
                  <p className="font-semibold">{row.recipientName}</p>
                  <p className="text-xs text-muted">{row.userEmail}</p>
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-paper px-2 py-0.5 text-xs font-semibold">
                    {row.kind === 'PATH' ? t.kindPath : t.kindSpec}
                  </span>
                  <p className="mt-0.5 font-mono text-xs text-muted">{row.refKey}</p>
                </td>
                <td className="px-4 py-3 font-semibold tabular-nums">
                  {Math.round(row.score * 100)} %
                </td>
                <td className="px-4 py-3">
                  {row.revokedAt ? (
                    <div>
                      <span className="rounded-full bg-danger-soft px-2.5 py-0.5 text-xs font-semibold text-danger">
                        {t.revoked}
                      </span>
                      {row.revokedReason ? (
                        <p className="mt-1 max-w-xs text-xs text-muted">{row.revokedReason}</p>
                      ) : null}
                    </div>
                  ) : (
                    <span className="rounded-full bg-sprout-soft px-2.5 py-0.5 text-xs font-semibold text-sprout-strong">
                      {t.active}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1.5">
                    <a
                      href={row.verifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn btn-ghost !px-2.5 !py-1 text-xs"
                    >
                      <ExternalLink className="size-3.5" aria-hidden /> {t.verify}
                    </a>
                    {row.revokedAt ? (
                      <button
                        type="button"
                        disabled={busyCode === row.code}
                        onClick={() => void handleRestore(row.code)}
                        className="btn btn-ghost !px-2.5 !py-1 text-xs text-sprout-strong"
                      >
                        <RotateCcw className="size-3.5" aria-hidden /> {t.restore}
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyCode === row.code}
                        onClick={() => {
                          setRevoking(row);
                          setReason('');
                        }}
                        className="btn !px-2.5 !py-1 text-xs text-danger hover:bg-danger-soft"
                      >
                        <Ban className="size-3.5" aria-hidden /> {t.revoke}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog
        open={Boolean(revoking)}
        onClose={() => setRevoking(null)}
        title={revoking ? fmt(t.revokeTitle, { code: revoking.code }) : ''}
        description={t.revokeDesc}
        closeLabel={common.close}
      >
        <form onSubmit={(e) => void handleRevoke(e)} className="space-y-4">
          <Field label={t.reasonLabel}>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              required
              minLength={3}
              maxLength={500}
              placeholder={t.reasonPlaceholder}
              className="input"
              autoFocus
            />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={() => setRevoking(null)}>
              {common.cancel}
            </button>
            <button
              type="submit"
              disabled={reason.trim().length < 3 || Boolean(busyCode)}
              className="btn bg-danger text-paper hover:opacity-90"
            >
              {t.revoke}
            </button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
