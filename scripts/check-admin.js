// Chequeo de la lógica pura del panel. Uso: npm test
import assert from 'node:assert/strict'
import {
  friendlyError, isSessionError, matches, moveItem, normalizeUrl, parsePrice, SESSION_EXPIRED,
  storagePath, validateProduct,
} from '../src/admin/lib.js'

// Precio
assert.equal(parsePrice('15000'), 15000)
assert.equal(parsePrice('15.000'), 15000)
assert.equal(parsePrice(' $ 15.000 '), 15000)
assert.equal(parsePrice(3000), 3000)
for (const bad of ['', '0', '-5', '15,5', 'abc', '1e3', null]) assert.equal(parsePrice(bad), null, bad)

// Producto: precio u opciones
const base = { name: ' Coca-Cola 500 ml ', category_id: '9', description: '', in_stock: true, visible: true }
let r = validateProduct({ ...base, hasOptions: false, price: '3.000', options: [] })
assert.deepEqual(r.row, {
  name: 'Coca-Cola 500 ml', category_id: 9, description: null, in_stock: true, visible: true,
  image_url: null, price: 3000, options: null,
})
assert.ok(validateProduct({ ...base, name: '  ', hasOptions: false, price: '1' }).error)
assert.ok(validateProduct({ ...base, category_id: '', hasOptions: false, price: '1' }).error)
assert.ok(validateProduct({ ...base, hasOptions: false, price: '0' }).error)
r = validateProduct({ ...base, hasOptions: true, price: '999', options: [
  { label: 'Unidad', price: '2.500' }, { label: 'Docena', price: '22500' },
] })
assert.equal(r.row.price, null)
assert.deepEqual(r.row.options, [{ label: 'Unidad', price: 2500 }, { label: 'Docena', price: 22500 }])
assert.ok(validateProduct({ ...base, hasOptions: true, options: [] }).error)
assert.ok(validateProduct({ ...base, hasOptions: true, options: [{ label: '', price: '1' }] }).error)
assert.ok(validateProduct({ ...base, hasOptions: true, options: [{ label: 'A', price: 'x' }] }).error)
assert.ok(validateProduct({ ...base, hasOptions: true, options: [{ label: 'A', price: '1' }, { label: 'A', price: '2' }] }).error)

// Orden: renumera y devuelve solo lo que cambia (también con empates)
const list = [{ id: 1, sort_order: 1 }, { id: 2, sort_order: 2 }, { id: 3, sort_order: 3 }]
let m = moveItem(list, 2, -1)
assert.deepEqual(m.list.map((x) => x.id), [1, 3, 2])
assert.deepEqual(m.changed, [{ id: 3, sort_order: 2 }, { id: 2, sort_order: 3 }])
assert.equal(moveItem(list, 0, -1), null)
assert.equal(moveItem(list, 2, 1), null)
m = moveItem([{ id: 1, sort_order: 0 }, { id: 2, sort_order: 0 }], 0, 1)
assert.deepEqual(m.changed, [{ id: 2, sort_order: 1 }, { id: 1, sort_order: 2 }])

// Búsqueda
assert.ok(matches('Sándwich de miga', 'sandw'))
assert.ok(matches('Americana', ''))
assert.ok(!matches('Americana', 'tasty'))

// Fotos del bucket
const url = 'https://x.supabase.co/storage/v1/object/public/product-images/products/12-1700.jpg'
assert.equal(storagePath(url), 'products/12-1700.jpg')
assert.equal(storagePath('/productos/12.jpg'), null)
assert.equal(storagePath(null), null)

// Links
assert.equal(normalizeUrl('  '), null)
assert.equal(normalizeUrl('instagram.com/rich.tuc'), 'https://instagram.com/rich.tuc')
assert.equal(normalizeUrl('https://wa.me/5493810000000'), 'https://wa.me/5493810000000')

// Errores
assert.ok(isSessionError({ code: '42501', message: 'permission denied for table products' }))
assert.ok(isSessionError({ statusCode: '403', message: 'new row violates row-level security policy' }))
assert.ok(isSessionError({ code: 'PGRST116', message: 'Cannot coerce the result to a single JSON object' }))
assert.ok(!isSessionError({ code: '23503' }))
assert.equal(friendlyError({ code: 'PGRST303' }), SESSION_EXPIRED)
assert.equal(friendlyError({ code: 'invalid_credentials', status: 400 }), 'Email o contraseña incorrectos')
assert.equal(friendlyError({ message: 'Failed to fetch' }), 'Sin conexión. Revisá internet y probá de nuevo')
assert.equal(friendlyError({ code: 'XX000' }), 'No se pudo guardar, probá de nuevo')

console.log('OK  lógica del panel')
