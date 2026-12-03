const TASKS_KEY = 'picosos-kitchen-tasks-v1'
const ESTIMATES_KEY = 'picosos-kitchen-estimates-v1'
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const REMOTE_ENABLED = import.meta.env.VITE_KITCHEN_API_ENABLED === 'true' && Boolean(API_BASE)

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch (error) {
    console.error(`No se pudo leer ${key}:`, error)
    return fallback
  }
}

async function remoteRequest(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  })
  if (!response.ok) throw new Error(`API de cocina respondió ${response.status}`)
  return response.status === 204 ? null : response.json()
}

export const kitchenRepository = {
  async listTasks() {
    if (REMOTE_ENABLED) return remoteRequest('/kitchen/tasks')
    return readJson(TASKS_KEY, [])
  },
  async saveTasks(tasks) {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
    if (REMOTE_ENABLED) await remoteRequest('/kitchen/tasks/sync', { method: 'PUT', body: JSON.stringify({ tasks }) })
    return tasks
  },
  async listEstimates() {
    if (REMOTE_ENABLED) return remoteRequest('/kitchen/estimates')
    return readJson(ESTIMATES_KEY, {})
  },
  async saveEstimates(estimates) {
    localStorage.setItem(ESTIMATES_KEY, JSON.stringify(estimates))
    if (REMOTE_ENABLED) await remoteRequest('/kitchen/estimates', { method: 'PUT', body: JSON.stringify({ estimates }) })
    return estimates
  },
}

// Adaptador local-first. El backend debe implementar los endpoints documentados
// en docs/BASE-DE-DATOS.md antes de activar VITE_KITCHEN_API_ENABLED.
