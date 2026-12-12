import { formatPrice } from '../lib/format.js'

export default function CartBar({ count, total, onOpen }) {
  return (
    <div className="cart-bar">
      <button className="btn cart-bar-btn" onClick={onOpen}>
        Ver pedido · {count} {count === 1 ? 'producto' : 'productos'} · {formatPrice(total)}
      </button>
    </div>
  )
}
