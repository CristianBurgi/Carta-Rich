import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { moveItem } from './lib.js'
import { bySortOrder, saveOrder } from './db.js'
import Switch from './Switch.jsx'

export default function Categories({ ctx }) {
  const [categories, setCategories] = useState(null)
  const [newName, setNewName] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    supabase
      .from('categories')
      .select('*')
      .then(({ data, error }) => (error ? ctx.fail(error) : setCategories(data.sort(bySortOrder))))
  }, [ctx])

  async function update(id, patch) {
    const { data, error } = await supabase.from('categories').update(patch).eq('id', id).select().single()
    if (error) return ctx.fail(error)
    setCategories((cs) => cs.map((c) => (c.id === id ? data : c)))
    ctx.notify('Guardado')
  }

  function rename(c, e) {
    const name = e.target.value.trim()
    if (name === c.name) return
    if (!name) {
      e.target.value = c.name
      return ctx.notify('El nombre no puede quedar vacío', true)
    }
    update(c.id, { name })
  }

  async function create(e) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) return
    setBusy(true)
    const sort_order = Math.max(0, ...categories.map((c) => c.sort_order)) + 1
    const { data, error } = await supabase.from('categories').insert({ name, sort_order }).select().single()
    setBusy(false)
    if (error) return ctx.fail(error)
    setCategories((cs) => [...cs, data])
    setNewName('')
    ctx.notify('Categoría creada')
  }

  async function move(index, dir) {
    const m = moveItem(categories, index, dir)
    if (!m) return
    const prev = categories
    setCategories(m.list)
    try {
      await saveOrder('categories', m.changed)
      ctx.notify('Guardado')
    } catch (e) {
      setCategories(prev)
      ctx.fail(e)
    }
  }

  async function remove(c) {
    // El esquema también lo impide (on delete restrict); esto da el mensaje antes.
    const { count, error } = await supabase
      .from('products')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', c.id)
    if (error) return ctx.fail(error)
    if (count > 0) return ctx.notify('Mové o borrá sus productos primero', true)
    if (!confirm(`¿Borrar la categoría "${c.name}"?`)) return
    const { error: delError } = await supabase.from('categories').delete().eq('id', c.id).select('id').single()
    if (delError) return ctx.fail(delError)
    setCategories((cs) => cs.filter((x) => x.id !== c.id))
    ctx.notify('Categoría borrada')
  }

  if (!categories) return <p className="muted">Cargando…</p>

  return (
    <>
      <form className="toolbar" onSubmit={create}>
        <input
          type="text"
          placeholder="Nueva categoría"
          aria-label="Nombre de la nueva categoría"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />
        <button className="btn" disabled={busy || !newName.trim()}>
          Agregar
        </button>
      </form>
      {categories.map((c, i) => (
        <div key={c.id} className="crow">
          <input
            key={c.name}
            type="text"
            aria-label={`Nombre de la categoría ${c.name}`}
            defaultValue={c.name}
            enterKeyHint="done"
            onBlur={(e) => rename(c, e)}
            onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
          />
          <div className="arow-actions">
            <Switch label="Visible" checked={c.visible} onChange={(v) => update(c.id, { visible: v })} />
            <button className="ghost danger-text" onClick={() => remove(c)}>
              Borrar
            </button>
            <span className="order">
              <button className="icon-btn" aria-label={`Subir ${c.name}`} disabled={i === 0} onClick={() => move(i, -1)}>
                ↑
              </button>
              <button
                className="icon-btn"
                aria-label={`Bajar ${c.name}`}
                disabled={i === categories.length - 1}
                onClick={() => move(i, 1)}
              >
                ↓
              </button>
            </span>
          </div>
        </div>
      ))}
    </>
  )
}
