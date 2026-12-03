import { fmtMXN } from '../data/menu'
import styles from './PantallaMesas.module.css'

export default function PantallaMesas({
  mesas,
  onSeleccionar,
  turnoAbierto,
  onAbrirTurno,
  onCerrarTurno,
  onCocina,
  pendientesCocina = 0,
}) {
  return (
    <div className={styles.pantalla}>

      {/* Header */}
      <div className={styles.header}>
        <div className={styles.titulo}>
          🌶 <span>Picoso's</span> <em>Snack</em>
        </div>
        <div className={styles.subtitulo}>
          {turnoAbierto
            ? 'Turno abierto — selecciona una mesa'
            : 'Sin turno activo'}
        </div>
      </div>

      {/* Grid de mesas — siempre visible pero bloqueado sin turno */}
      <div className={`${styles.grid} ${!turnoAbierto ? styles.bloqueado : ''}`}>
        {mesas.map((mesa) => {
          const total = mesa.items.reduce((s, i) => s + i.precio * i.cantidad, 0)
          const tieneItems = mesa.items.length > 0
          const esParaLlevar = mesa.nombre === 'Para llevar'

          return (
            <button
              key={mesa.id}
              className={`
                ${styles.mesa}
                ${tieneItems ? styles.ocupada : styles.libre}
                ${esParaLlevar ? styles.paraLlevar : ''}
              `}
              onClick={() => turnoAbierto && onSeleccionar(mesa.id)}
              disabled={!turnoAbierto}
            >
              <div className={styles.estadoBadge}>
                {tieneItems ? '● Ocupada' : '○ Libre'}
              </div>
              <div className={styles.mesaNombre}>{mesa.nombre}</div>
              {tieneItems ? (
                <div className={styles.mesaInfo}>
                  <span className={styles.mesaTotal}>{fmtMXN(total)}</span>
                  <span className={styles.mesaItems}>
                    {mesa.items.reduce((s, i) => s + i.cantidad, 0)} productos
                  </span>
                </div>
              ) : (
                <div className={styles.mesaVacia}>Toca para abrir</div>
              )}
            </button>
          )
        })}
      </div>

      {/* Overlay de inicio de turno — aparece encima cuando no hay turno */}
      {!turnoAbierto && (
        <div className={styles.overlay}>
          <div className={styles.inicioModal}>
            <div className={styles.inicioIcon}>🌶</div>
            <div className={styles.inicioTitulo}>Picoso's Snack</div>
            <div className={styles.inicioSubtitulo}>
              Toca el botón para comenzar el turno
            </div>
            <button className={styles.btnIniciarGrande} onClick={onAbrirTurno}>
              ▶ Iniciar turno
            </button>
          </div>
        </div>
      )}

      {/* Botón cerrar turno — abajo a la derecha, solo visible con turno abierto */}
      {turnoAbierto && (
        <div className={styles.turnoBar}>
          <button className={styles.btnCocina} onClick={onCocina}>🍳 Cocina ({pendientesCocina})</button>
          <button className={styles.btnCerrarTurno} onClick={onCerrarTurno}>
            ⬛ Cerrar turno y descargar reporte
          </button>
        </div>
      )}

    </div>
  )
}
