import type { Messages } from '@/i18n';

type Labels = Pick<Messages['certification']['page'], 'verifyLabel' | 'verifyButton' | 'notFound'>;

interface Props {
  /** Ruta del verificador: el formulario envía `?code=` allí por GET (funciona sin JavaScript). */
  action: string;
  labels: Labels;
  /** Código que se muestra en el campo, por ejemplo el que no se encontró. */
  defaultValue?: string;
  /** Muestra el aviso «no existe ningún certificado con ese código». */
  notFound?: boolean;
}

/**
 * Formulario de verificación de certificados, compartido por el verificador y por la página
 * de «certificado no encontrado» (que es la misma interfaz, con el código y el aviso).
 */
export function VerifyForm({ action, labels, defaultValue = '', notFound = false }: Props) {
  return (
    <form action={action} method="get" className="card mt-8 max-w-xl p-5">
      <label htmlFor="code" className="font-semibold">
        {labels.verifyLabel}
      </label>
      <div className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          // Remonta el campo si el valor inicial cambia tras hidratar (lo lee el cliente de la URL).
          key={defaultValue}
          id="code"
          name="code"
          defaultValue={defaultValue}
          required
          autoComplete="off"
          spellCheck={false}
          placeholder="ONE-R-XXXX-XXXX-XXXX"
          aria-describedby={notFound ? 'code-not-found' : undefined}
          className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3.5 py-2.5 font-mono text-sm uppercase sm:px-4 sm:text-base"
        />
        <button type="submit" className="btn btn-primary w-full shrink-0 sm:w-auto">
          {labels.verifyButton}
        </button>
      </div>
      {notFound ? (
        <p id="code-not-found" role="alert" className="mt-3 text-sm text-danger">
          {labels.notFound}
        </p>
      ) : null}
    </form>
  );
}
