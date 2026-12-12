// Lógica pura del panel (sin React ni Supabase), así se puede chequear con node.

export const SESSION_EXPIRED = 'Tu sesión venció, volvé a ingresar'

// Sin sesión válida, supabase-js manda la escritura como anon y la RLS la rechaza.
export function isSessionError(e) {
  if (!e) return false
  if (['42501', 'PGRST301', 'PGRST302', 'PGRST303'].includes(e.code)) return true
  if (e.status === 401 || e.statusCode === '401') return true
  return /row-level security|jwt expired/i.test(e.message ?? '')
}

// Errores crudos de Supabase → mensajes en castellano.
export function friendlyError(e) {
  const msg = e?.message ?? ''
  if (e?.code === 'invalid_credentials' || /invalid login credentials/i.test(msg)) {
    return 'Email o contraseña incorrectos'
  }
  if (e?.status === 429 || e?.code === 'over_request_rate_limit') {
    return 'Demasiados intentos, esperá unos minutos'
  }
  if (e?.name === 'AuthRetryableFetchError' || /failed to fetch|networkerror|load failed/i.test(msg)) {
    return 'Sin conexión. Revisá internet y probá de nuevo'
  }
  if (isSessionError(e)) return SESSION_EXPIRED
  if (e?.code === '23503') return 'Mové o borrá sus productos primero'
  if (e?.code === '23514') return 'Falta el precio o las opciones'
  if (e?.code === '23502') return 'Falta completar un campo obligatorio'
  return 'No se pudo guardar, probá de nuevo'
}
