import { supabase } from '../lib/supabase.js'

// Guarda el orden nuevo (solo las filas que cambiaron). Tira el primer error.
export async function saveOrder(table, changed) {
  const results = await Promise.all(
    changed.map((c) => supabase.from(table).update({ sort_order: c.sort_order }).eq('id', c.id).select('id').single()),
  )
  const failed = results.find((r) => r.error)
  if (failed) throw failed.error
}

export const bySortOrder = (a, b) => a.sort_order - b.sort_order || a.id - b.id
