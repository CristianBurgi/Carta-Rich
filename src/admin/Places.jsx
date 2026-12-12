import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { normalizeUrl } from './lib.js'

const NETWORKS = [
  ['instagram_url', 'Instagram', 'instagram.com/rich.tuc'],
  ['facebook_url', 'Facebook', 'facebook.com/…'],
  ['tiktok_url', 'TikTok', 'tiktok.com/@…'],
  ['whatsapp_url', 'WhatsApp', 'wa.me/549381…'],
]

// Un formulario por bloque: guarda con su propio botón.
function useSave(ctx) {
  const [saving, setSaving] = useState(false)
  async function run(query) {
    setSaving(true)
    const { data, error } = await query
    setSaving(false)
    if (error) {
      ctx.fail(error)
      return null
    }
    ctx.notify('Guardado')
    return data
  }
  return [saving, run]
}

function Location({ location, ctx }) {
  const [saving, run] = useSave(ctx)
  const [error, setError] = useState(null)

  async function save(e) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const name = f.get('name').trim()
    if (!name) return setError('Falta el nombre del local')
    setError(null)
    const mapsUrl = normalizeUrl(f.get('maps_url'))
    const data = await run(
      supabase
        .from('locations')
        .update({ name, address: f.get('address').trim() || null, maps_url: mapsUrl })
        .eq('id', location.id)
        .select()
        .single(),
    )
    if (data) e.target.elements.maps_url.value = data.maps_url ?? ''
  }

  return (
    <form className="card stack" onSubmit={save} noValidate>
      <label className="field">
        Nombre
        <input type="text" name="name" defaultValue={location.name} />
      </label>
      <label className="field">
        Dirección
        <input type="text" name="address" defaultValue={location.address ?? ''} placeholder="Ej: San Martín 1234" />
      </label>
      <label className="field">
        Link de Google Maps
        <input type="text" inputMode="url" name="maps_url" defaultValue={location.maps_url ?? ''} placeholder="maps.app.goo.gl/…" />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn" disabled={saving}>
        {saving ? 'Guardando…' : 'Guardar local'}
      </button>
    </form>
  )
}

function Networks({ settings, ctx }) {
  const [saving, run] = useSave(ctx)

  async function save(e) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const row = Object.fromEntries(NETWORKS.map(([key]) => [key, normalizeUrl(f.get(key))]))
    const data = await run(supabase.from('settings').upsert({ id: 1, ...row }).select().single())
    if (data) for (const [key] of NETWORKS) form.elements[key].value = data[key] ?? ''
  }

  return (
    <form className="card stack" onSubmit={save} noValidate>
      <p className="muted hint">Un campo vacío no se muestra en la carta.</p>
      {NETWORKS.map(([key, label, placeholder]) => (
        <label key={key} className="field">
          {label}
          <input type="text" inputMode="url" name={key} defaultValue={settings[key] ?? ''} placeholder={placeholder} />
        </label>
      ))}
      <button className="btn" disabled={saving}>
        {saving ? 'Guardando…' : 'Guardar redes'}
      </button>
    </form>
  )
}

export default function Places({ ctx }) {
  const [data, setData] = useState(null)

  useEffect(() => {
    Promise.all([
      supabase.from('locations').select('*').order('sort_order').order('id'),
      supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    ]).then(([l, s]) => {
      const error = l.error || s.error
      if (error) return ctx.fail(error)
      setData({ locations: l.data, settings: s.data ?? {} })
    })
  }, [ctx])

  if (!data) return <p className="muted">Cargando…</p>

  return (
    <div className="stack">
      <h2 className="section-title">Locales</h2>
      {data.locations.map((l) => (
        <Location key={l.id} location={l} ctx={ctx} />
      ))}
      <h2 className="section-title">Redes</h2>
      <Networks settings={data.settings} ctx={ctx} />
    </div>
  )
}
