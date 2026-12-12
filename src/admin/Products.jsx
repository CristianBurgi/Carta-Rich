import { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { formatPrice, priceLabel } from '../lib/format.js'
import { logoOnError, productImage } from '../lib/images.js'
import { matches, moveItem, parsePrice } from './lib.js'
import { bySortOrder, saveOrder } from './db.js'
import Switch from './Switch.jsx'
import ProductForm from './ProductForm.jsx'

// Tocar el precio lo vuelve editable ahí mismo: Enter o salir del campo guarda, Escape cancela.
function PriceCell({ product, onSave, onOpen, notify }) {
  const [editing, setEditing] = useState(false)
  const cancelled = useRef(false)

  // Con opciones no hay un precio único: se editan en el formulario.
  if (product.price == null) {
    return (
      <button className="aprice" onClick={onOpen}>
        {priceLabel(product)}
      </button>
    )
  }

  if (!editing) {
    return (
      <button
        className="aprice"
        aria-label={`Precio de ${product.name}: ${formatPrice(product.price)}. Tocar para editar`}
        onClick={() => {
          cancelled.current = false
          setEditing(true)
        }}
      >
        {formatPrice(product.price)}
      </button>
    )
  }

  function commit(e) {
    setEditing(false)
    if (cancelled.current) return
    const price = parsePrice(e.target.value)
    if (price == null) return notify('El precio tiene que ser un número mayor que 0', true)
    if (price !== product.price) onSave(price)
  }

  return (
    <input
      className="aprice-input"
      type="text"
      inputMode="numeric"
      enterKeyHint="done"
      aria-label={`Precio de ${product.name}`}
      defaultValue={product.price}
      autoFocus
      onFocus={(e) => e.target.select()}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') e.currentTarget.blur()
        if (e.key === 'Escape') {
          cancelled.current = true
          e.currentTarget.blur()
        }
      }}
    />
  )
}

export default function Products({ ctx }) {
  const [categories, setCategories] = useState(null)
  const [products, setProducts] = useState([])
  const [loadError, setLoadError] = useState(false)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // producto abierto en el formulario; {} es nuevo

  function load() {
    return Promise.all([
      supabase.from('categories').select('id, name, sort_order, visible').order('sort_order').order('id'),
      supabase.from('products').select('*'),
    ]).then(([c, p]) => {
      const error = c.error || p.error
      if (error) {
        setLoadError(true)
        return ctx.fail(error)
      }
      setCategories(c.data)
      setProducts(p.data)
    })
  }

  useEffect(() => {
    load()
  }, [ctx]) // eslint-disable-line react-hooks/exhaustive-deps -- load solo usa ctx y setters

  // Se aplica en pantalla al instante; si falla, vuelve atrás solo lo que se cambió.
  async function update(id, patch) {
    const before = products.find((p) => p.id === id)
    const undo = Object.fromEntries(Object.keys(patch).map((k) => [k, before[k]]))
    setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...patch } : p)))
    const { error } = await supabase.from('products').update(patch).eq('id', id).select('id').single()
    if (error) {
      setProducts((ps) => ps.map((p) => (p.id === id ? { ...p, ...undo } : p)))
      return ctx.fail(error)
    }
    ctx.notify('Guardado')
  }

  async function move(list, index, dir) {
    const m = moveItem(list, index, dir)
    if (!m) return
    const prev = products
    const order = new Map(m.changed.map((c) => [c.id, c.sort_order]))
    setProducts((ps) => ps.map((p) => (order.has(p.id) ? { ...p, sort_order: order.get(p.id) } : p)))
    try {
      await saveOrder('products', m.changed)
      ctx.notify('Guardado')
    } catch (e) {
      setProducts(prev)
      ctx.fail(e)
    }
  }

  if (loadError) {
    return (
      <div className="status-inline">
        <p>No se pudo cargar la lista.</p>
        <button
          className="btn"
          onClick={() => {
            setLoadError(false)
            load()
          }}
        >
          Reintentar
        </button>
      </div>
    )
  }
  if (!categories) return <p className="muted">Cargando…</p>

  const searching = query.trim() !== ''

  return (
    <>
      <div className="toolbar">
        <input
          type="search"
          placeholder="Buscar producto"
          aria-label="Buscar producto"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn" onClick={() => setEditing({})}>
          + Nuevo
        </button>
      </div>
      {categories.map((c) => {
        const list = products.filter((p) => p.category_id === c.id).sort(bySortOrder)
        const shown = searching ? list.filter((p) => matches(p.name, query)) : list
        if (searching && shown.length === 0) return null
        return (
          <section key={c.id} className="acat">
            <h2>
              {c.name} {!c.visible && <span className="tag">Oculta</span>}
            </h2>
            {shown.length === 0 && <p className="muted">Sin productos</p>}
            {shown.map((p, i) => (
              <div key={p.id} className={p.visible ? 'arow' : 'arow hidden'}>
                <img
                  className="athumb"
                  src={productImage(p)}
                  onError={logoOnError}
                  alt=""
                  width="48"
                  height="48"
                  loading="lazy"
                />
                <button className="aname" onClick={() => setEditing(p)}>
                  {p.name}
                </button>
                <PriceCell
                  product={p}
                  onSave={(price) => update(p.id, { price })}
                  onOpen={() => setEditing(p)}
                  notify={ctx.notify}
                />
                <div className="arow-actions">
                  <Switch label="En stock" checked={p.in_stock} onChange={(v) => update(p.id, { in_stock: v })} />
                  <Switch label="Visible" checked={p.visible} onChange={(v) => update(p.id, { visible: v })} />
                  {!searching && (
                    <span className="order">
                      <button
                        className="icon-btn"
                        aria-label={`Subir ${p.name}`}
                        disabled={i === 0}
                        onClick={() => move(list, i, -1)}
                      >
                        ↑
                      </button>
                      <button
                        className="icon-btn"
                        aria-label={`Bajar ${p.name}`}
                        disabled={i === list.length - 1}
                        onClick={() => move(list, i, 1)}
                      >
                        ↓
                      </button>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </section>
        )
      })}
      {editing && (
        <ProductForm
          product={editing}
          categories={categories}
          nextSortOrder={(categoryId) =>
            Math.max(0, ...products.filter((p) => p.category_id === categoryId).map((p) => p.sort_order)) + 1
          }
          onClose={() => setEditing(null)}
          onSaved={(row) =>
            setProducts((ps) => (ps.some((p) => p.id === row.id) ? ps.map((p) => (p.id === row.id ? row : p)) : [...ps, row]))
          }
          onDeleted={(id) => setProducts((ps) => ps.filter((p) => p.id !== id))}
          ctx={ctx}
        />
      )}
    </>
  )
}
