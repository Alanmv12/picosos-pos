const LEARNING_RATE = 0.25

export function updateEstimate(current, observedMinutes, sampleCount = 0) {
  const observed = Math.max(1, Number(observedMinutes) || 1)
  if (!current || sampleCount === 0) return observed
  return LEARNING_RATE * observed + (1 - LEARNING_RATE) * current
}

export function estimateForProduct(product, estimates = {}) {
  const learned = estimates[product.id]?.minutes
  return Math.max(1, Number(learned ?? product.tiempoPreparacion ?? 8))
}
