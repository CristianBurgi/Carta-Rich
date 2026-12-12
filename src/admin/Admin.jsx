import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { friendlyError, isSessionError, SESSION_EXPIRED } from './lib.js'
import Products from './Products.jsx'
import Categories from './Categories.jsx'
import PromoForm from './PromoForm.jsx'
import Places from './Places.jsx'
import './admin.css'

const TABS = [
  ['products', 'Productos'],
  ['categories', 'Categorías'],
  ['promo', 'Promo'],
  ['places', 'Locales y redes'],
]

const SECTIONS = { products: Products, categories: Categories, promo: PromoForm, places: Places }

function Login({ notice }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(notice)

  async function submit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setBusy(true)
    setError(null)
    const { error } = await supabase.auth.signInWithPassword({
      email: form.get('email').trim(),
      password: form.get('password'),
    })
    setBusy(false)
    if (error) setError(friendlyError(error))
  }

  return (
    <form className="app login" onSubmit={submit}>
      <img src="/logo-rich.png" alt="Rich" width="975" height="395" />
      <h1>Panel</h1>
      <label className="field">
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label className="field">
        Contraseña
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="btn big" disabled={busy}>
        {busy ? 'Ingresando…' : 'Ingresar'}
      </button>
    </form>
  )
}

export default function Admin() {
  const [session, setSession] = useState(undefined)
  const [notice, setNotice] = useState(null)
  const [tab, setTab] = useState('products')
  const [toast, setToast] = useState(null)

  useEffect(() => {
    document.title = 'Rich – Panel'
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      setSession(s)
      if (event === 'SIGNED_IN') setNotice(null)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), toast.error ? 3500 : 1500)
    return () => clearTimeout(t)
  }, [toast])

  // Estable entre renders: las secciones lo usan en sus efectos.
  const ctx = useMemo(
    () => ({
      notify: (text, error = false) => setToast({ text, error, at: Date.now() }),
      // Todo error de escritura pasa por acá: si la sesión venció, vuelve al login.
      fail(e) {
        console.error(e)
        if (isSessionError(e)) {
          setNotice(SESSION_EXPIRED)
          supabase.auth.signOut({ scope: 'local' })
          return
        }
        setToast({ text: friendlyError(e), error: true, at: Date.now() })
      },
    }),
    [],
  )

  if (session === undefined) return null
  if (!session) return <Login key={notice} notice={notice} />

  const Section = SECTIONS[tab]

  return (
    <div className="app admin">
      <header className="admin-top">
        <img src="/logo-rich-icono.png" alt="Rich" width="40" height="40" />
        <a href="/" target="_blank" rel="noreferrer">
          Ver carta
        </a>
        <button className="ghost" onClick={() => supabase.auth.signOut()}>
          Cerrar sesión
        </button>
      </header>
      <nav className="tabs">
        {TABS.map(([id, label]) => (
          <button key={id} className="tab" aria-current={tab === id} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </nav>
      <main className="admin-main">
        <Section key={tab} ctx={ctx} />
      </main>
      {toast && (
        <div key={toast.at} className={toast.error ? 'toast error' : 'toast'} role="status">
          {toast.text}
        </div>
      )}
    </div>
  )
}
