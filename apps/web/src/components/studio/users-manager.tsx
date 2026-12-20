'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { setUserRole } from '@/app/actions/studio-admin';
import { fmt, type Messages } from '@/i18n';
import { useToast } from './toast';
import { EmptyState } from './ui';

export interface StudioUserRow {
  id: string;
  name: string;
  email: string;
  role: 'LEARNER' | 'EDITOR' | 'ADMIN';
  createdAt: string;
  lastSessionAt: string | null;
  enrollments: number;
  certificates: number;
  isSuperAdmin: boolean;
  isSelf: boolean;
}

interface Props {
  locale: string;
  rows: StudioUserRow[];
  labels: Messages['studio']['users'];
  roleLabels: Messages['nav']['roles'];
  common: Messages['studio']['common'];
}

/** Tabla administrativa de usuarios con cambio directo de rol y protección del super administrador. */
export function UsersManager({ locale, rows, labels: t, roleLabels, common }: Props) {
  const router = useRouter();
  const { notify } = useToast();
  const [busyId, setBusyId] = useState<string | null>(null);

  const changeRole = async (row: StudioUserRow, role: 'LEARNER' | 'EDITOR' | 'ADMIN') => {
    setBusyId(row.id);
    try {
      const res = await setUserRole(row.id, role);
      if (res.ok) {
        notify(t.roleUpdated, 'ok');
        router.refresh();
      } else if (res.error === 'super-admin-protected') {
        notify(t.superAdminProtected, 'error');
      } else if (res.error === 'self-demote-blocked') {
        notify(t.selfDemoteBlocked, 'error');
      } else {
        notify(common.error, 'error');
      }
    } finally {
      setBusyId(null);
    }
  };

  if (!rows.length) return <EmptyState title={t.empty} />;

  return (
    <div className="card overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-line bg-paper/60 text-xs uppercase text-muted">
            <th className="px-4 py-3">{t.colUser}</th>
            <th className="px-4 py-3">{t.colRole}</th>
            <th className="px-4 py-3">{t.colActivity}</th>
            <th className="px-4 py-3">{t.colJoined}</th>
            <th className="px-4 py-3">{t.colLastSession}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.id} className="hover:bg-paper/40">
              <td className="px-4 py-3">
                <p className="font-semibold">
                  {row.name || '—'}{' '}
                  {row.isSuperAdmin ? (
                    <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-sun-soft px-2 py-0.5 text-[0.7rem] font-bold text-sun-strong">
                      <ShieldCheck className="size-3" aria-hidden /> {t.superAdmin}
                    </span>
                  ) : null}
                </p>
                <p className="text-xs text-muted">{row.email}</p>
              </td>
              <td className="px-4 py-3">
                <select
                  aria-label={`${t.colRole}: ${row.email}`}
                  value={row.role}
                  disabled={busyId === row.id || row.isSuperAdmin || row.isSelf}
                  onChange={(e) =>
                    void changeRole(row, e.target.value as 'LEARNER' | 'EDITOR' | 'ADMIN')
                  }
                  className="input !w-auto !py-1 text-xs font-semibold disabled:opacity-60"
                >
                  <option value="LEARNER">{roleLabels.LEARNER}</option>
                  <option value="EDITOR">{roleLabels.EDITOR}</option>
                  <option value="ADMIN">{roleLabels.ADMIN}</option>
                </select>
              </td>
              <td className="px-4 py-3 text-xs text-muted">
                {fmt(t.enrollmentsShort, { n: row.enrollments })} ·{' '}
                {fmt(t.certsShort, { n: row.certificates })}
              </td>
              <td className="px-4 py-3 text-xs text-muted">
                {new Date(row.createdAt).toLocaleDateString(locale)}
              </td>
              <td className="px-4 py-3 text-xs text-muted">
                {row.lastSessionAt
                  ? new Date(row.lastSessionAt).toLocaleDateString(locale)
                  : t.never}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
