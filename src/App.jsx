import { useEffect, useRef, useState } from 'react'
import { supabase } from './lib/supabase.js'
import Footer from './components/Footer.jsx'
import Promo from './components/Promo.jsx'
import CategoryTabs from './components/CategoryTabs.jsx'
import { scrollToMenuTop } from './lib/scroll.js'
import ProductRow from './components/ProductRow.jsx'
import ProductSheet from './components/ProductSheet.jsx'
import CartBar from './components/CartBar.jsx'
import CartSheet from './components/CartSheet.jsx'
import CashierView from './components/CashierView.jsx'
import { resolveCart } from './lib/cart.js'
import { useCart } from './lib/useCart.js'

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
    productsById: new Map(sections.flatMap((s) => s.products).map((p) => [p.id, p])),
    locations: locations.data,
    settings: settings.data,
    promo: promo.data,
  }
}

// Una capa abierta no sobrevive a la recarga: su entrada pasa a ser la de la categoría.
function initialCategory() {
  const cat = history.state?.cat ?? null
  if (history.state?.overlay) history.replaceState(cat == null ? null : { cat }, '')
  return cat
}

export default function App() {
  const [menu, setMenu] = useState(null)
  const [error, setError] = useState(false)
  // Al recargar, el navegador conserva el estado del historial: se arranca desde ahí.
  const [activeId, setActiveId] = useState(initialCategory)
  const [cartItems, dispatch] = useCart()
  const [toast, setToast] = useState(null)

  // El toast se va solo; cada agregado nuevo reinicia el tiempo.
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 1500)
    return () => clearTimeout(t)
  }, [toast])

  function addToCart(product, option) {
    dispatch({ type: 'add', productId: product.id, option })
    setToast({ text: `Agregado: ${product.name}${option ? ` · ${option}` : ''}`, at: Date.now() })
  }

  // Capas abiertas encima de la carta (detalle, pedido, resumen), cada una con su entrada
  // en el historial. El ref es para leerla dentro del listener de popstate.
  const [overlays, setOverlaysState] = useState([])
  const overlaysRef = useRef([])
  const setOverlays = (next) => {
    overlaysRef.current = next
    setOverlaysState(next)
  }

  // Con capas abiertas: el fondo no scrollea y Escape cierra la de arriba (igual que Atrás).
  const hasOverlay = overlays.length > 0
  useEffect(() => {
    if (!hasOverlay) return
    const onKey = (e) => e.key === 'Escape' && history.back()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [hasOverlay])

  // Historial: principal (sin estado) → categoría elegida → capas.
  // Atrás cierra la capa de arriba; sin capas, desde una categoría vuelve a la principal.
  useEffect(() => {
    const onPop = () => {
      if (overlaysRef.current.length > 0) {
        setOverlays(overlaysRef.current.slice(0, -1))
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

  function openOverlay(overlay) {
    history.pushState({ cat: activeId, overlay: true }, '')
    setOverlays([...overlaysRef.current, overlay])
  }

  const openProduct = (product) => openOverlay({ type: 'product', product })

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
      .then((m) => {
        setMenu(m)
        // Lo que ya no existe o no es visible se quita del carrito en silencio.
        dispatch({ type: 'prune', productsById: m.productsById })
      })
      .catch((e) => {
        console.error(e)
        setError(true)
      })
  }

  function retry() {
    setError(false)
    fetchMenu()
  }

  useEffect(fetchMenu, [dispatch])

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

  const cart = resolveCart(cartItems, menu.productsById)

  // Se muestra solo la categoría elegida; al abrir, la primera.
  const current = menu.sections.find((s) => s.id === activeId) ?? menu.sections[0]

  return (
    <div className={cart.lines.length ? 'app has-cart' : 'app'}>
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
              <ProductRow key={p.id} product={p} onOpen={openProduct} onAdd={addToCart} />
            ))}
          </section>
        )}
      </main>
      <Footer locations={menu.locations} settings={menu.settings} />
      {overlays.map((o, i) =>
        o.type === 'product' ? (
          <ProductSheet key={i} product={o.product} onAdd={addToCart} />
        ) : o.type === 'cart' ? (
          <CartSheet key={i} cart={cart} dispatch={dispatch} onCashier={() => openOverlay({ type: 'cashier' })} />
        ) : (
          <CashierView key={i} cart={cart} />
        ),
      )}
      {cart.lines.length > 0 && (
        <CartBar count={cart.count} total={cart.total} onOpen={() => openOverlay({ type: 'cart' })} />
      )}
      {toast && (
        <div key={toast.at} className="toast" role="status">
          {toast.text}
        </div>
      )}
    </div>
  )
}
