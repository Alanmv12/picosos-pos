import { evaluateSequence } from './fitness.js'
import { tournamentSelection } from './selection.js'
import { orderCrossover } from './crossover.js'
import { swapMutation } from './mutation.js'
import { createInitialPopulation } from './population.js'
import { createSeededRandom } from './random.js'

const DEFAULTS = {
  populationSize: 60,
  generations: 100,
  crossoverRate: 0.85,
  mutationRate: 0.15,
  eliteCount: 2,
  tournamentSize: 3,
  patience: 20,
}

export function runGeneticAlgorithm(tasks, options = {}) {
  const now = options.now ?? Date.now()
  if (tasks.length < 2) {
    return { sequence: tasks.map((task) => task.id), cost: 0, generations: 0, seed: options.seed ?? 1 }
  }
  const config = { ...DEFAULTS, ...options }
  const random = options.random || createSeededRandom(config.seed ?? 1)
  let population = createInitialPopulation(tasks, config.populationSize, { random, now })
  let bestSequence = [...population[0]]
  let bestCost = Infinity
  let staleGenerations = 0
  let generation = 0

  for (; generation < config.generations; generation += 1) {
    const costs = population.map((chromosome) => evaluateSequence(chromosome, tasks, { ...options, now }))
    const ranked = population.map((chromosome, index) => ({ chromosome, cost: costs[index] }))
      .sort((a, b) => a.cost - b.cost)
    if (ranked[0].cost + 1e-9 < bestCost) {
      bestCost = ranked[0].cost
      bestSequence = [...ranked[0].chromosome]
      staleGenerations = 0
    } else staleGenerations += 1
    if (staleGenerations >= config.patience) break

    const next = ranked.slice(0, config.eliteCount).map((item) => [...item.chromosome])
    while (next.length < config.populationSize) {
      const parentA = tournamentSelection(population, costs, config.tournamentSize, random)
      const parentB = tournamentSelection(population, costs, config.tournamentSize, random)
      let children = random() < config.crossoverRate
        ? orderCrossover(parentA, parentB, random)
        : [[...parentA], [...parentB]]
      children = children.map((child) => random() < config.mutationRate ? swapMutation(child, random) : child)
      for (const child of children) {
        if (next.length < config.populationSize) next.push(child)
      }
    }
    population = next
  }

  return { sequence: bestSequence, cost: bestCost, generations: generation, seed: config.seed ?? 1 }
}
