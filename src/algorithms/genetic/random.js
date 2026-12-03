/** PRNG reproducible (Mulberry32). La misma semilla genera la misma secuencia. */
export function createSeededRandom(seed = 1) {
  let state = Number(seed) >>> 0
  return function random() {
    state += 0x6D2B79F5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

export function seedFromTasks(tasks) {
  const source = [...tasks]
    .sort((a, b) => String(a.id).localeCompare(String(b.id)))
    .map((task) => `${task.id}:${task.createdAt}:${task.estimatedMinutes}:${task.orderId}`)
    .join('|')
  let hash = 2166136261
  for (let i = 0; i < source.length; i += 1) {
    hash ^= source.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}
