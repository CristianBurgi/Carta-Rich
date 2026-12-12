import { useEffect, useState } from 'react'
import { formatPrice } from '../lib/format.js'

// Se cierra con la X, tocando el fondo, con Escape o con Atrás del celular.
// Todas pasan por history.back(): App cierra el detalle al recibir popstate.
export default function ProductSheet({ product, onAdd }) {
  const [option, setOption] = useState(null)
  const hasOptions = product.price == null
  const price = hasOptions ? product.options.find((o) => o.label === option)?.price : product.price
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && history.back()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])

  return (
    <div className="backdrop" onClick={() => history.back()}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-label={product.name}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close" aria-label="Cerrar" onClick={() => history.back()}>
          ×
        </button>
        <img
          className={product.image_url ? 'sheet-img' : 'sheet-img placeholder'}
          src={product.image_url || '/logo-rich-icono.png'}
          alt=""
        />
        <div className="sheet-body">
          <h3>{product.name}</h3>
          {!product.in_stock && <span className="tag">Sin stock</span>}
          {product.description && <p className="sheet-desc">{product.description}</p>}
          {product.price != null ? (
            <p className="price sheet-price">{formatPrice(product.price)}</p>
          ) : (
            <div className="option-btns" role="group" aria-label="Opciones">
              {product.options.map((o) => (
                <button
                  key={o.label}
                  className="option-btn"
                  aria-pressed={o.label === option}
                  onClick={() => setOption(o.label)}
                >
                  <span>{o.label}</span>
                  <span className="price">{formatPrice(o.price)}</span>
                </button>
              ))}
            </div>
          )}
          <button
            className="btn add"
            disabled={!product.in_stock || price == null}
            onClick={() => {
              onAdd(product, option)
              history.back()
            }}
          >
            {!product.in_stock
              ? 'Sin stock'
              : price == null
                ? 'Elegí una opción'
                : `Agregar · ${formatPrice(price)}`}
          </button>
        </div>
      </div>
    </div>
  )
}
