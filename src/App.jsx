import { useState } from 'react'
import TopBar from './components/TopBar'
import Comanda from './components/Comanda'
import MenuPanel from './components/MenuPanel'
import PantallaPago from './components/PantallaPago'
import PantallaMesas from './components/PantallaMesas'
import PantallaCocina from './components/kitchen/PantallaCocina'
import { useMesas } from './hooks/useMesas'
import { useTurno } from './hooks/useTurno'
import { useCocina } from './hooks/useCocina'
import styles from './App.module.css'

export default function App() {
  const {
    mesas, abrirMesa, agregarAMesa, reducirEnMesa, quitarDeMesa,
    marcarEnviados, guardarYSalir, cobrarMesa, cancelarMesa,
  } = useMesas()
  const { turnoAbierto, abrirTurno, registrarVenta, cerrarTurno } = useTurno()
  const cocina = useCocina()
  const [pantalla, setPantalla] = useState('mesas')
  const [mesaActivaId, setMesaActivaId] = useState(null)

  const mesaActiva = mesas.find((mesa) => mesa.id === mesaActivaId)
  const total = mesaActiva ? mesaActiva.items.reduce((sum, item) => sum + item.precio * item.cantidad, 0) : 0
  const pendientesCocina = cocina.pendingTasks.length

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
  function handleEnviarCocina() {
    if (!mesaActiva) return
    const nuevas = cocina.sendOrder(mesaActiva, mesaActiva.items)
    if (!nuevas) return
    const lineIds = mesaActiva.items
      .filter((item) => item.cantidad > (item.enviadoCocina || 0))
      .map((item) => item.lineId)
    marcarEnviados(mesaActivaId, lineIds)
    window.alert(`${nuevas} producto(s) enviado(s) a cocina.`)
  }
  function handleCobrar({ cambio }) {
    registrarVenta(mesaActiva.items, mesaActiva.nombre, total)
    alert(`✅ ¡Cobrado!\nCambio: $${cambio.toFixed(2)}`)
    cobrarMesa(mesaActivaId)
    setMesaActivaId(null)
    setPantalla('mesas')
  }

  function handleExportarCola() {
    const exportedAt = Date.now()
    const snapshot = {
      exportedAt,
      now: exportedAt,
      description: 'Cola exportada desde Picoso POS para diagnóstico en consola.',
      tasks: cocina.tasks,
    }
    const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `picosos-cola-${new Date().toISOString().replace(/[:.]/g, '-')}.json`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  function handleCerrarTurno() {
    if (cocina.pendingTasks.length > 0 || cocina.activeTask) {
      window.alert('No puedes cerrar el turno mientras haya preparaciones pendientes o en curso. Revisa la pantalla de Cocina.')
      return
    }
    const confirmed = window.confirm('¿Cerrar el turno y descargar el reporte?\nEsto no se puede deshacer.')
    if (confirmed) cerrarTurno()
  }

  if (pantalla === 'cocina') {
    return (
      <PantallaCocina
        tasks={cocina.visibleTasks}
        pendingTasks={cocina.pendingTasks}
        completedTasks={cocina.completedTasks}
        activeTask={cocina.activeTask}
        recommendation={cocina.recommendation}
        ready={cocina.ready}
        decisions={cocina.decisions}
        onOptimize={cocina.optimize}
        onExport={handleExportarCola}
        onStart={cocina.startTask}
        onComplete={cocina.completeTask}
        onCancel={cocina.cancelTask}
        onBack={() => setPantalla('mesas')}
      />
    )
  }

  if (pantalla === 'mesas') {
    return (
      <PantallaMesas
        mesas={mesas}
        onSeleccionar={handleSeleccionarMesa}
        turnoAbierto={turnoAbierto}
        onAbrirTurno={abrirTurno}
        onCerrarTurno={handleCerrarTurno}
        onCocina={() => setPantalla('cocina')}
        pendientesCocina={pendientesCocina}
      />
    )
  }

  return (
    <div className={styles.app}>
      <TopBar mesaNombre={mesaActiva?.nombre} onRegresar={handleGuardarYSalir} />
      <div className={styles.contenido}>
        <Comanda
          items={mesaActiva?.items || []}
          onReducir={(lineId) => reducirEnMesa(mesaActivaId, lineId)}
          onQuitar={(lineId) => quitarDeMesa(mesaActivaId, lineId)}
          onLimpiar={() => cancelarMesa(mesaActivaId)}
          onGuardarYSalir={handleGuardarYSalir}
          total={total}
          onPagar={() => mesaActiva?.items.length > 0 && setPantalla('pago')}
          onEnviarCocina={handleEnviarCocina}
        />
        <MenuPanel onAgregar={(product) => agregarAMesa(mesaActivaId, product)} />
      </div>
      {pantalla === 'pago' && (
        <PantallaPago total={total} onCobrar={handleCobrar} onCancelar={() => setPantalla('venta')} />
      )}
    </div>
  )
}
