'use client';

import { useEffect, useState } from 'react';

function format(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h) return `${h} h ${m} min`;
  if (m) return `${m}:${String(s).padStart(2, '0')} min`;
  return `${s} s`;
}

/** Cuenta regresiva hasta `until`; llama a `onDone` al llegar a cero. */
export function Countdown({
  until,
  template,
  onDone,
}: {
  until: string;
  template: string;
  onDone?: () => void;
}) {
  const target = new Date(until).getTime();
  const [left, setLeft] = useState(() => target - Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      const value = target - Date.now();
      setLeft(value);
      if (value <= 0) {
        clearInterval(timer);
        onDone?.();
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [target, onDone]);
  return <span>{template.replace('{time}', format(left))}</span>;
}
