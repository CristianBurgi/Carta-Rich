// Chequeo de la lógica pura del carrito. Uso: npm test
import assert from 'node:assert/strict'
import { cartReducer, itemKey, resolveCart } from '../src/lib/cart.js'

const products = new Map([
  [1, { id: 1, name: 'Americana', price: 15000, in_stock: true }],
  [2, {
    id: 2,
    name: 'Empanadas fritas',
    price: null,
    options: [{ label: 'Unidad', price: 2500 }, { label: 'Docena', price: 22500 }],
    in_stock: true,
  }],
  [3, { id: 3, name: 'Café', price: 3000, in_stock: false }],
])

assert.equal(itemKey(12), '12')
assert.equal(itemKey(34, 'Docena'), '34:Docena')

let cart = []
cart = cartReducer(cart, { type: 'add', productId: 1 })
cart = cartReducer(cart, { type: 'add', productId: 1 })
cart = cartReducer(cart, { type: 'add', productId: 2, option: 'Docena' })
cart = cartReducer(cart, { type: 'add', productId: 3 })
assert.deepEqual(cart.map((i) => [i.key, i.qty]), [['1', 2], ['2:Docena', 1], ['3', 1]])

// El sin stock (Café) aparece pero no suma.
let r = resolveCart(cart, products)
assert.equal(r.lines.length, 3)
assert.equal(r.count, 3)
assert.equal(r.total, 2 * 15000 + 22500)

// dec en 1 quita el ítem.
cart = cartReducer(cart, { type: 'dec', key: '2:Docena' })
assert.equal(cart.some((i) => i.key === '2:Docena'), false)

// prune quita productos que ya no existen; resolve los ignora igual.
cart = cartReducer(cart, { type: 'add', productId: 99 })
assert.equal(resolveCart(cart, products).lines.length, 2)
cart = cartReducer(cart, { type: 'prune', productsById: products })
assert.deepEqual(cart.map((i) => i.key), ['1', '3'])

assert.deepEqual(cartReducer(cart, { type: 'clear' }), [])

console.log('OK  lógica del carrito')
