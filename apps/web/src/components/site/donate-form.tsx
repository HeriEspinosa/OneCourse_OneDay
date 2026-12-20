'use client';

import { useState, useTransition } from 'react';
import { ExternalLink, Heart, Sparkles } from 'lucide-react';
import type { Locale } from '@one/core';
import {
  createCustomDonationCheckoutAction,
  createDonationCheckoutAction,
  createDonorPortalAction,
} from '@/app/actions/billing';

const PRESETS = [5, 15, 25, 50] as const;

/**
 * Formulario de donaciones voluntarias vía Stripe Checkout.
 * No requiere iniciar sesión ni desbloquea funciones: toda la plataforma es gratuita.
 */
export function DonateForm({
  locale,
  stripeEnabled,
  hasCustomPrice,
  hasDonorPortal,
}: {
  locale: Locale;
  stripeEnabled: boolean;
  hasCustomPrice: boolean;
  hasDonorPortal: boolean;
}) {
  const isEn = locale === 'en';
  const [frequency, setFrequency] = useState<'ONE_TIME' | 'MONTHLY'>('ONE_TIME');
  const [amount, setAmount] = useState<number>(15);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const resolvedAmount = customAmount.trim() ? Number(customAmount) : amount;

  const handleDonate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!Number.isFinite(resolvedAmount) || resolvedAmount < 2 || resolvedAmount > 5000) {
      setError(
        isEn
          ? 'Choose an amount between $2 and $5,000 USD.'
          : 'Elige un monto entre $2 y $5,000 USD.',
      );
      return;
    }

    startTransition(async () => {
      const res = await createDonationCheckoutAction({
        amountUsd: resolvedAmount,
        frequency,
        message: message.trim() || undefined,
        locale,
      });
      if (res.ok) {
        window.location.assign(res.url);
      } else {
        setError(
          res.error === 'rate-limited'
            ? isEn
              ? 'Too many attempts. Please wait a few minutes.'
              : 'Demasiados intentos. Espera unos minutos.'
            : isEn
              ? 'Could not start Stripe Checkout right now.'
              : 'No se pudo iniciar Stripe Checkout en este momento.',
        );
      }
    });
  };

  const handleCustomStripePage = () => {
    setError(null);
    startTransition(async () => {
      const res = await createCustomDonationCheckoutAction(locale);
      if (res.ok) window.location.assign(res.url);
      else setError(isEn ? 'Could not open Stripe Checkout.' : 'No se pudo abrir Stripe Checkout.');
    });
  };

  const handleDonorPortal = () => {
    setError(null);
    startTransition(async () => {
      const res = await createDonorPortalAction(locale);
      if (res.ok) window.location.assign(res.url);
      else
        setError(isEn ? 'Could not open donor portal.' : 'No se pudo abrir el portal de donante.');
    });
  };

  return (
    <div className="card p-6 sm:p-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-extrabold">
            {isEn ? 'Make a voluntary donation' : 'Haz un aporte voluntario'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {isEn
              ? 'Processed securely by Stripe. No account required.'
              : 'Procesado de forma segura por Stripe. No necesitas cuenta.'}
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sprout-soft px-3 py-1 text-xs font-bold text-sprout-strong">
          <Sparkles className="size-3.5" aria-hidden />
          {isEn ? '100% Free Platform' : '100 % Gratis siempre'}
        </span>
      </div>

      {/* Selector de frecuencia */}
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-paper p-1">
        <button
          type="button"
          onClick={() => setFrequency('ONE_TIME')}
          className={`rounded-lg py-2 text-sm font-bold transition ${
            frequency === 'ONE_TIME' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
          }`}
        >
          {isEn ? 'One-time gift' : 'Aporte único'}
        </button>
        <button
          type="button"
          onClick={() => setFrequency('MONTHLY')}
          className={`rounded-lg py-2 text-sm font-bold transition ${
            frequency === 'MONTHLY' ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
          }`}
        >
          {isEn ? 'Monthly support' : 'Apoyo mensual'}
        </button>
      </div>

      <form onSubmit={handleDonate} className="space-y-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            {isEn ? 'Amount (USD)' : 'Monto (USD)'}
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {PRESETS.map((preset) => {
              const active = !customAmount.trim() && amount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(preset);
                    setCustomAmount('');
                  }}
                  className={`rounded-xl border py-3 font-display text-xl font-extrabold transition ${
                    active
                      ? 'border-sun bg-sun-soft text-sun-strong'
                      : 'border-line bg-paper text-ink hover:border-line-strong'
                  }`}
                >
                  ${preset}
                </button>
              );
            })}
          </div>

          <label className="mt-3 block text-xs font-semibold text-muted">
            {isEn
              ? 'Or enter a custom amount (USD, min $2)'
              : 'O escribe otro monto (USD, mínimo $2)'}
            <input
              type="number"
              min={2}
              max={5000}
              step="1"
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
              placeholder="15"
              className="mt-1 block w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-muted">
          {isEn ? 'Optional note of encouragement' : 'Mensaje opcional de apoyo'}
          <input
            type="text"
            maxLength={300}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={
              isEn
                ? 'e.g. Thanks for the SQL & Next.js courses!'
                : 'ej. ¡Gracias por los cursos prácticos de SQL y Next.js!'
            }
            className="mt-1 block w-full rounded-xl border border-line bg-paper px-3.5 py-2.5 text-sm text-ink focus:border-ink focus:outline-none"
          />
        </label>

        {error ? <p className="text-sm text-warn">{error}</p> : null}

        {stripeEnabled ? (
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className="btn btn-sun flex-1 justify-center">
              <Heart className="size-4" aria-hidden />
              {frequency === 'MONTHLY'
                ? isEn
                  ? `Donate $${Number.isFinite(resolvedAmount) ? resolvedAmount : amount} / month`
                  : `Donar $${Number.isFinite(resolvedAmount) ? resolvedAmount : amount} / mes`
                : isEn
                  ? `Donate $${Number.isFinite(resolvedAmount) ? resolvedAmount : amount} USD`
                  : `Donar $${Number.isFinite(resolvedAmount) ? resolvedAmount : amount} USD`}
            </button>

            {hasCustomPrice && frequency === 'ONE_TIME' ? (
              <button
                type="button"
                disabled={pending}
                onClick={handleCustomStripePage}
                className="btn btn-ghost text-sm"
              >
                {isEn ? 'Choose amount on Stripe' : 'Elegir monto en Stripe'}
              </button>
            ) : null}
          </div>
        ) : (
          <div className="rounded-xl border border-line bg-paper p-4 text-sm text-muted">
            {isEn
              ? 'Stripe donations are currently in setup mode on this environment. All courses, practices, certificates and teams remain 100% free.'
              : 'Las donaciones con Stripe están pendientes de activar en este entorno. Todos los cursos, prácticas, certificados y equipos siguen siendo 100 % gratuitos.'}
          </div>
        )}
      </form>

      {hasDonorPortal && stripeEnabled ? (
        <div className="border-t border-line pt-4">
          <button
            type="button"
            disabled={pending}
            onClick={handleDonorPortal}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted hover:text-ink"
          >
            {isEn
              ? 'Manage or cancel monthly donation in Stripe'
              : 'Gestionar o cancelar tu aporte mensual en Stripe'}
            <ExternalLink className="size-3.5" aria-hidden />
          </button>
        </div>
      ) : null}
    </div>
  );
}
