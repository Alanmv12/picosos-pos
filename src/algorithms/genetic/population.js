export function createInitialPopulation(tasks, size = 60, options = {}) {
  const random = options.random || Math.random
  const now = options.now ?? Date.now()
  const ids = tasks.map((task) => task.id)
  if (!ids.length) return []
  const fifo = [...tasks].sort((a, b) => a.createdAt - b.createdAt).map((task) => task.id)
  const spt = [...tasks].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes || a.createdAt - b.createdAt).map((task) => task.id)
  const priority = [...tasks].sort((a, b) => {
    const ageA = now - a.createdAt
    const ageB = now - b.createdAt
    const scoreA = Number(a.estimatedMinutes) - ageA / 600_000
    const scoreB = Number(b.estimatedMinutes) - ageB / 600_000
    return scoreA - scoreB
  }).map((task) => task.id)
  const population = [fifo, spt, priority].slice(0, size)
  while (population.length < size) {
    const shuffled = [...ids]
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1))
      ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
    }
    population.push(shuffled)
  }
  return population
}
