import { useState, useEffect } from 'react'
import styles from './TopBar.module.css'

// mesaNombre — nombre de la mesa activa, ej "Mesa 3". Si es null muestra solo el logo.
// onRegresar  — función para volver a la pantalla de mesas. Si es null no muestra el botón.
export default function TopBar({ mesaNombre = null, onRegresar = null }) {
  const [hora, setHora] = useState('')

  useEffect(() => {
    const tick = () => {
      setHora(
        new Date().toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      )
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className={styles.bar}>
      <div className={styles.izquierda}>
        {/* Logo siempre visible */}
        <div className={styles.logo}>
          🌶 <span>Picoso's</span> <em>Snack</em>
        </div>

        {/* Si hay mesa activa, muestra su nombre */}
        {mesaNombre && (
          <div className={styles.mesaActiva}>
            <span className={styles.separador}>›</span>
            <span className={styles.mesaNombre}>{mesaNombre}</span>
          </div>
        )}
      </div>

      <div className={styles.right}>
        <span className={styles.hora}>{hora}</span>
        {/* Botón para regresar a mesas, solo visible dentro de una mesa */}
        {onRegresar && (
          <button className={styles.btnRegresar} onClick={onRegresar}>
            ← Mesas
          </button>
        )}
      </div>
    </header>
  )
}
