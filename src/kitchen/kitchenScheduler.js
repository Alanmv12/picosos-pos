import { evaluateSequence } from '../algorithms/genetic/fitness.js'
import { runGeneticAlgorithm } from '../algorithms/genetic/geneticAlgorithm.js'
import { seedFromTasks } from '../algorithms/genetic/random.js'

function fifo(tasks) {
  return [...tasks].sort((a, b) => a.createdAt - b.createdAt).map((task) => task.id)
}
function spt(tasks) {
  return [...tasks].sort((a, b) => a.estimatedMinutes - b.estimatedMinutes || a.createdAt - b.createdAt).map((task) => task.id)
}

export function optimizeKitchenQueue(tasks, options = {}) {
  const pending = tasks.filter((task) => task.status === 'pending')
  const now = options.now ?? Date.now()
  const seed = options.seed ?? seedFromTasks(pending)
  if (!pending.length) return { sequence: [], method: 'GA', cost: 0, comparisons: [], seed, now }
  if (pending.length === 1) return { sequence: [pending[0].id], method: 'GA', cost: 0, comparisons: [], seed, now }

  const stableOptions = { ...options, now, seed }
  const ga = runGeneticAlgorithm(pending, stableOptions)
  const fifoSequence = fifo(pending)
  const sptSequence = spt(pending)
  const fifoCost = evaluateSequence(fifoSequence, pending, stableOptions)
  const sptCost = evaluateSequence(sptSequence, pending, stableOptions)
  const candidates = [
    { method: 'GA', sequence: ga.sequence, cost: ga.cost },
    { method: 'FIFO', sequence: fifoSequence, cost: fifoCost },
    { method: 'SPT', sequence: sptSequence, cost: sptCost },
  ]
  const best = candidates.reduce((a, b) => b.cost < a.cost ? b : a)
  return {
    sequence: best.sequence,
    method: best.method,
    cost: best.cost,
    generations: ga.generations,
    seed,
    now,
    comparisons: candidates.map(({ method, cost }) => ({ method, cost: Number(cost.toFixed(2)) })),
  }
}
