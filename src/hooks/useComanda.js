import { useState, useCallback } from 'react'

/**
 * Hook que maneja el estado de la comanda (carrito de pedidos).
 * Toda la lógica de agregar / quitar / limpiar vive aquí,
 * separada de la UI para mantener el código ordenado.
 */
export function useComanda() {
  const [items, setItems] = useState([])

  // Agrega un producto. Si ya existe, incrementa cantidad.
  const agregar = useCallback((producto) => {
    setItems((prev) => {
      const existe = prev.find((i) => i.id === producto.id)
      if (existe) {
        return prev.map((i) =>
          i.id === producto.id ? { ...i, cantidad: i.cantidad + 1 } : i
        )
      }
      return [...prev, { ...producto, cantidad: 1 }]
    })
  }, [])

  // Reduce cantidad en 1. Si llega a 0, quita el item.
  const reducir = useCallback((id) => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id)
      if (!item) return prev
      if (item.cantidad <= 1) return prev.filter((i) => i.id !== id)
      return prev.map((i) =>
        i.id === id ? { ...i, cantidad: i.cantidad - 1 } : i
      )
    })
  }, [])

  // Quita un producto completamente sin importar la cantidad
  const quitar = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }, [])

  // Limpia toda la comanda
  const limpiar = useCallback(() => setItems([]), [])

  // Totales calculados
  const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0)
  const total = subtotal // aquí después puedes agregar IVA si lo necesitas

  return { items, agregar, reducir, quitar, limpiar, subtotal, total }
}
