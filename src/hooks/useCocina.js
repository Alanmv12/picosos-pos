import { useCallback, useEffect, useRef, useState } from 'react'
import { kitchenRepository } from '../kitchen/kitchenRepository'
import { estimateForProduct, updateEstimate } from '../kitchen/kitchenEstimator'
import { optimizeKitchenQueue } from '../kitchen/kitchenScheduler'
import { seedFromTasks } from '../algorithms/genetic/random'

function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `task-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function useCocina() {
  const optimizationSnapshot = useRef(null)
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('picosos-kitchen-tasks-v1') || '[]') } catch { return [] }
  })
  const [estimates, setEstimates] = useState(() => {
    try { return JSON.parse(localStorage.getItem('picosos-kitchen-estimates-v1') || '{}') } catch { return {} }
  })
  const [recommendation, setRecommendation] = useState(null)
  const [ready, setReady] = useState(false)
  const [decisions, setDecisions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('picosos-kitchen-decisions-v1') || '[]') } catch { return [] }
  })

  useEffect(() => {
    let mounted = true
    Promise.all([kitchenRepository.listTasks(), kitchenRepository.listEstimates()])
      .then(([savedTasks, savedEstimates]) => {
        if (!mounted) return
        if (Array.isArray(savedTasks)) setTasks(savedTasks)
        if (savedEstimates && typeof savedEstimates === 'object') setEstimates(savedEstimates)
      })
      .catch((error) => console.error('No se pudo sincronizar la información de cocina:', error))
      .finally(() => { if (mounted) setReady(true) })
    return () => { mounted = false }
  }, [])

  useEffect(() => { if (ready) kitchenRepository.saveTasks(tasks).catch(console.error) }, [tasks, ready])
  useEffect(() => { if (ready) kitchenRepository.saveEstimates(estimates).catch(console.error) }, [estimates, ready])
  useEffect(() => {
    try { localStorage.setItem('picosos-kitchen-decisions-v1', JSON.stringify(decisions)) }
    catch (error) { console.error('No se pudo guardar el historial de decisiones:', error) }
  }, [decisions])

  const sendOrder = useCallback((mesa, items) => {
    const now = Date.now()
    const newTasks = []
    for (const item of items) {
      const sent = Number(item.enviadoCocina || 0)
      const unsent = Math.max(0, Number(item.cantidad || 0) - sent)
      for (let unit = 0; unit < unsent; unit += 1) {
        newTasks.push({
          id: makeId(),
          orderId: `${mesa.id}-${now}`,
          orderLabel: mesa.nombre,
          lineId: item.lineId,
          productId: item.id,
          productName: item.nombre,
          unitNumber: unit + 1,
          quantityInLine: unsent,
          estimatedMinutes: estimateForProduct(item, estimates),
          createdAt: now,
          status: 'pending',
          startedAt: null,
          completedAt: null,
          actualMinutes: null,
        })
      }
    }
    if (newTasks.length) setTasks((prev) => [...prev, ...newTasks])
    return newTasks.length
  }, [estimates])

  const startTask = useCallback((taskId) => {
    if (tasks.some((task) => task.status === 'in_progress')) return
    const selected = tasks.find((task) => task.id === taskId && task.status === 'pending')
    if (!selected) return
    const recommendedTaskId = recommendation?.sequence?.[0] ?? null
    setDecisions((prev) => [...prev, {
      timestamp: Date.now(),
      selectedTaskId: taskId,
      recommendedTaskId,
      method: recommendation?.method ?? 'FIFO',
      accepted: recommendedTaskId ? recommendedTaskId === taskId : null,
    }].slice(-500))
    setTasks((prev) => prev.map((task) => task.id === taskId && task.status === 'pending'
      ? { ...task, status: 'in_progress', startedAt: Date.now() }
      : task))
  }, [tasks, recommendation])

  const completeTask = useCallback((taskId) => {
    const task = tasks.find((item) => item.id === taskId && item.status === 'in_progress')
    if (!task) return
    const completedAt = Date.now()
    const actualMinutes = Math.max(0.1, (completedAt - task.startedAt) / 60_000)
    setTasks((prev) => prev.map((item) => item.id === taskId && item.status === 'in_progress'
      ? { ...item, status: 'completed', completedAt, actualMinutes }
      : item))
    setEstimates((current) => {
      const previous = current[task.productId] || { minutes: task.estimatedMinutes, samples: 0 }
      const minutes = updateEstimate(previous.minutes, actualMinutes, previous.samples)
      return { ...current, [task.productId]: { minutes, samples: previous.samples + 1 } }
    })
  }, [tasks])

  const cancelTask = useCallback((taskId) => {
    setTasks((prev) => prev.map((task) => task.id === taskId && task.status === 'pending'
      ? { ...task, status: 'cancelled', cancelledAt: Date.now() }
      : task))
  }, [])

  const optimize = useCallback(() => {
    const pending = tasks.filter((task) => task.status === 'pending')
    const active = tasks.find((task) => task.status === 'in_progress')
    const signature = JSON.stringify({
      pending: pending.map(({ id, orderId, createdAt, estimatedMinutes, dueAt }) => ({ id, orderId, createdAt, estimatedMinutes, dueAt })),
      active: active ? { id: active.id, startedAt: active.startedAt, estimatedMinutes: active.estimatedMinutes } : null,
    })
    if (optimizationSnapshot.current?.signature !== signature) {
      const remainingMs = active
        ? Math.max(0, active.estimatedMinutes * 60_000 - (Date.now() - active.startedAt))
        : 0
      const now = Date.now() + remainingMs
      optimizationSnapshot.current = { signature, now, seed: seedFromTasks(pending) }
    }
    const { now, seed } = optimizationSnapshot.current
    const result = optimizeKitchenQueue(tasks, { populationSize: 60, generations: 100, now, seed })
    setRecommendation(result)
    return result
  }, [tasks])

  useEffect(() => {
    if (tasks.some((task) => task.status === 'pending')) optimize()
    else setRecommendation(null)
  }, [tasks, optimize])

  const activeTask = tasks.find((task) => task.status === 'in_progress') || null
  const pendingTasks = tasks.filter((task) => task.status === 'pending')
  const completedTasks = tasks.filter((task) => task.status === 'completed')
  const visibleTasks = tasks.filter((task) => task.status !== 'cancelled')

  return {
    tasks, pendingTasks, completedTasks, visibleTasks, activeTask, recommendation, ready,
    sendOrder, startTask, completeTask, cancelTask, optimize,
    estimates, decisions,
  }
}
