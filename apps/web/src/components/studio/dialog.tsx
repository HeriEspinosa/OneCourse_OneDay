'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  closeLabel?: string;
  size?: 'md' | 'lg';
  children: React.ReactNode;
}

/**
 * Diálogo modal accesible basado en <dialog> nativo (foco atrapado y cierre con Escape).
 * Solo se monta cuando `open` es true para no contaminar el DOM ni los selectores de pruebas.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  closeLabel = 'Cerrar',
  size = 'md',
  children,
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      className="studio-dialog"
      data-size={size}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0">
          <h2 id={titleId} className="font-display text-lg font-bold">
            {title}
          </h2>
          {description ? (
            <p id={descId} className="mt-1 text-sm text-muted">
              {description}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-paper hover:text-ink"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
      <div className="max-h-[75vh] overflow-y-auto p-5">{children}</div>
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  closeLabel?: string;
  /** Si se indica, el usuario debe escribir exactamente este valor (p. ej. la clave del curso) para habilitar confirmar. */
  requireText?: string;
  requireTextLabel?: string;
  tone?: 'danger' | 'primary';
  busy?: boolean;
}

/** Diálogo de confirmación con soporte opcional de confirmación por escritura de clave. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel,
  closeLabel,
  requireText,
  requireTextLabel,
  tone = 'danger',
  busy = false,
}: ConfirmDialogProps) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (!open) setTyped('');
  }, [open]);

  const canConfirm = !busy && (!requireText || typed.trim() === requireText);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      closeLabel={closeLabel}
    >
      <div className="space-y-4">
        {requireText ? (
          <label className="block text-sm">
            <span className="font-semibold">{requireTextLabel ?? requireText}</span>
            <input
              type="text"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              placeholder={requireText}
              className="input mt-1.5 font-mono text-sm"
              autoFocus
            />
          </label>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2 pt-2">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => void onConfirm()}
            className={
              tone === 'danger' ? 'btn bg-danger text-paper hover:opacity-90' : 'btn btn-primary'
            }
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Dialog>
  );
}
