'use client';

import Link from 'next/link';
import { signOut, useSession } from '@/lib/use-session';
import { DropdownDetails } from './dropdown-details';

interface Props {
  labels: {
    signIn: string;
    signOut: string;
    myLearning: string;
    studio: string;
    admin: string;
    roles: { LEARNER: string; EDITOR: string; ADMIN: string };
  };
  routes: { signIn: string; learning: string; studio: string; admin: string };
}

/** Se resuelve en el cliente para que todas las páginas públicas sigan siendo 100 % estáticas. */
export function UserMenu({ labels, routes }: Props) {
  const { data, isPending } = useSession();

  if (isPending) return <span className="size-10 animate-pulse rounded-full bg-card" aria-hidden />;

  if (!data) {
    return (
      <Link href={routes.signIn} className="btn btn-primary ml-1 !px-4 !py-2 text-sm">
        {labels.signIn}
      </Link>
    );
  }

  const user = data.user;
  const initials = (user.name || user.email).slice(0, 1).toUpperCase();
  const role = (user.role as 'LEARNER' | 'EDITOR' | 'ADMIN' | undefined) ?? 'LEARNER';
  const canEdit = role === 'EDITOR' || role === 'ADMIN';
  const isAdmin = role === 'ADMIN';

  return (
    <DropdownDetails className="group relative">
      <summary
        className="grid size-10 cursor-pointer list-none place-items-center rounded-full bg-ink font-display font-bold text-paper [&::-webkit-details-marker]:hidden"
        aria-label={user.name || user.email}
      >
        {initials}
      </summary>
      <div className="card absolute right-0 top-12 flex w-72 max-w-[calc(100vw-2rem)] flex-col gap-1 overflow-hidden p-2 text-sm shadow-one">
        <div className="flex min-w-0 items-center justify-between gap-2 px-3 py-2">
          <p className="min-w-0 flex-1 truncate text-muted" title={user.email}>
            {user.email}
          </p>
          {canEdit ? (
            <span
              className={
                isAdmin
                  ? 'shrink-0 rounded-full bg-sun-soft px-2 py-0.5 text-[0.7rem] font-bold text-sun-strong'
                  : 'shrink-0 rounded-full bg-sky-soft px-2 py-0.5 text-[0.7rem] font-bold text-sky-strong'
              }
            >
              {labels.roles[role]}
            </span>
          ) : null}
        </div>
        <Link
          href={routes.learning}
          className="block w-full truncate rounded-lg px-3 py-2 hover:bg-paper"
        >
          {labels.myLearning}
        </Link>
        {canEdit ? (
          <Link
            href={routes.studio}
            className="block w-full truncate rounded-lg px-3 py-2 hover:bg-paper"
          >
            {labels.studio}
          </Link>
        ) : null}
        {isAdmin ? (
          <Link
            href={routes.admin}
            className="block w-full truncate rounded-lg px-3 py-2 hover:bg-paper"
          >
            {labels.admin}
          </Link>
        ) : null}
        <button
          type="button"
          className="block w-full truncate rounded-lg px-3 py-2 text-left hover:bg-paper"
          onClick={async () => {
            await signOut();
            window.location.reload();
          }}
        >
          {labels.signOut}
        </button>
      </div>
    </DropdownDetails>
  );
}
