import { useEffect, useRef, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Footer from './components/Footer.jsx'
import Promo from './components/Promo.jsx'
import CategoryTabs from './components/CategoryTabs.jsx'
import { scrollToMenuTop } from './lib/scroll.js'
import ProductRow from './components/ProductRow.jsx'
import ProductSheet from './components/ProductSheet.jsx'

async function loadMenu() {
  const [categories, products, locations, settings, promo] = await Promise.all([
    supabase.from('categories').select('id, name, sort_order, visible').order('sort_order'),
    supabase.from('products').select('*').order('sort_order'),
    supabase.from('locations').select('*').order('sort_order'),
    supabase.from('settings').select('*').maybeSingle(),
    // La RLS solo devuelve la promo si active = true.
    supabase.from('promo').select('*').eq('active', true).maybeSingle(),
  ])
  for (const r of [categories, products, locations, settings, promo]) {
    if (r.error) throw r.error
  }

  // La RLS ya filtra, pero por las dudas se repite en el cliente.
  const sections = categories.data
    .filter((c) => c.visible)
    .map((c) => ({
      ...c,
      products: products.data.filter((p) => p.visible && p.category_id === c.id),
    }))
    .filter((c) => c.products.length > 0)

  return {
    sections,
    locations: locations.data,
    settings: settings.data,
    promo: promo.data,
  }
}

export default function App() {
  const [menu, setMenu] = useState(null)
  const [error, setError] = useState(false)
  const [selected, setSelected] = useState(null)
  const [activeId, setActiveId] = useState(null)
  const sheetOpen = useRef(false)

  // Historial: principal (sin estado) → categoría elegida → detalle abierto.
  // Atrás cierra el detalle; desde una categoría vuelve a la principal.
  useEffect(() => {
    const onPop = () => {
      if (sheetOpen.current) {
        sheetOpen.current = false
        setSelected(null)
        return
      }
      setActiveId(history.state?.cat ?? null)
      scrollToMenuTop()
    }
    // El scroll lo maneja la app; si no, el navegador restaura el de la entrada anterior.
    history.scrollRestoration = 'manual'
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  function openProduct(product) {
    history.pushState({ cat: activeId, sheet: true }, '')
    sheetOpen.current = true
    setSelected(product)
  }

  function selectCategory(id) {
    const onCategory = history.state?.cat != null
    if (id === menu.sections[0].id) {
      // La primera categoría es la principal.
      if (onCategory) history.back()
    } else if (onCategory) {
      history.replaceState({ cat: id }, '')
      setActiveId(id)
    } else {
      history.pushState({ cat: id }, '')
      setActiveId(id)
    }
  }

  function fetchMenu() {
    loadMenu()
      .then(setMenu)
      .catch((e) => {
        console.error(e)
        setError(true)
      })
  }

  function retry() {
    setError(false)
    fetchMenu()
  }

  useEffect(fetchMenu, [])

  if (error) {
    return (
      <div className="app status">
        <img src="/logo-rich-icono.png" alt="" width="96" height="96" />
        <p>No pudimos cargar la carta, probá de nuevo</p>
        <button className="btn" onClick={retry}>
          Reintentar
        </button>
      </div>
    )
  }

  if (!menu) {
    return (
      <div className="app status">
        <img src="/logo-rich-icono.png" alt="" width="96" height="96" />
        <p>Cargando carta…</p>
      </div>
    )
  }

  // Se muestra solo la categoría elegida; al abrir, la primera.
  const current = menu.sections.find((s) => s.id === activeId) ?? menu.sections[0]

  return (
    <div className="app">
      <header className="header">
        <img src="/logo-rich.png" alt="Rich" width="975" height="395" />
      </header>
      {menu.promo && <Promo promo={menu.promo} />}
      <CategoryTabs sections={menu.sections} active={current?.id} onSelect={selectCategory} />
      <main>
        {current && (
          <section className="section">
            <h2>{current.name}</h2>
            {current.products.map((p) => (
              <ProductRow key={p.id} product={p} onOpen={openProduct} />
            ))}
          </section>
        )}
      </main>
      <Footer locations={menu.locations} settings={menu.settings} />
      {selected && <ProductSheet product={selected} />}
    </div>
  )
}
