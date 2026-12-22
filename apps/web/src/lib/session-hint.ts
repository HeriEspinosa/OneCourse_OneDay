/**
 * Pista de sesión legible por JavaScript (sin datos: solo «1»). La cookie real de Better Auth es httpOnly;
 * sin esta pista, cada visita anónima preguntaría al servidor por su sesión en cada página.
 */
export const SESSION_HINT_COOKIE = 'one_auth';

/**
 * Vida de la pista (365 días), independiente de la sesión real.
 *
 * La sesión se renueva sola mientras se usa (ver `SESSION_IDLE_SECONDS` en `auth.ts`), así que puede durar más
 * que cualquier plazo fijo puesto al entrar. Si la pista caducara antes, un usuario activo se vería como anónimo.
 * Si sobrevive a la sesión no pasa nada: el cliente pregunta una vez, recibe «sin sesión» y la borra.
 */
export const SESSION_HINT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
