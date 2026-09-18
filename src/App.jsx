import { useState } from 'react'
import TopBar from './components/TopBar'
import Comanda from './components/Comanda'
import MenuPanel from './components/MenuPanel'
import PantallaPago from './components/PantallaPago'
import PantallaMesas from './components/PantallaMesas'
import { useMesas } from './hooks/useMesas'
import { useTurno } from './hooks/useTurno'
import styles from './App.module.css'

export default function App() {
  const {
    mesas,
    abrirMesa,
    agregarAMesa,
    reducirEnMesa,
    quitarDeMesa,
    guardarYSalir,
    cobrarMesa,
    cancelarMesa,
  } = useMesas()

  const { turnoAbierto, abrirTurno, registrarVenta, cerrarTurno } = useTurno()

  const [pantalla, setPantalla] = useState('mesas')
  const [mesaActivaId, setMesaActivaId] = useState(null)

  const mesaActiva = mesas.find((m) => m.id === mesaActivaId)
  const total = mesaActiva
    ? mesaActiva.items.reduce((s, i) => s + i.precio * i.cantidad, 0)
    : 0

  function handleSeleccionarMesa(id) {
    abrirMesa(id)
    setMesaActivaId(id)
    setPantalla('venta')
  }

  function handleGuardarYSalir() {
    guardarYSalir(mesaActivaId)
    setMesaActivaId(null)
    setPantalla('mesas')
  }

  function handleCancelar() {
    cancelarMesa(mesaActivaId)
  }

  function handlePagar() {
    if (mesaActiva && mesaActiva.items.length > 0) setPantalla('pago')
  }

  function handleCobrar({ cambio }) {
    // Registra la venta en el turno antes de limpiar la mesa
    registrarVenta(mesaActiva.items, mesaActiva.nombre, total)
    alert(`✅ ¡Cobrado!\nCambio: $${cambio.toFixed(2)}`)
    cobrarMesa(mesaActivaId)
    setMesaActivaId(null)
    setPantalla('mesas')
  }

  function handleCerrarTurno() {
    const confirm = window.confirm(
      '¿Cerrar el turno y descargar el reporte?\nEsto no se puede deshacer.'
    )
    if (confirm) cerrarTurno()
  }

  if (pantalla === 'mesas') {
    return (
      <PantallaMesas
        mesas={mesas}
        onSeleccionar={handleSeleccionarMesa}
        turnoAbierto={turnoAbierto}
        onAbrirTurno={abrirTurno}
        onCerrarTurno={handleCerrarTurno}
      />
    )
  }

  return (
    <div className={styles.app}>
      <TopBar
        mesaNombre={mesaActiva?.nombre}
        onRegresar={handleGuardarYSalir}
      />

      <div className={styles.contenido}>
        <Comanda
          items={mesaActiva?.items || []}
          onReducir={(id) => reducirEnMesa(mesaActivaId, id)}
          onQuitar={(id) => quitarDeMesa(mesaActivaId, id)}
          onLimpiar={handleCancelar}
          onGuardarYSalir={handleGuardarYSalir}
          total={total}
          onPagar={handlePagar}
        />

        <MenuPanel onAgregar={(prod) => agregarAMesa(mesaActivaId, prod)} />
      </div>

      {pantalla === 'pago' && (
        <PantallaPago
          total={total}
          onCobrar={handleCobrar}
          onCancelar={() => setPantalla('venta')}
        />
      )}
    </div>
  )
}
