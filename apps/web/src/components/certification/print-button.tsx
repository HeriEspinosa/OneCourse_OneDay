'use client';

import { Printer } from 'lucide-react';

export function PrintButton({ label }: { label: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-ghost">
      <Printer className="size-4" aria-hidden /> {label}
    </button>
  );
}
