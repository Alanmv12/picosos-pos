// API del POS. Si VITE_API_BASE_URL está vacío, el sistema trabaja en modo local.
const BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

async function request(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error(`API respondió ${response.status}`)
  return response.json()
}

export async function apiAbrirTurno() {
  if (!BASE) return { id: null, local: true }
  return request(`${BASE}/turnos.php?action=abrir`, { method: 'POST' })
}

export async function apiCerrarTurno(id_turno, total_turno, total_ventas) {
  if (!BASE || !id_turno) return { local: true }
  return request(`${BASE}/turnos.php?action=cerrar`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_turno, total_turno, total_ventas }),
  })
}

export async function apiRegistrarVenta(id_turno, mesa, total, items) {
  if (!BASE || !id_turno) return { local: true }
  return request(`${BASE}/ventas.php`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id_turno, mesa, total, items }),
  })
}
