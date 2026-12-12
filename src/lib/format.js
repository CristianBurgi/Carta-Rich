const ars = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

export const formatPrice = (n) => `$${ars.format(n)}`

// Producto con opciones (empanadas): "desde" el precio más bajo.
export function priceLabel(product) {
  if (product.price != null) return formatPrice(product.price)
  const min = Math.min(...product.options.map((o) => o.price))
  return `desde ${formatPrice(min)}`
}
