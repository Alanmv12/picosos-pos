import { useState } from 'react'
import TopBar from './components/TopBar'
import Comanda from './components/Comanda'
import MenuPanel from './components/MenuPanel'
import PantallaPago from './components/PantallaPago'
import { useComanda } from './hooks/useComanda'
import styles from './App.module.css'

export default function App() {
  const { items, agregar, reducir, quitar, limpiar, total } = useComanda()
  const [pantalla, setPantalla] = useState('venta') // 'venta' | 'pago'

  function handlePagar() {
    if (items.length > 0) setPantalla('pago')
  }

  function handleCobrar({ cambio }) {
    // Aquí en etapas futuras puedes guardar la venta en historial
    alert(`✅ ¡Cobrado!\nCambio: $${cambio.toFixed(2)}`)
    limpiar()
    setPantalla('venta')
  }

  return (
    <div className={styles.app}>
      <TopBar />

      <div className={styles.contenido}>
        <Comanda
          items={items}
          onReducir={reducir}
          onQuitar={quitar}
          onLimpiar={limpiar}
          total={total}
          onPagar={handlePagar}
        />

        <MenuPanel onAgregar={agregar} />
      </div>

      {/* Pantalla de pago como overlay */}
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
