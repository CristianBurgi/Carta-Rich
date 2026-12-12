import { useEffect } from 'react'
import { formatPrice } from '../lib/format.js'

// Se cierra con la X, tocando el fondo, con Escape o con Atrás del celular.
// Todas pasan por history.back(): App cierra el detalle al recibir popstate.
export default function ProductSheet({ product }) {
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
            <ul className="options">
              {product.options.map((o) => (
                <li key={o.label}>
                  <span>{o.label}</span>
                  <span className="price">{formatPrice(o.price)}</span>
                </li>
              ))}
            </ul>
          )}
          {/* Fase 3: acá va el botón real de agregar al carrito. */}
          <button className="btn add" disabled>
            Agregar (próximamente)
          </button>
        </div>
      </div>
    </div>
  )
}
