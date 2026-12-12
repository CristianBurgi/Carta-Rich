// Lógica pura del carrito (sin React), así se puede chequear con node.
// Un ítem guardado es { key, productId, option, qty }; nombre y precio salen de los datos actuales.

export const itemKey = (productId, option) => (option ? `${productId}:${option}` : String(productId))

export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const key = itemKey(action.productId, action.option)
      if (items.some((i) => i.key === key)) {
        return items.map((i) => (i.key === key ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...items, { key, productId: action.productId, option: action.option ?? null, qty: 1 }]
    }
    case 'inc':
      return items.map((i) => (i.key === action.key ? { ...i, qty: i.qty + 1 } : i))
    case 'dec':
      return items
        .map((i) => (i.key === action.key ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    case 'clear':
      return []
    case 'prune': {
      // Quita lo que ya no existe o no es visible (no llega en productsById).
      const next = items.filter((i) => action.productsById.has(i.productId))
      return next.length === items.length ? items : next
    }
    default:
      return items
  }
}

// Arma las líneas con los datos actuales y calcula los totales.
// Lo sin stock se muestra pero no suma.
export function resolveCart(items, productsById) {
  const lines = []
  for (const item of items) {
    const product = productsById.get(item.productId)
    if (!product) continue
    const price = item.option
      ? product.options?.find((o) => o.label === item.option)?.price
      : product.price
    if (price == null) continue // la opción ya no existe
    const available = product.in_stock
    lines.push({ ...item, name: product.name, price, available, subtotal: price * item.qty })
  }
  const ok = lines.filter((l) => l.available)
  return {
    lines,
    count: ok.reduce((n, l) => n + l.qty, 0),
    total: ok.reduce((n, l) => n + l.subtotal, 0),
  }
}
