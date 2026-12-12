export const LOGO = '/logo-rich-icono.png'

// Foto subida a Supabase si hay; si no, la ilustrativa de public/productos (generada con IA).
// shortcut: las ilustrativas van por id de producto; si se re-corre el seed con otros ids, no coinciden.
export const productImage = (product) => product.image_url || `/productos/${product.id}.jpg`

// Si la foto no carga (producto nuevo sin foto), queda el logo.
export function logoOnError(e) {
  const img = e.currentTarget
  if (img.src.endsWith(LOGO)) return
  img.src = LOGO
  img.classList.add('placeholder')
}
