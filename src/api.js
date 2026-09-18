// URL base de la API en XAMPP
const BASE = 'http://localhost/picosos-api'

// Abre un turno en la base de datos y devuelve el id
export async function apiAbrirTurno() {
  const res = await fetch(`${BASE}/turnos.php?action=abrir`, {
    method: 'POST',
  })
  return res.json()
}

// Cierra el turno en la base de datos
export async function apiCerrarTurno(id_turno, total_turno, total_ventas) {
  const res = await fetch(`${BASE}/turnos.php?action=cerrar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_turno, total_turno, total_ventas }),
  })
  return res.json()
}

// Guarda una venta completa con su detalle
export async function apiRegistrarVenta(id_turno, mesa, total, items) {
  const res = await fetch(`${BASE}/ventas.php`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_turno, mesa, total, items }),
  })
  return res.json()
}