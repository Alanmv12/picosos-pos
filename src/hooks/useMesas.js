import { useState, useCallback } from 'react'

const NOMBRES_MESAS = ['Mesa 1', 'Mesa 2', 'Mesa 3', 'Mesa 4', 'Mesa 5', 'Mesa 6', 'Mesa 7', 'Mesa 8', 'Para llevar']

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `line-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function crearMesasIniciales() {
  return NOMBRES_MESAS.map((nombre, index) => ({ id: index + 1, nombre, items: [], abierta: false }))
}

function cargarMesas() {
  try {
    const guardadas = localStorage.getItem('picosos-mesas')
    if (guardadas) return JSON.parse(guardadas).map((mesa) => ({
      ...mesa,
      items: (mesa.items || []).map((item) => ({
        ...item,
        lineId: item.lineId || makeId(),
        enviadoCocina: Number(item.enviadoCocina || 0),
      })),
    }))
  } catch (error) { console.error('Error leyendo mesas:', error) }
  return crearMesasIniciales()
}

function guardarMesas(mesas) {
  try { localStorage.setItem('picosos-mesas', JSON.stringify(mesas)) }
  catch (error) { console.error('Error guardando mesas:', error) }
}

export function useMesas() {
  const [mesas, setMesas] = useState(cargarMesas)

  function actualizarMesas(fn) {
    setMesas((prev) => {
      const nuevas = fn(prev)
      guardarMesas(nuevas)
      return nuevas
    })
  }

  const abrirMesa = useCallback((id) => actualizarMesas((prev) => prev.map((m) => m.id === id ? { ...m, abierta: true } : m)), [])

  const agregarAMesa = useCallback((id, producto) => actualizarMesas((prev) => prev.map((m) => {
    if (m.id !== id) return m
    const existe = m.items.find((i) => i.id === producto.id && i.nombre === producto.nombre)
    if (existe) return { ...m, items: m.items.map((i) => i.lineId === existe.lineId ? { ...i, cantidad: i.cantidad + 1 } : i) }
    return { ...m, items: [...m.items, { ...producto, lineId: makeId(), enviadoCocina: 0, cantidad: 1 }] }
  })), [])

  const reducirEnMesa = useCallback((id, lineId) => actualizarMesas((prev) => prev.map((m) => {
    if (m.id !== id) return m
    const item = m.items.find((i) => i.lineId === lineId)
    if (!item || item.cantidad <= item.enviadoCocina) return m
    if (item.cantidad === 1) return { ...m, items: m.items.filter((i) => i.lineId !== lineId) }
    return { ...m, items: m.items.map((i) => i.lineId === lineId ? { ...i, cantidad: i.cantidad - 1 } : i) }
  })), [])

  const quitarDeMesa = useCallback((id, lineId) => actualizarMesas((prev) => prev.map((m) => {
    if (m.id !== id) return m
    return { ...m, items: m.items.flatMap((item) => {
      if (item.lineId !== lineId) return [item]
      return item.enviadoCocina > 0 ? [{ ...item, cantidad: item.enviadoCocina }] : []
    }) }
  })), [])

  const marcarEnviados = useCallback((id, lineIds) => actualizarMesas((prev) => prev.map((m) => m.id !== id ? m : {
    ...m, items: m.items.map((item) => lineIds.includes(item.lineId)
      ? { ...item, enviadoCocina: item.cantidad }
      : item),
  })), [])

  const guardarYSalir = useCallback((id) => actualizarMesas((prev) => prev.map((m) => m.id === id ? { ...m, abierta: m.items.length > 0 } : m)), [])
  const cobrarMesa = useCallback((id) => actualizarMesas((prev) => prev.map((m) => m.id === id ? { ...m, items: [], abierta: false } : m)), [])
  const cancelarMesa = useCallback((id) => actualizarMesas((prev) => prev.map((m) => m.id !== id ? m : {
    ...m, items: m.items.filter((item) => item.enviadoCocina > 0).map((item) => ({ ...item, cantidad: item.enviadoCocina })), abierta: false,
  })), [])

  return { mesas, abrirMesa, agregarAMesa, reducirEnMesa, quitarDeMesa, marcarEnviados, guardarYSalir, cobrarMesa, cancelarMesa }
}
