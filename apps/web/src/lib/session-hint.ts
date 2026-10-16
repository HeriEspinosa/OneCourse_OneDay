/**
 * Pista de sesión legible por JavaScript (sin datos: solo «1»). La cookie real de Better Auth es httpOnly;
 * sin esta pista, cada visita anónima preguntaría al servidor por su sesión en cada página.
 */
export const SESSION_HINT_COOKIE = 'one_auth';
