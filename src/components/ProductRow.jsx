import { priceLabel } from '../lib/format.js'
import { logoOnError, productImage } from '../lib/images.js'

// El "+" es un botón hermano (no va dentro de la fila) para no abrir el detalle.
export default function ProductRow({ product, onOpen, onAdd }) {
  const hasOptions = product.price == null
  return (
    <div className={`row${product.in_stock ? '' : ' out'}`}>
      <button className="row-main" onClick={() => onOpen(product)}>
        <img
          className="thumb"
          src={productImage(product)}
          onError={logoOnError}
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
      {product.in_stock && (
        <button
          className="plus"
          aria-label={`Agregar ${product.name}`}
          onClick={() => (hasOptions ? onOpen(product) : onAdd(product))}
        >
          +
        </button>
      )}
    </div>
  )
}
