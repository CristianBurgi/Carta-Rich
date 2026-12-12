// Lógica pura del panel (sin React ni Supabase), así se puede chequear con node.

export const SESSION_EXPIRED = 'Tu sesión venció, volvé a ingresar'

// Sin sesión válida, supabase-js manda la escritura como anon. La RLS rechaza el insert
// (42501), pero un update o delete no da error: no toca ninguna fila. Por eso cada
// update/delete del panel termina en .select().single(), que con 0 filas da PGRST116.
export function isSessionError(e) {
  if (!e) return false
  if (['42501', 'PGRST116', 'PGRST301', 'PGRST302', 'PGRST303'].includes(e.code)) return true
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

// Precio entero > 0. Acepta "15.000" o "$ 15.000" (puntos de miles). Inválido → null.
export function parsePrice(input) {
  const s = String(input ?? '').replace(/[$\s.]/g, '')
  if (!/^\d+$/.test(s)) return null
  const n = Number(s)
  return n > 0 && Number.isSafeInteger(n) ? n : null
}

// Formulario → fila de products. Respeta la regla del esquema: precio u opciones.
export function validateProduct(form) {
  const name = form.name.trim()
  if (!name) return { error: 'Falta el nombre' }
  if (!form.category_id) return { error: 'Elegí una categoría' }
  const row = {
    name,
    category_id: Number(form.category_id),
    description: form.description.trim() || null,
    in_stock: form.in_stock,
    visible: form.visible,
    image_url: form.image_url ?? null,
  }
  if (!form.hasOptions) {
    const price = parsePrice(form.price)
    if (price == null) return { error: 'El precio tiene que ser un número mayor que 0' }
    return { row: { ...row, price, options: null } }
  }
  if (form.options.length === 0) return { error: 'Agregá al menos una opción' }
  const options = []
  for (const o of form.options) {
    const label = o.label.trim()
    const price = parsePrice(o.price)
    if (!label) return { error: 'Cada opción necesita un nombre' }
    if (price == null) return { error: `El precio de "${label}" tiene que ser un número mayor que 0` }
    if (options.some((x) => x.label === label)) return { error: `La opción "${label}" está repetida` }
    options.push({ label, price })
  }
  return { row: { ...row, price: null, options } }
}

// Sube o baja un ítem y renumera sort_order 1..n. Devuelve solo las filas que cambian,
// así un orden con empates (dos con el mismo sort_order) también se arregla.
export function moveItem(list, index, dir) {
  const j = index + dir
  if (j < 0 || j >= list.length) return null
  const swapped = [...list]
  ;[swapped[index], swapped[j]] = [swapped[j], swapped[index]]
  const next = swapped.map((item, i) => ({ ...item, sort_order: i + 1 }))
  return { list: next, changed: next.filter((item, i) => item.sort_order !== swapped[i].sort_order) }
}

const fold = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

// Búsqueda por nombre, sin importar mayúsculas ni tildes.
export const matches = (name, query) => fold(name).includes(fold(query.trim()))

// Ruta dentro del bucket a partir de la URL pública; null si la foto no es del bucket.
export function storagePath(url, bucket = 'product-images') {
  const marker = `/object/public/${bucket}/`
  const i = url?.indexOf(marker) ?? -1
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split('?')[0])
}

// Link vacío → null (no se muestra en la carta); sin protocolo → https://.
export function normalizeUrl(input) {
  const s = (input ?? '').trim()
  if (!s) return null
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}
