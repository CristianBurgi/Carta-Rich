import { useEffect, useReducer } from 'react'
import { cartReducer } from './cart.js'

const STORAGE_KEY = 'rich-cart'

// En incógnito algunos navegadores tiran error con localStorage: el carrito sigue en memoria.
function load() {
  try {
    const items = JSON.parse(localStorage.getItem(STORAGE_KEY))
    return Array.isArray(items) ? items : []
  } catch {
    return []
  }
}

export function useCart() {
  const [items, dispatch] = useReducer(cartReducer, undefined, load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      // sin storage: solo en memoria
    }
  }, [items])

  return [items, dispatch]
}
