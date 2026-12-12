// Verifica el seed y la RLS con la anon key.
// Uso: node --env-file=.env scripts/check-seed.js
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY)
let failed = false

function check(label, ok, detail = '') {
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${label}${detail ? ` (${detail})` : ''}`)
  if (!ok) failed = true
}

const { count: categories, error: catErr } = await supabase
  .from('categories').select('*', { count: 'exact', head: true })
check('9 categorías', categories === 9, catErr?.message ?? `hay ${categories}`)

const { count: products, error: prodErr } = await supabase
  .from('products').select('*', { count: 'exact', head: true })
check('61 productos', products === 61, prodErr?.message ?? `hay ${products}`)

const { data: emp, error: empErr } = await supabase
  .from('products').select('price, options').eq('name', 'Empanadas fritas').single()
check('empanadas con 3 opciones y sin precio', emp?.options?.length === 3 && emp?.price === null,
  empErr?.message ?? JSON.stringify(emp?.options))

const { error: insErr } = await supabase
  .from('categories').insert({ name: 'no debería existir' })
check('anon no puede insertar', !!insErr, insErr?.message ?? 'el insert funcionó: revisar RLS')

// Con la anon key el update no da error: la RLS lo deja sin filas. Mismo nombre, así no cambia nada.
const { data: upd, error: updErr } = await supabase
  .from('products').update({ name: 'Americana' }).eq('name', 'Americana').select('id')
check('anon no puede modificar', !!updErr || upd.length === 0, updErr?.message ?? `filas modificadas: ${upd.length}`)

const { error: upErr } = await supabase.storage
  .from('product-images').upload(`check/anon-${Date.now()}.txt`, 'x', { contentType: 'text/plain' })
check('anon no puede subir fotos', !!upErr, upErr?.message ?? 'la subida funcionó: revisar policies de storage')

process.exit(failed ? 1 : 0)
