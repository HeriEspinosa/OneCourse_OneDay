'use client';

import Link from 'next/link';
import { signOut, useSession } from '@/lib/use-session';

interface Props {
  labels: { signIn: string; signOut: string; myLearning: string; studio: string };
  routes: { signIn: string; learning: string; studio: string };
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
  const canEdit = user.role === 'EDITOR' || user.role === 'ADMIN';

  return (
    <details className="group relative">
      <summary
        className="grid size-10 cursor-pointer list-none place-items-center rounded-full bg-ink font-display font-bold text-paper [&::-webkit-details-marker]:hidden"
        aria-label={user.name || user.email}
      >
        {initials}
      </summary>
      <div className="card absolute right-0 top-12 grid w-56 gap-1 p-2 text-sm shadow-one">
        <p className="truncate px-3 py-2 text-muted">{user.email}</p>
        <Link href={routes.learning} className="rounded-lg px-3 py-2 hover:bg-paper">
          {labels.myLearning}
        </Link>
        {canEdit ? (
          <Link href={routes.studio} className="rounded-lg px-3 py-2 hover:bg-paper">
            {labels.studio}
          </Link>
        ) : null}
        <button
          type="button"
          className="rounded-lg px-3 py-2 text-left hover:bg-paper"
          onClick={async () => {
            await signOut();
            window.location.reload();
          }}
        >
          {labels.signOut}
        </button>
      </div>
    </details>
  );
}
