export function swapMutation(chromosome, random = Math.random) {
  const result = [...chromosome]
  if (result.length < 2) return result
  const a = Math.floor(random() * result.length)
  let b = Math.floor(random() * result.length)
  while (b === a) b = Math.floor(random() * result.length)
  ;[result[a], result[b]] = [result[b], result[a]]
  return result
}
