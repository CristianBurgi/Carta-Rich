import { priceLabel } from '../lib/format.js'

export default function ProductRow({ product, onOpen }) {
  return (
    <button
      className={`row${product.in_stock ? '' : ' out'}`}
      onClick={() => onOpen(product)}
    >
      <img
        className="thumb"
        src={product.image_url || '/logo-rich-icono.png'}
        alt=""
        width="72"
        height="72"
        loading="lazy"
      />
      <span className="row-body">
        <span className="row-name">{product.name}</span>
        {product.description && <span className="row-desc">{product.description}</span>}
        <span className="row-foot">
          <span className="price">{priceLabel(product)}</span>
          {!product.in_stock && <span className="tag">Sin stock</span>}
        </span>
      </span>
    </button>
  )
}
