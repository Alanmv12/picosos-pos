import { useState } from 'react'
import { CATEGORIAS, getProductosPorCategoria, fmtMXN } from '../data/menu'
import PopupSalsa from './PopupSalsa'
import styles from './MenuPanel.module.css'

export default function MenuPanel({ onAgregar }) {
  const [catActual, setCatActual] = useState('Lo más pedido')
  const [productoConSalsa, setProductoConSalsa] = useState(null)
  const productos = getProductosPorCategoria(catActual)

  function handleClickProducto(prod) {
    if (prod.maxSalsas) {
      setProductoConSalsa(prod)
    } else {
      onAgregar(prod)
    }
  }

  function handleConfirmarSalsa(prodConSalsa) {
    onAgregar(prodConSalsa)
    setProductoConSalsa(null)
  }

  return (
    <section className={styles.panel}>
      <div className={styles.grid}>
        {productos.map((prod) => (
          <button
            key={prod.id}
            className={styles.prodBtn}
            onClick={() => handleClickProducto(prod)}
          >
            <span className={styles.prodNombre}>{prod.nombre}</span>
            <span className={styles.prodPrecio}>{fmtMXN(prod.precio)}</span>
          </button>
        ))}
      </div>

      <nav className={styles.cats}>
        {CATEGORIAS.map((cat) => (
          <button
            key={cat}
            className={`${styles.catBtn} ${cat === catActual ? styles.activa : ''}`}
            onClick={() => setCatActual(cat)}
          >
            {cat}
          </button>
        ))}
      </nav>

      {productoConSalsa && (
        <PopupSalsa
          producto={productoConSalsa}
          onConfirmar={handleConfirmarSalsa}
          onCancelar={() => setProductoConSalsa(null)}
        />
      )}
    </section>
  )
}
