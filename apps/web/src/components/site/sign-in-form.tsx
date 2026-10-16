'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Mail } from 'lucide-react';
import { sendMagicLink, signInSocial } from '@/lib/use-session';

interface Props {
  locale: string;
  providers: Array<'google' | 'github'>;
  labels: { email: string; send: string; sending: string; sent: string; or: string; error: string };
}

export function SignInForm({ locale, providers, labels }: Props) {
  const params = useSearchParams();
  const raw = params.get('next') ?? `/${locale}`;
  // Solo rutas internas: evita redirecciones abiertas.
  const next = raw.startsWith('/') && !raw.startsWith('//') ? raw : `/${locale}`;
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Se lee del formulario (no de estado): funciona aunque se haya escrito/autocompletado antes de hidratar.
    const email = String(new FormData(e.currentTarget).get('email') ?? '').trim();
    setState('sending');
    setState((await sendMagicLink(email, next)) ? 'sent' : 'error');
  };

  if (state === 'sent') {
    return (
      <p role="status" className="rounded-2xl border border-sprout/40 bg-sprout-soft p-5 font-medium">
        {labels.sent}
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-3">
        <label htmlFor="email" className="block text-sm font-semibold">
          {labels.email}
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className="input" placeholder="tu@correo.com" />
        <button type="submit" className="btn btn-primary w-full" disabled={state === 'sending'}>
          <Mail className="size-4" aria-hidden /> {state === 'sending' ? labels.sending : labels.send}
        </button>
        {state === 'error' ? <p className="text-sm text-danger">{labels.error}</p> : null}
      </form>
      {providers.length ? (
        <div>
          <p className="mb-3 text-center text-sm text-muted">{labels.or}</p>
          <div className="grid gap-2">
            {providers.map((provider) => (
              <button key={provider} type="button" className="btn btn-ghost w-full capitalize" onClick={() => signInSocial(provider, next)}>
                {provider === 'github' ? 'GitHub' : 'Google'}
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
