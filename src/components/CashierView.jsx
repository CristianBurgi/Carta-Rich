import { formatPrice } from '../lib/format.js'

// Resumen para mostrarle la pantalla al cajero: letra grande, sin edición.
export default function CashierView({ cart }) {
  return (
    <div className="cashier" role="dialog" aria-modal="true" aria-label="Pedido para el cajero">
      <h2>Mi pedido</h2>
      <ul>
        {cart.lines
          .filter((l) => l.available)
          .map((l) => (
            <li key={l.key}>
              <strong>{l.qty} ×</strong> {l.name}
              {l.option && ` · ${l.option}`}
            </li>
          ))}
      </ul>
      <p className="cashier-total">
        <span>Total</span>
        <span>{formatPrice(cart.total)}</span>
      </p>
      <button className="btn cart-cta" onClick={() => history.back()}>
        Volver a editar
      </button>
    </div>
  )
}
