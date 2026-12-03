import { fmtMXN } from '../data/menu'
import styles from './Comanda.module.css'

export default function Comanda({ items, onReducir, onQuitar, total, onPagar, onLimpiar, onGuardarYSalir, onEnviarCocina }) {
  const pendientesCocina = items.reduce((sum, item) => sum + Math.max(0, item.cantidad - (item.enviadoCocina || 0)), 0)
  return (
    <aside className={styles.panel}>
      {/* Header */}
      <div className={styles.header}>
        <span className={styles.titulo}>COMANDA</span>
        {items.length > 0 && (
          <button className={styles.btnLimpiar} onClick={onLimpiar}>
            Cancelar todo
          </button>
        )}
      </div>

      {/* Lista de items */}
      <div className={styles.lista}>
        {items.length === 0 ? (
          <div className={styles.vacia}>
            <span>Sin artículos</span>
            <small>Selecciona productos del menú →</small>
          </div>
        ) : (
          items.map((item) => (
            <div key={item.lineId || item.id} className={styles.item}>
              {/* Controles de cantidad */}
              <div className={styles.controles}>
                <button
                  className={styles.btnCantidad}
                  onClick={() => onReducir(item.lineId || item.id)}
                  disabled={item.cantidad <= (item.enviadoCocina || 0)}
                  aria-label="Reducir cantidad"
                >
                  −
                </button>
                <span className={styles.cantidad}>{item.cantidad}</span>
                <button
                  className={`${styles.btnCantidad} ${styles.mas}`}
                  onClick={() => {/* agregar desde aquí requiere el producto, lo manejamos desde MenuPanel */}}
                  aria-label="Aumentar cantidad"
                  disabled
                >
                  +
                </button>
              </div>

              {/* Nombre y precio */}
              <div className={styles.info}>
                <span className={styles.nombre}>{item.nombre}</span>
                {(item.enviadoCocina || 0) > 0 && <small className={styles.sentLabel}>{item.enviadoCocina} enviado(s) a cocina</small>}
                <span className={styles.precio}>{fmtMXN(item.precio)}</span>
              </div>

              {/* Subtotal del item */}
              <div className={styles.subtotalItem}>
                {fmtMXN(item.precio * item.cantidad)}
              </div>

              {/* Quitar */}
              <button
                className={styles.btnQuitar}
                onClick={() => onQuitar(item.lineId || item.id)}
                aria-label="Quitar artículo"
              >
                ✕
              </button>
            </div>
          ))
        )}
      </div>

      {/* Footer con total y botón pagar */}
      <div className={styles.footer}>
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>TOTAL</span>
          <span className={styles.totalMonto}>{fmtMXN(total)}</span>
        </div>
        <button
          className={styles.btnCocina}
          onClick={onEnviarCocina}
          disabled={pendientesCocina === 0}
        >
          ENVIAR A COCINA ({pendientesCocina})
        </button>
        <button
          className={styles.btnPagar}
          onClick={onPagar}
          disabled={items.length === 0}
        >
          PAGAR
        </button>
        <button className={styles.btnGuardar} onClick={onGuardarYSalir}>
          Guardar y salir
        </button>
      </div>
    </aside>
  )
}
