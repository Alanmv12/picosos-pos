import { useState } from 'react'
import { CATEGORIAS, getProductosPorCategoria, fmtMXN } from '../data/menu'
import styles from './MenuPanel.module.css'

export default function MenuPanel({ onAgregar }) {
  const [catActual, setCatActual] = useState('Lo más pedido')
  const productos = getProductosPorCategoria(catActual)

  return (
    <section className={styles.panel}>
      {/* Categorías */}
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

      {/* Grid de productos */}
      <div className={styles.grid}>
        {productos.map((prod) => (
          <button
            key={prod.id}
            className={styles.prodBtn}
            onClick={() => onAgregar(prod)}
          >
            <span className={styles.prodNombre}>{prod.nombre}</span>
            <span className={styles.prodPrecio}>{fmtMXN(prod.precio)}</span>
          </button>
        ))}
      </div>
    </section>
  )
}
