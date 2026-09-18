import { useState } from 'react'
import styles from './PopupSalsa.module.css'

const SALSAS = [
  { nombre: "Picoso's Special", emoji: '🔥🔥🔥🔥🔥' },
  { nombre: 'BBQ Hot',          emoji: '🔥🔥🔥🔥' },
  { nombre: 'Mango Habanero',   emoji: '🔥🔥🔥' },
  { nombre: 'Búfalo',           emoji: '🔥🔥' },
  { nombre: 'Parmesano',        emoji: '🔥' },
  { nombre: 'BBQ',              emoji: '' },
  { nombre: 'Pimienta Limón',   emoji: '' },
  { nombre: 'Natural',   emoji: '' },
]

export default function PopupSalsa({ producto, onConfirmar, onCancelar }) {
  const maxSalsas = producto.maxSalsas || 1
  const [seleccionadas, setSeleccionadas] = useState([])

  function toggleSalsa(nombre) {
    setSeleccionadas((prev) => {
      if (prev.includes(nombre)) return prev.filter((s) => s !== nombre)
      if (prev.length >= maxSalsas) return prev
      return [...prev, nombre]
    })
  }

  function handleConfirmar() {
    const nombreConSalsa =
      seleccionadas.length > 0
        ? `${producto.nombre} (${seleccionadas.join(', ')})`
        : producto.nombre
    onConfirmar({ ...producto, nombre: nombreConSalsa })
  }

  const restantes = maxSalsas - seleccionadas.length

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        <div className={styles.header}>
          <div className={styles.titulo}>{producto.nombre}</div>
          <div className={styles.subtitulo}>
            {restantes > 0
              ? `Puedes elegir hasta ${restantes} salsa${restantes > 1 ? 's' : ''} más`
              : '✓ Máximo de salsas alcanzado'}
            <span className={styles.contador}> · {seleccionadas.length}/{maxSalsas}</span>
          </div>
        </div>

        <div className={styles.salsas}>
          {SALSAS.map(({ nombre, emoji }) => {
            const activa = seleccionadas.includes(nombre)
            const bloqueada = !activa && seleccionadas.length >= maxSalsas
            return (
              <button
                key={nombre}
                className={`${styles.salsaBtn} ${activa ? styles.activa : ''} ${bloqueada ? styles.bloqueada : ''}`}
                onClick={() => toggleSalsa(nombre)}
                disabled={bloqueada}
              >
                <span>{nombre}</span>
                <span className={styles.emoji}>
                  {activa ? '✓' : emoji}
                </span>
              </button>
            )
          })}
        </div>

        <div className={styles.acciones}>
          <button className={styles.btnCancelar} onClick={onCancelar}>
            Cancelar
          </button>
          <button className={styles.btnAgregar} onClick={handleConfirmar}>
            {seleccionadas.length === 0 ? 'Agregar sin salsa' : 'Agregar a comanda'}
          </button>
        </div>

      </div>
    </div>
  )
}