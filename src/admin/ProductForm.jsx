import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { validateProduct } from './lib.js'
import { LOGO, productImage } from '../lib/images.js'
import { removeImage, usePhoto } from './photo.js'
import PhotoField from './PhotoField.jsx'
import Switch from './Switch.jsx'

const toForm = (product, categories) => ({
  name: product.name ?? '',
  category_id: product.category_id ?? categories[0]?.id ?? '',
  description: product.description ?? '',
  hasOptions: product.id != null && product.price == null,
  price: product.price != null ? String(product.price) : '',
  options: (product.options ?? []).map((o) => ({ label: o.label, price: String(o.price) })),
  in_stock: product.in_stock ?? true,
  visible: product.visible ?? true,
})

// Formulario a pantalla completa. Atrás del celular lo cierra (como "Volver").
export default function ProductForm({ product, categories, nextSortOrder, onClose, onSaved, onDeleted, ctx }) {
  const isNew = product.id == null
  const [form, setForm] = useState(() => toForm(product, categories))
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))
  const photo = usePhoto(product.image_url, `products/${product.id ?? 'nuevo'}`, ctx)

  // Cerrar sin guardar (Volver o Atrás) borra la foto recién subida.
  const done = useRef(false)
  const onPop = useRef(null)
  useEffect(() => {
    onPop.current = () => {
      if (!done.current) photo.discard()
      onClose()
    }
  })
  useEffect(() => {
    history.pushState({ form: true }, '')
    const handler = () => onPop.current()
    window.addEventListener('popstate', handler)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('popstate', handler)
      document.body.style.overflow = ''
    }
  }, [])
  const close = () => history.back()

  function setOption(i, key, value) {
    setForm((f) => ({ ...f, options: f.options.map((o, j) => (j === i ? { ...o, [key]: value } : o)) }))
  }

  function toggleOptions(on) {
    setForm((f) => ({
      ...f,
      hasOptions: on,
      options: on && f.options.length === 0 ? [{ label: '', price: '' }] : f.options,
    }))
  }

  async function save(e) {
    e.preventDefault()
    const { row, error } = validateProduct({ ...form, image_url: photo.url })
    if (error) return setError(error)
    setError(null)
    // Nuevo o cambiado de categoría: va último en su categoría.
    if (isNew || row.category_id !== product.category_id) row.sort_order = nextSortOrder(row.category_id)
    setSaving(true)
    const table = supabase.from('products')
    const query = isNew ? table.insert(row) : table.update(row).eq('id', product.id)
    const { data, error: dbError } = await query.select().single()
    setSaving(false)
    if (dbError) return ctx.fail(dbError)
    done.current = true
    photo.commit()
    ctx.notify('Guardado')
    onSaved(data)
    close()
  }

  async function remove() {
    if (!confirm(`¿Borrar "${product.name}"? No se puede deshacer.`)) return
    setSaving(true)
    const { error } = await supabase.from('products').delete().eq('id', product.id).select('id').single()
    setSaving(false)
    if (error) return ctx.fail(error)
    done.current = true
    photo.discard()
    removeImage(product.image_url)
    ctx.notify('Producto borrado')
    onDeleted(product.id)
    close()
  }

  return (
    <div className="aform" role="dialog" aria-modal="true" aria-label={isNew ? 'Nuevo producto' : product.name}>
      <form onSubmit={save} noValidate>
        <header className="aform-top">
          <button type="button" className="ghost" onClick={close}>
            ← Volver
          </button>
          <h2>{isNew ? 'Nuevo producto' : 'Editar producto'}</h2>
        </header>

        <label className="field">
          Nombre
          <input type="text" value={form.name} onChange={(e) => set('name')(e.target.value)} required />
        </label>

        <label className="field">
          Categoría
          <select value={form.category_id} onChange={(e) => set('category_id')(Number(e.target.value))}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Descripción
          <textarea value={form.description} onChange={(e) => set('description')(e.target.value)} />
        </label>

        <div className="field">
          Foto
          <PhotoField photo={photo} fallback={isNew ? LOGO : productImage({ id: product.id })} />
        </div>

        <Switch label="Tiene opciones (ej: unidad / docena)" checked={form.hasOptions} onChange={toggleOptions} />

        {form.hasOptions ? (
          <fieldset className="options">
            <legend>Opciones</legend>
            {form.options.map((o, i) => (
              <div key={i} className="option-row">
                <input
                  type="text"
                  placeholder="Ej: Docena"
                  aria-label={`Nombre de la opción ${i + 1}`}
                  value={o.label}
                  onChange={(e) => setOption(i, 'label', e.target.value)}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Precio"
                  aria-label={`Precio de la opción ${i + 1}`}
                  value={o.price}
                  onChange={(e) => setOption(i, 'price', e.target.value)}
                />
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Quitar opción ${i + 1}`}
                  onClick={() => set('options')(form.options.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              className="ghost add-option"
              onClick={() => set('options')([...form.options, { label: '', price: '' }])}
            >
              + Agregar opción
            </button>
          </fieldset>
        ) : (
          <label className="field">
            Precio
            <input
              type="text"
              inputMode="numeric"
              placeholder="Ej: 15.000"
              value={form.price}
              onChange={(e) => set('price')(e.target.value)}
            />
          </label>
        )}

        <div className="switches">
          <Switch label="En stock" checked={form.in_stock} onChange={set('in_stock')} />
          <Switch label="Visible" checked={form.visible} onChange={set('visible')} />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="aform-actions">
          <button className="btn big" disabled={saving || photo.busy}>
            {photo.busy ? 'Subiendo foto…' : saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>

        {!isNew && (
          <button type="button" className="danger" onClick={remove} disabled={saving}>
            Borrar producto
          </button>
        )}
      </form>
    </div>
  )
}
