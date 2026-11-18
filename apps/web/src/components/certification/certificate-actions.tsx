'use client';

import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import { Award } from 'lucide-react';
import { claimMyCertificates, setCertificateName } from '@/app/actions/certificates';

/** Emite los certificados ya ganados y refresca el panel. */
export function ClaimCertificatesButton({
  labels,
}: {
  labels: { claim: string; claiming: string; none: string };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        className="btn btn-sun"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setMessage(null);
            const res = await claimMyCertificates();
            if (res.ok && res.issued.length) router.refresh();
            else setMessage(labels.none);
          })
        }
      >
        <Award className="size-4" aria-hidden /> {pending ? labels.claiming : labels.claim}
      </button>
      {message ? (
        <p className="text-sm text-muted" role="status">
          {message}
        </p>
      ) : null}
    </div>
  );
}

/** Nombre público en los certificados. */
export function CertificateNameForm({
  initial,
  labels,
}: {
  initial: string;
  labels: { lead: string; label: string; save: string; saved: string; invalid: string };
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [status, setStatus] = useState<'idle' | 'saved' | 'invalid'>('idle');

  return (
    <form
      className="card space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        const name = String(new FormData(e.currentTarget).get('name') ?? '');
        start(async () => {
          const res = await setCertificateName(name);
          setStatus(res.ok ? 'saved' : 'invalid');
          if (res.ok) {
            // Con nombre ya se puede emitir lo que estaba pendiente.
            await claimMyCertificates();
            router.refresh();
          }
        });
      }}
    >
      <p className="text-sm text-ink-soft">{labels.lead}</p>
      <label htmlFor="certificate-name" className="block font-semibold">
        {labels.label}
      </label>
      <div className="flex flex-wrap gap-2">
        <input
          id="certificate-name"
          name="name"
          defaultValue={initial}
          required
          minLength={2}
          maxLength={80}
          autoComplete="name"
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-4 py-2.5"
          aria-invalid={status === 'invalid'}
          aria-describedby="certificate-name-status"
        />
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {labels.save}
        </button>
      </div>
      <p
        id="certificate-name-status"
        role="status"
        className={`text-sm ${status === 'invalid' ? 'text-danger' : 'text-sprout-strong'}`}
      >
        {status === 'saved' ? labels.saved : status === 'invalid' ? labels.invalid : ''}
      </p>
    </form>
  );
}
