/** Order Crossover (OX): conserva un segmento y completa el orden sin duplicados. */
export function orderCrossover(parentA, parentB, random = Math.random) {
  const length = parentA.length
  if (length < 2) return [[...parentA], [...parentB]]
  const left = Math.floor(random() * length)
  const right = left + 1 + Math.floor(random() * (length - left))

  function makeChild(first, second) {
    const child = Array(length).fill(null)
    const segment = first.slice(left, right)
    for (let i = left; i < right; i += 1) child[i] = first[i]
    const remaining = second.filter((gene) => !segment.includes(gene))
    let cursor = right % length
    for (const gene of remaining) {
      while (child[cursor] !== null) cursor = (cursor + 1) % length
      child[cursor] = gene
      cursor = (cursor + 1) % length
    }
    return child
  }
  return [makeChild(parentA, parentB), makeChild(parentB, parentA)]
}
