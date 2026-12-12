import { formatPrice } from '../lib/format.js'
import { useModal } from '../lib/useModal.js'

export default function CartSheet({ cart, dispatch, onCashier }) {
  useModal()

  function clear() {
    if (confirm('¿Vaciar el pedido?')) dispatch({ type: 'clear' })
  }

  return (
    <div className="backdrop" onClick={() => history.back()}>
      <div
        className="sheet cart-sheet"
        role="dialog"
        aria-modal="true"
        aria-label="Tu pedido"
        onClick={(e) => e.stopPropagation()}
      >
        <button className="close" aria-label="Cerrar" onClick={() => history.back()}>
          ×
        </button>
        <h3>Tu pedido</h3>

        {cart.lines.length === 0 ? (
          <div className="cart-empty">
            <p>Tu pedido está vacío</p>
            <button className="btn" onClick={() => history.back()}>
              Volver a la carta
            </button>
          </div>
        ) : (
          <>
            <ul className="cart-lines">
              {cart.lines.map((l) => (
                <li key={l.key} className={l.available ? 'cart-line' : 'cart-line out'}>
                  <div className="cart-line-info">
                    <span className="row-name">
                      {l.name}
                      {l.option && ` · ${l.option}`}
                    </span>
                    <span className="cart-unit">{formatPrice(l.price)} c/u</span>
                  </div>
                  <div className="qty">
                    <button
                      aria-label={`Quitar uno de ${l.name}`}
                      onClick={() => dispatch({ type: 'dec', key: l.key })}
                    >
                      −
                    </button>
                    <span aria-live="polite">{l.qty}</span>
                    <button
                      aria-label={`Agregar uno de ${l.name}`}
                      disabled={!l.available}
                      onClick={() => dispatch({ type: 'inc', key: l.key })}
                    >
                      +
                    </button>
                  </div>
                  <span className="cart-sub">
                    {l.available ? formatPrice(l.subtotal) : <span className="tag">Sin stock</span>}
                  </span>
                </li>
              ))}
            </ul>

            <p className="cart-total">
              <span>Total</span>
              <span className="price">{formatPrice(cart.total)}</span>
            </p>

            <button className="btn cart-cta" onClick={onCashier} disabled={cart.count === 0}>
              Mostrar al cajero
            </button>
            <button className="link-btn" onClick={clear}>
              Vaciar pedido
            </button>
          </>
        )}
      </div>
    </div>
  )
}
