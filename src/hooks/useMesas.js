import { useState, useCallback } from 'react'

const NOMBRES_MESAS = [
  'Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4',
  'Mesa 5', 'Mesa 6', 'Mesa 7', 'Mesa 8',
  'Para llevar',
]

function crearMesasIniciales() {
  return NOMBRES_MESAS.map((nombre, index) => ({
    id: index + 1,
    nombre,
    items: [],
    abierta: false,
  }))
}

// Lee las mesas de localStorage, si no hay nada crea las iniciales
function cargarMesas() {
  try {
    const guardadas = localStorage.getItem('picosos-mesas')
    if (guardadas) return JSON.parse(guardadas)
  } catch (e) {
    console.error('Error leyendo mesas:', e)
  }
  return crearMesasIniciales()
}

// Guarda las mesas en localStorage cada vez que cambian
function guardarMesas(mesas) {
  try {
    localStorage.setItem('picosos-mesas', JSON.stringify(mesas))
  } catch (e) {
    console.error('Error guardando mesas:', e)
  }
}

export function useMesas() {
  const [mesas, setMesas] = useState(cargarMesas)

  // Envuelve setMesas para que siempre guarde en localStorage
  function actualizarMesas(fn) {
    setMesas((prev) => {
      const nuevas = fn(prev)
      guardarMesas(nuevas)
      return nuevas
    })
  }

  const abrirMesa = useCallback((id) => {
    actualizarMesas((prev) =>
      prev.map((m) => (m.id === id ? { ...m, abierta: true } : m))
    )
  }, [])

  const agregarAMesa = useCallback((id, producto) => {
    actualizarMesas((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        const existe = m.items.find((i) => i.id === producto.id && i.nombre === producto.nombre)
        if (existe) {
          return {
            ...m,
            items: m.items.map((i) =>
              i.id === producto.id && i.nombre === producto.nombre
                ? { ...i, cantidad: i.cantidad + 1 }
                : i
            ),
          }
        }
        return { ...m, items: [...m.items, { ...producto, cantidad: 1 }] }
      })
    )
  }, [])

  const reducirEnMesa = useCallback((id, productoId) => {
    actualizarMesas((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        const item = m.items.find((i) => i.id === productoId)
        if (!item) return m
        if (item.cantidad <= 1) {
          return { ...m, items: m.items.filter((i) => i.id !== productoId) }
        }
        return {
          ...m,
          items: m.items.map((i) =>
            i.id === productoId ? { ...i, cantidad: i.cantidad - 1 } : i
          ),
        }
      })
    )
  }, [])

  const quitarDeMesa = useCallback((id, productoId) => {
    actualizarMesas((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, items: m.items.filter((i) => i.id !== productoId) }
          : m
      )
    )
  }, [])

  const guardarYSalir = useCallback((id) => {
    actualizarMesas((prev) =>
      prev.map((m) => {
        if (m.id !== id) return m
        return { ...m, abierta: m.items.length > 0 }
      })
    )
  }, [])

  const cobrarMesa = useCallback((id) => {
    actualizarMesas((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, items: [], abierta: false } : m
      )
    )
  }, [])

  const cancelarMesa = useCallback((id) => {
    actualizarMesas((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, items: [], abierta: false } : m
      )
    )
  }, [])

  return {
    mesas,
    abrirMesa,
    agregarAMesa,
    reducirEnMesa,
    quitarDeMesa,
    guardarYSalir,
    cobrarMesa,
    cancelarMesa,
  }
}