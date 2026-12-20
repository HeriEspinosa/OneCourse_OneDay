'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Award, Flame, Route, Trash2, UserPlus } from 'lucide-react';
import type { Locale } from '@one/core';
import {
  addTeamMemberAction,
  assignTeamPathAction,
  removeTeamMemberAction,
  unassignTeamPathAction,
} from '@/app/actions/teams';
import { routes } from '@/lib/routes';

interface AssignmentItem {
  id: string;
  pathId: string;
  title: string;
  slug: string;
  dueDate: string | null;
  note: string | null;
  totalConcepts: number;
}

interface MemberItem {
  userId: string;
  name: string;
  email: string;
  role: 'OWNER' | 'MANAGER' | 'MEMBER';
  oneDays: number;
  certificatesCount: number;
  pathProgress: Array<{
    pathId: string;
    passed: number;
    total: number;
    percent: number;
    certified: boolean;
  }>;
}

interface PathOption {
  id: string;
  title: string;
}

/** Interfaz cliente del panel B2B de equipo: asignación de rutas, gestión de miembros y matriz de progreso. */
export function TeamDashboardClient({
  organizationId,
  locale,
  canManage,
  assignments,
  members,
  availablePaths,
}: {
  organizationId: string;
  locale: Locale;
  canManage: boolean;
  assignments: AssignmentItem[];
  members: MemberItem[];
  availablePaths: PathOption[];
}) {
  const isEn = locale === 'en';
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'MEMBER' | 'MANAGER'>('MEMBER');
  const [memberError, setMemberError] = useState<string | null>(null);

  const [selectedPathId, setSelectedPathId] = useState(availablePaths[0]?.id ?? '');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [pending, startTransition] = useTransition();

  const onAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    setMemberError(null);
    startTransition(async () => {
      const res = await addTeamMemberAction({ organizationId, email, role });
      if (res.ok) {
        setEmail('');
      } else {
        setMemberError(
          res.error === 'user-not-found'
            ? isEn
              ? 'No account found with that email. Ask the user to sign in once first.'
              : 'No existe una cuenta con ese correo. Pídele que inicie sesión una vez primero.'
            : isEn
              ? 'Could not add member.'
              : 'No se pudo añadir el miembro.',
        );
      }
    });
  };

  const onAssignPath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPathId) return;
    startTransition(async () => {
      await assignTeamPathAction({
        organizationId,
        pathId: selectedPathId,
        dueDate: dueDate || undefined,
        note: note || undefined,
      });
      setDueDate('');
      setNote('');
    });
  };

  return (
    <div className="space-y-10">
      {/* Rutas asignadas */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">
          {isEn ? 'Assigned learning paths' : 'Rutas asignadas al equipo'}
        </h2>
        {assignments.length ? (
          <ul className="grid gap-3 md:grid-cols-2">
            {assignments.map((a) => (
              <li key={a.id} className="card flex items-start justify-between gap-4 p-5">
                <div>
                  <Link
                    href={routes.path(locale, a.slug)}
                    className="font-bold hover:text-sun-strong"
                  >
                    <Route className="mr-1.5 inline size-4 text-sky-strong" aria-hidden />
                    {a.title}
                  </Link>
                  <p className="mt-1 text-xs text-muted">
                    {a.totalConcepts} {isEn ? 'concepts' : 'conceptos'}
                    {a.dueDate
                      ? ` · ${isEn ? 'Target:' : 'Meta:'} ${new Date(a.dueDate).toLocaleDateString(isEn ? 'en-US' : 'es-DO')}`
                      : ''}
                  </p>
                  {a.note ? <p className="mt-1.5 text-sm text-ink-soft">{a.note}</p> : null}
                </div>
                {canManage ? (
                  <button
                    type="button"
                    disabled={pending}
                    onClick={() =>
                      startTransition(
                        () => void unassignTeamPathAction({ organizationId, pathId: a.pathId }),
                      )
                    }
                    aria-label={isEn ? 'Remove path' : 'Quitar ruta'}
                    className="rounded-lg p-2 text-muted hover:bg-paper hover:text-warn"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            {isEn ? 'No paths assigned yet.' : 'Todavía no hay rutas asignadas.'}
          </p>
        )}

        {canManage && availablePaths.length ? (
          <form onSubmit={onAssignPath} className="card flex flex-wrap items-end gap-3 p-4">
            <label className="min-w-56 flex-1 text-xs font-semibold text-muted">
              {isEn ? 'Assign a ONE path' : 'Asignar una ruta ONE'}
              <select
                value={selectedPathId}
                onChange={(e) => setSelectedPathId(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                {availablePaths.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="w-40 text-xs font-semibold text-muted">
              {isEn ? 'Due date (opt.)' : 'Fecha meta (opc.)'}
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
            <label className="min-w-48 flex-1 text-xs font-semibold text-muted">
              {isEn ? 'Note (opt.)' : 'Nota (opc.)'}
              <input
                type="text"
                maxLength={200}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={isEn ? 'Q1 onboarding…' : 'Onboarding Q1…'}
                className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
            <button type="submit" disabled={pending} className="btn btn-ink text-sm">
              {isEn ? 'Assign' : 'Asignar'}
            </button>
          </form>
        ) : null}
      </section>

      {/* Matriz de progreso de miembros */}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold">{isEn ? 'Team progress' : 'Progreso del equipo'}</h2>

        <div className="overflow-x-auto rounded-2xl border border-line bg-card">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line bg-paper text-xs uppercase text-muted">
              <tr>
                <th className="px-4 py-3">{isEn ? 'Member' : 'Miembro'}</th>
                <th className="px-4 py-3">{isEn ? 'Role' : 'Rol'}</th>
                <th className="px-4 py-3">{isEn ? 'ONE Days' : 'Días ONE'}</th>
                <th className="px-4 py-3">{isEn ? 'Certs' : 'Certs'}</th>
                {assignments.map((a) => (
                  <th key={a.id} className="px-4 py-3">
                    {a.title}
                  </th>
                ))}
                {canManage ? (
                  <th className="px-4 py-3 text-right">{isEn ? 'Action' : 'Acción'}</th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {members.map((m) => (
                <tr key={m.userId}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{m.name}</p>
                    <p className="text-xs text-muted">{m.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-bold text-ink-soft">
                      {m.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Flame className="size-4 text-sun-strong" aria-hidden />
                      {m.oneDays}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Award className="size-4 text-sprout-strong" aria-hidden />
                      {m.certificatesCount}
                    </span>
                  </td>
                  {m.pathProgress.map((p) => (
                    <td key={p.pathId} className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <progress
                          value={p.percent}
                          max={100}
                          aria-label={`${p.percent}%`}
                          className="h-2 w-20 overflow-hidden rounded-full accent-sprout"
                        />
                        <span className="font-mono text-xs">{p.percent}%</span>
                        {p.certified ? (
                          <Award className="size-4 text-sun-strong" aria-label="Certified" />
                        ) : null}
                      </div>
                    </td>
                  ))}
                  {canManage ? (
                    <td className="px-4 py-3 text-right">
                      {m.role !== 'OWNER' ? (
                        <button
                          type="button"
                          disabled={pending}
                          onClick={() =>
                            startTransition(
                              () =>
                                void removeTeamMemberAction({ organizationId, userId: m.userId }),
                            )
                          }
                          className="text-xs font-semibold text-muted hover:text-warn"
                        >
                          {isEn ? 'Remove' : 'Quitar'}
                        </button>
                      ) : null}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {canManage ? (
          <form onSubmit={onAddMember} className="card flex flex-wrap items-end gap-3 p-4">
            <label className="min-w-60 flex-1 text-xs font-semibold text-muted">
              {isEn ? 'Add member by email' : 'Añadir miembro por correo'}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="colega@empresa.com"
                className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              />
            </label>
            <label className="w-36 text-xs font-semibold text-muted">
              {isEn ? 'Role' : 'Rol'}
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'MEMBER' | 'MANAGER')}
                className="mt-1 block w-full rounded-lg border border-line bg-paper px-3 py-2 text-sm text-ink"
              >
                <option value="MEMBER">{isEn ? 'Member' : 'Miembro'}</option>
                <option value="MANAGER">Manager</option>
              </select>
            </label>
            <button type="submit" disabled={pending} className="btn btn-sun text-sm">
              <UserPlus className="size-4" aria-hidden />
              {isEn ? 'Add member' : 'Añadir'}
            </button>
            {memberError ? <p className="basis-full text-sm text-warn">{memberError}</p> : null}
          </form>
        ) : null}
      </section>
    </div>
  );
}
