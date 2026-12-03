/** Desglose del costo de una secuencia. Menor costo = mejor secuencia. */
export function evaluateSequenceDetailed(sequence, tasks, options = {}) {
  const now = options.now ?? Date.now()
  const alpha = options.alpha ?? 1
  const beta = options.beta ?? 2
  const taskById = new Map(tasks.map((task) => [task.id, task]))
  const completionByOrder = new Map()
  let clock = now
  let weightedFlowTime = 0
  let lateness = 0

  for (const taskId of sequence) {
    const task = taskById.get(taskId)
    if (!task) continue
    const releaseAt = Number(task.createdAt) || now
    clock = Math.max(clock, releaseAt)
    clock += Math.max(1, Number(task.estimatedMinutes) || 1) * 60_000
    const ageWeight = 1 + Math.min(2, Math.max(0, now - releaseAt) / 600_000)
    weightedFlowTime += ageWeight * Math.max(0, clock - releaseAt) / 60_000

    const current = completionByOrder.get(task.orderId) ?? { completion: now, dueAt: task.dueAt ?? null }
    current.completion = Math.max(current.completion, clock)
    if (task.dueAt) current.dueAt = task.dueAt
    completionByOrder.set(task.orderId, current)
  }

  for (const order of completionByOrder.values()) {
    if (order.dueAt) lateness += Math.max(0, order.completion - Number(order.dueAt)) / 60_000
  }

  const waitingCost = alpha * weightedFlowTime
  const latenessCost = beta * lateness
  return {
    cost: waitingCost + latenessCost,
    weightedFlowTime,
    lateness,
    waitingCost,
    latenessCost,
    alpha,
    beta,
    now,
  }
}

export function evaluateSequence(sequence, tasks, options = {}) {
  return evaluateSequenceDetailed(sequence, tasks, options).cost
}
