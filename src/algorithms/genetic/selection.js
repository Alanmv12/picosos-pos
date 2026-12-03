export function tournamentSelection(population, fitnesses, tournamentSize = 3, random = Math.random) {
  let bestIndex = Math.floor(random() * population.length)
  for (let i = 1; i < Math.min(tournamentSize, population.length); i += 1) {
    const candidate = Math.floor(random() * population.length)
    if (fitnesses[candidate] < fitnesses[bestIndex]) bestIndex = candidate
  }
  return [...population[bestIndex]]
}
