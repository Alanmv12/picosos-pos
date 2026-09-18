import { useState, useCallback, useRef } from 'react'
import * as XLSX from 'xlsx'
import { apiAbrirTurno, apiCerrarTurno, apiRegistrarVenta } from '../api'

const KEY_TURNO = 'picosos-turno'

function cargarTurno() {
  try {
    const guardado = localStorage.getItem(KEY_TURNO)
    if (guardado) return JSON.parse(guardado)
  } catch (e) {}
  return null
}

function guardarTurno(turno) {
  try {
    if (turno === null) {
      localStorage.removeItem(KEY_TURNO)
    } else {
      localStorage.setItem(KEY_TURNO, JSON.stringify(turno))
    }
  } catch (e) {}
}

export function useTurno() {
  const [turno, setTurno] = useState(cargarTurno)
  // useRef guarda siempre el valor actual del turno sin problemas de estado
  const turnoRef = useRef(turno)

  function actualizarTurno(nuevo) {
    turnoRef.current = nuevo
    guardarTurno(nuevo)
    setTurno(nuevo)
  }

  const abrirTurno = useCallback(async () => {
    try {
      const res = await apiAbrirTurno()
      const nuevo = {
        id: res.id,
        inicio: new Date().toISOString(),
        ventas: [],
      }
      actualizarTurno(nuevo)
    } catch (e) {
      console.error('Error abriendo turno en BD:', e)
      const nuevo = {
        id: null,
        inicio: new Date().toISOString(),
        ventas: [],
      }
      actualizarTurno(nuevo)
    }
  }, [])

  const registrarVenta = useCallback(async (items, mesa, total) => {
    const turnoActual = turnoRef.current
    if (!turnoActual) return

    const nueva = { hora: new Date().toISOString(), items, mesa, total }
    const actualizado = { ...turnoActual, ventas: [...turnoActual.ventas, nueva] }
    actualizarTurno(actualizado)

    try {
      if (turnoActual.id) {
        await apiRegistrarVenta(turnoActual.id, mesa, total, items)
      }
    } catch (e) {
      console.error('Error guardando venta en BD:', e)
    }
  }, [])

  const cerrarTurno = useCallback(async () => {
    const turnoActual = turnoRef.current
    if (!turnoActual) return

    const totalTurno = turnoActual.ventas.reduce((s, v) => s + v.total, 0)

    try {
      if (turnoActual.id) {
        await apiCerrarTurno(turnoActual.id, totalTurno, turnoActual.ventas.length)
      }
    } catch (e) {
      console.error('Error cerrando turno en BD:', e)
    }

    generarExcel(turnoActual)
    actualizarTurno(null)
  }, [])

  return { turno, turnoAbierto: turno !== null, abrirTurno, registrarVenta, cerrarTurno }
}

// ── Excel con diseño ──────────────────────────────────────────────────────
function generarExcel(turno) {
  const resumen = {}
  turno.ventas.forEach((venta) => {
    venta.items.forEach((item) => {
      if (!resumen[item.nombre]) resumen[item.nombre] = { cantidad: 0, total: 0, precio: item.precio }
      resumen[item.nombre].cantidad += item.cantidad
      resumen[item.nombre].total += item.precio * item.cantidad
    })
  })

  const totalDia = Object.values(resumen).reduce((s, r) => s + r.total, 0)
  const inicio = new Date(turno.inicio)
  const fin = new Date()
  const fecha = inicio.toLocaleDateString('es-MX')

  const wb = XLSX.utils.book_new()
  const ws = {}
  let row = 1

  function cell(r, c, v, style) {
    const ref = XLSX.utils.encode_cell({ r: r - 1, c })
    ws[ref] = { v, t: typeof v === 'number' ? 'n' : 's', s: style || {} }
  }

  function merge(r1, c1, r2, c2) {
    if (!ws['!merges']) ws['!merges'] = []
    ws['!merges'].push({ s: { r: r1 - 1, c: c1 }, e: { r: r2 - 1, c: c2 } })
  }

  const sTitulo = { font: { bold: true, sz: 18, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: 'C47C10' } }, alignment: { horizontal: 'center' } }
  const sSubtitulo = { font: { sz: 11, color: { rgb: '888880' } }, fill: { fgColor: { rgb: '1C1C1C' } }, alignment: { horizontal: 'center' } }
  const sHeader = { font: { bold: true, sz: 12, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: 'E8A020' } }, alignment: { horizontal: 'center' } }
  const sFilaClara = { font: { sz: 11 }, fill: { fgColor: { rgb: 'F5F5F5' } } }
  const sFilaOscura = { font: { sz: 11 }, fill: { fgColor: { rgb: 'EEEEEE' } } }
  const sFilaNumClara = { font: { sz: 11 }, fill: { fgColor: { rgb: 'F5F5F5' } }, alignment: { horizontal: 'right' } }
  const sFilaNumOscura = { font: { sz: 11 }, fill: { fgColor: { rgb: 'EEEEEE' } }, alignment: { horizontal: 'right' } }
  const sTotal = { font: { bold: true, sz: 13, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: '4CAF50' } }, alignment: { horizontal: 'right' } }
  const sTotalLabel = { font: { bold: true, sz: 13, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: '4CAF50' } } }
  const sVacio = { fill: { fgColor: { rgb: '1C1C1C' } } }

  cell(row, 0, '🌶 PICOSOS SNACK — REPORTE DE TURNO', sTitulo)
  merge(row, 0, row, 3)
  row++

  cell(row, 0, `Fecha: ${fecha}   |   Turno: ${fmtHora(inicio)} - ${fmtHora(fin)}   |   Ventas: ${turno.ventas.length}`, sSubtitulo)
  merge(row, 0, row, 3)
  row++

  cell(row, 0, '', sVacio); merge(row, 0, row, 3); row++

  cell(row, 0, 'PRODUCTO', sHeader)
  cell(row, 1, 'CANTIDAD', sHeader)
  cell(row, 2, 'PRECIO UNIT.', sHeader)
  cell(row, 3, 'TOTAL', sHeader)
  row++

  const productos = Object.entries(resumen).sort((a, b) => b[1].total - a[1].total)
  productos.forEach(([nombre, datos], i) => {
    const clara = i % 2 === 0
    cell(row, 0, nombre, clara ? sFilaClara : sFilaOscura)
    cell(row, 1, datos.cantidad, { ...(clara ? sFilaNumClara : sFilaNumOscura), alignment: { horizontal: 'center' } })
    cell(row, 2, `$${datos.precio.toFixed(2)}`, clara ? sFilaNumClara : sFilaNumOscura)
    cell(row, 3, `$${datos.total.toFixed(2)}`, clara ? sFilaNumClara : sFilaNumOscura)
    row++
  })

  cell(row, 0, '', sVacio); merge(row, 0, row, 3); row++

  cell(row, 0, 'TOTAL DEL TURNO', sTotalLabel)
  merge(row, 0, row, 2)
  cell(row, 3, `$${totalDia.toFixed(2)}`, sTotal)
  row++

  ws['!cols'] = [{ wch: 35 }, { wch: 12 }, { wch: 14 }, { wch: 14 }]
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: row - 1, c: 3 } })

  XLSX.utils.book_append_sheet(wb, ws, 'Reporte')
  XLSX.writeFile(wb, `picosos-reporte-${fecha.replace(/\//g, '-')}.xlsx`)
}

function fmtHora(date) {
  return date.toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })
}