import { formatPrice } from '../lib/format.js'

export default function Promo({ promo }) {
  return (
    <aside className="promo">
      {promo.image_url && <img src={promo.image_url} alt="" loading="lazy" />}
      <div className="promo-body">
        <span className="promo-badge">Promo</span>
        {promo.title && <h2>{promo.title}</h2>}
        {promo.text && <p>{promo.text}</p>}
        {promo.price != null && <p className="price promo-price">{formatPrice(promo.price)}</p>}
      </div>
    </aside>
  )
}
