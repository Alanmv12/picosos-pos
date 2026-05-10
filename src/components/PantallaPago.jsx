import { useState, useEffect } from 'react'
import { fmtMXN } from '../data/menu'
import styles from './PantallaPago.module.css'

// Billetes y monedas mexicanos disponibles
const BILLETES = [20, 50, 100, 200, 500, 1000]

export default function PantallaPago({ total, onCobrar, onCancelar }) {
  const [efectivoStr, setEfectivoStr] = useState('0')

  // Limpia el campo cada vez que se abre la pantalla
  useEffect(() => {
    setEfectivoStr('0')
  }, [total])

  const efectivo = parseFloat(efectivoStr) || 0
  const cambio = efectivo - total
  const puedecobrar = efectivo >= total && total > 0

  // Teclado numérico
  function presionarTecla(tecla) {
    setEfectivoStr((prev) => {
      if (tecla === '⌫') {
        return prev.length > 1 ? prev.slice(0, -1) : '0'
      }
      if (tecla === '.') {
        return prev.includes('.') ? prev : prev + '.'
      }
      if (prev === '0') return tecla
      // Evita más de 2 decimales
      const partes = prev.split('.')
      if (partes[1] !== undefined && partes[1].length >= 2) return prev
      return prev + tecla
    })
  }

  function usarBillete(monto) {
    setEfectivoStr(String(monto))
  }

  function usarExacto() {
    setEfectivoStr(String(total))
  }

  function handleCobrar() {
    onCobrar({ total, efectivo, cambio })
  }

  const NUMPAD = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫']

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>

        {/* Header */}
        <div className={styles.header}>
          <span className={styles.titulo}>PAGO EN EFECTIVO</span>
          <button className={styles.btnRegresar} onClick={onCancelar}>
            ← Regresar
          </button>
        </div>

        <div className={styles.body}>

          {/* Panel izquierdo: montos y billetes */}
          <div className={styles.izquierdo}>
            <div className={styles.montoSection}>
              <div className={styles.montoLabel}>Total a cobrar</div>
              <div className={styles.montoTotal}>{fmtMXN(total)}</div>
            </div>

            <div className={styles.montoSection}>
              <div className={styles.montoLabel}>Efectivo recibido</div>
              <div className={styles.montoEfectivo}>{fmtMXN(efectivo)}</div>
            </div>

            <div className={styles.montoSection}>
              <div className={styles.montoLabel}>Cambio</div>
              {efectivo === 0 ? (
                <div className={styles.montoCambio}>—</div>
              ) : cambio < 0 ? (
                <div className={`${styles.montoCambio} ${styles.falta}`}>
                  Faltan {fmtMXN(Math.abs(cambio))}
                </div>
              ) : (
                <div className={`${styles.montoCambio} ${styles.ok}`}>
                  {fmtMXN(cambio)}
                </div>
              )}
            </div>

            {/* Billetes rápidos */}
            <div className={styles.billetesSection}>
              <div className={styles.montoLabel}>Billetes rápidos</div>
              <div className={styles.billetes}>
                {BILLETES.map((b) => (
                  <button
                    key={b}
                    className={styles.billeteBtn}
                    onClick={() => usarBillete(b)}
                  >
                    ${b}
                  </button>
                ))}
                <button
                  className={`${styles.billeteBtn} ${styles.exacto}`}
                  onClick={usarExacto}
                >
                  Exacto
                </button>
              </div>
            </div>
          </div>

          {/* Panel derecho: display + teclado numérico */}
          <div className={styles.derecho}>
            <div className={styles.display}>
              {efectivo > 0 ? fmtMXN(efectivo) : '$ 0'}
            </div>

            <div className={styles.numpad}>
              {NUMPAD.map((tecla) => (
                <button
                  key={tecla}
                  className={`${styles.numBtn} ${tecla === '⌫' ? styles.del : ''}`}
                  onClick={() => presionarTecla(tecla)}
                >
                  {tecla}
                </button>
              ))}
            </div>

            <button
              className={styles.btnCobrar}
              disabled={!puedecobrar}
              onClick={handleCobrar}
            >
              COBRAR {puedecobrar && <span>{fmtMXN(efectivo)}</span>}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
