import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import Promo from '../components/Promo.jsx'
import { parsePrice } from './lib.js'
import { usePhoto } from './photo.js'
import PhotoField from './PhotoField.jsx'
import Switch from './Switch.jsx'

function Editor({ promo, ctx }) {
  const [form, setForm] = useState({
    title: promo.title ?? '',
    text: promo.text ?? '',
    price: promo.price != null ? String(promo.price) : '',
    active: promo.active,
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const photo = usePhoto(promo.image_url, 'promo/promo', ctx)
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  // Al salir de la pestaña sin guardar, la foto recién subida se borra.
  const discard = useRef(photo.discard)
  useEffect(() => {
    discard.current = photo.discard
  })
  useEffect(() => () => discard.current(), [])

  const priceEmpty = form.price.trim() === ''
  const price = priceEmpty ? null : parsePrice(form.price)

  async function save(e) {
    e.preventDefault()
    if (!priceEmpty && price == null) return setError('El precio tiene que ser un número mayor que 0, o dejalo vacío')
    if (form.active && !form.title.trim() && !form.text.trim() && !photo.url) {
      return setError('Para activarla, cargá al menos un título, un texto o una foto')
    }
    setError(null)
    setSaving(true)
    const { error: dbError } = await supabase.from('promo').upsert({
      id: 1,
      title: form.title.trim() || null,
      text: form.text.trim() || null,
      price,
      image_url: photo.url,
      active: form.active,
    })
    setSaving(false)
    if (dbError) return ctx.fail(dbError)
    photo.commit()
    ctx.notify('Guardado')
  }

  return (
    <form className="stack" onSubmit={save} noValidate>
      <Switch label={form.active ? 'Activa: se ve en la carta' : 'Inactiva: no se ve en la carta'} checked={form.active} onChange={set('active')} />
      <label className="field">
        Título
        <input type="text" value={form.title} onChange={(e) => set('title')(e.target.value)} />
      </label>
      <label className="field">
        Texto
        <textarea value={form.text} onChange={(e) => set('text')(e.target.value)} />
      </label>
      <label className="field">
        Precio (opcional)
        <input
          type="text"
          inputMode="numeric"
          placeholder="Ej: 20.000"
          value={form.price}
          onChange={(e) => set('price')(e.target.value)}
        />
      </label>
      <div className="field">
        Foto (opcional)
        <PhotoField photo={photo} />
      </div>
      <div className="field">
        Vista previa
        <Promo promo={{ title: form.title.trim(), text: form.text.trim(), price, image_url: photo.url }} />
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
    </form>
  )
}

export default function PromoForm({ ctx }) {
  const [promo, setPromo] = useState(null)

  useEffect(() => {
    supabase
      .from('promo')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data, error }) => (error ? ctx.fail(error) : setPromo(data ?? { active: false })))
  }, [ctx])

  if (!promo) return <p className="muted">Cargando…</p>
  return <Editor promo={promo} ctx={ctx} />
}
