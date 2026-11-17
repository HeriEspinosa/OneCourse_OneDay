/** Se ejecuta una vez al arrancar cada instancia del servidor. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs' || process.env.VERCEL_ENV !== 'production') return;
  const { checkProductionEnv } = await import('./lib/env-check');
  const { errors, warnings } = checkProductionEnv();
  for (const warning of warnings) console.warn(`[config] ${warning}`);
  if (errors.length) {
    throw new Error(`Configuración de producción incompleta:\n- ${errors.join('\n- ')}`);
  }
}
