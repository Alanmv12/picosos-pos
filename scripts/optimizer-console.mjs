#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { optimizeKitchenQueue } from '../src/kitchen/kitchenScheduler.js'
import { evaluateSequenceDetailed } from '../src/algorithms/genetic/fitness.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const command = args[0] || 'demo'
const flags = {}
for (let i = 1; i < args.length; i += 1) {
  if (!args[i].startsWith('--')) continue
  const key = args[i].slice(2)
  const value = args[i + 1]
  if (value && !value.startsWith('--')) {
    flags[key] = value
    i += 1
  } else flags[key] = true
}
const noColor = Boolean(process.env.NO_COLOR) || process.env.TERM === 'dumb'
const c = (code, value) => noColor ? String(value) : `\u001b[${code}m${value}\u001b[0m`
const green = (v) => c('32;1', v)
const yellow = (v) => c('33;1', v)
const cyan = (v) => c('36;1', v)
const dim = (v) => c('2', v)
const bold = (v) => c('1', v)
const line = (char = '─', width = 76) => char.repeat(width)
const fmt = (n) => Number(n).toFixed(2)
const minutes = (ms) => `${(ms / 60_000).toFixed(1)} min`

function header(title = 'CONSOLA TÉCNICA · OPTIMIZADOR DE COCINA') {
  console.log(c('35;1', '╔' + '═'.repeat(74) + '╗'))
  console.log(c('35;1', '║') + ` ${bold(title.padEnd(73))}` + c('35;1', '║'))
  console.log(c('35;1', '╚' + '═'.repeat(74) + '╝'))
  console.log(dim(" Picoso's POS  •  Single Machine Scheduling  •  GA / FIFO / SPT"))
  console.log()
}
function help() {
  header('AYUDA · CONSOLA DEL OPTIMIZADOR')
  console.log(`${cyan('npm run optimizer:console')}                  Ejecutar escenario demo`)
  console.log(`${cyan('npm run optimizer:console -- demo')}          Ejecutar demo reproducible`)
  console.log(`${cyan('npm run optimizer:console -- analyze archivo.json')} Analizar una cola JSON`)
  console.log(`${cyan('npm run optimizer:console -- benchmark [N]')}  Comparar N semillas del GA`)
  console.log(`${cyan('npm run optimizer:console -- help')}          Mostrar esta ayuda`)
  console.log()
  console.log(bold('Opciones:'))
  console.log('  --seed 123       Semilla reproducible del GA')
  console.log('  --now 1796155200000  Instante de evaluación (Unix ms)')
  console.log('  --file ruta.json Archivo de entrada para analyze/benchmark')
  console.log()
  console.log(dim('Formato JSON: { "now": 1796155200000, "tasks": [{ "id", "orderId", "productName", "estimatedMinutes", "createdAt", "status" }] }'))
}
function loadScenario(file) {
  const full = path.resolve(process.cwd(), file)
  if (!fs.existsSync(full)) throw new Error(`No existe el archivo: ${full}`)
  const data = JSON.parse(fs.readFileSync(full, 'utf8'))
  const tasks = Array.isArray(data) ? data : data.tasks
  if (!Array.isArray(tasks)) throw new Error('El JSON debe contener un arreglo "tasks" o ser directamente un arreglo.')
  const normalized = tasks.map((task, index) => ({
    id: String(task.id ?? `TASK-${index + 1}`),
    orderId: String(task.orderId ?? task.orderLabel ?? `ORDER-${index + 1}`),
    orderLabel: task.orderLabel ?? task.orderId ?? `Pedido ${index + 1}`,
    productName: task.productName ?? task.nombre ?? `Producto ${index + 1}`,
    estimatedMinutes: Math.max(0.1, Number(task.estimatedMinutes ?? task.tiempoEstimado ?? 1)),
    createdAt: Number(task.createdAt ?? task.horaRecepcion ?? Date.now()),
    dueAt: task.dueAt ? Number(task.dueAt) : null,
    status: task.status ?? 'pending',
  }))
  return { tasks: normalized, now: Number(data.now ?? Date.now()), description: data.description ?? '' }
}
function printScenario(tasks, now, description) {
  console.log(bold('ENTRADA'))
  if (description) console.log(dim(`  ${description}`))
  console.log(`  Trabajos pendientes : ${tasks.length}`)
  console.log(`  Comandas            : ${new Set(tasks.map((t) => t.orderId)).size}`)
  console.log(`  Instante evaluación : ${new Date(now).toISOString()}`)
  console.log()
  console.log('  ID       COMANDA       PRODUCTO                         DURACIÓN   ANTIGÜEDAD')
  console.log('  ' + line('─', 72))
  for (const task of tasks) {
    const age = Math.max(0, (now - task.createdAt) / 60_000)
    console.log(`  ${task.id.padEnd(8)} ${String(task.orderLabel).slice(0, 12).padEnd(13)} ${String(task.productName).slice(0, 31).padEnd(32)} ${String(task.estimatedMinutes).padStart(5)} min   ${minutes(age)}`)
  }
  console.log()
}
function printResult(tasks, now, options = {}) {
  const started = performance.now()
  const result = optimizeKitchenQueue(tasks, { now, seed: options.seed, populationSize: 60, generations: 100, patience: 20 })
  const elapsed = performance.now() - started
  console.log(bold('COMPARACIÓN DE MÉTODOS'))
  console.log('  MÉTODO       COSTO FITNESS       RESULTADO')
  console.log('  ' + line('─', 63))
  for (const item of result.comparisons) {
    const chosen = item.method === result.method
    console.log(`  ${(chosen ? green('▶ ') : '  ')}${item.method.padEnd(10)} ${fmt(item.cost).padStart(12)}       ${chosen ? green('RECOMENDADO') : dim('alternativa')}`)
  }
  console.log()
  console.log(bold('DIAGNÓSTICO DEL ALGORITMO GENÉTICO'))
  console.log(`  Semilla reproducible : ${result.seed}`)
  console.log(`  Generaciones         : ${result.generations ?? 0}`)
  console.log(`  Población            : 60 individuos`)
  console.log(`  Cruce OX             : 0.85`)
  console.log(`  Mutación swap        : 0.15`)
  console.log(`  Elitismo             : 2 individuos`)
  console.log(`  Tiempo de cálculo    : ${elapsed.toFixed(2)} ms`)
  console.log(`  Mejor método         : ${green(result.method)}`)
  console.log(`  Costo seleccionado   : ${fmt(result.cost)}`)
  const breakdown = evaluateSequenceDetailed(result.sequence, tasks, { now, alpha: 1, beta: 2 })
  console.log(`  Coeficientes         : α=${breakdown.alpha} · β=${breakdown.beta}`)
  console.log(`  Costo de espera      : ${fmt(breakdown.waitingCost)}`)
  console.log(`  Costo de retraso     : ${fmt(breakdown.latenessCost)}`)
  console.log(`  Modelo               : máquina única · trabajos no interrumpibles`)
  console.log(`  Fitness              : α·espera ponderada + β·retraso por comanda`)
  console.log(`  Peso antigüedad      : 1 + min(2, edad_min / 10)`)
  console.log()
  const byId = new Map(tasks.map((task) => [task.id, task]))
  console.log(bold('SECUENCIA RECOMENDADA'))
  console.log('  ORDEN  ID       COMANDA       PRODUCTO                         INICIO → FIN')
  console.log('  ' + line('─', 76))
  let clock = now
  result.sequence.forEach((id, index) => {
    const task = byId.get(id)
    if (!task) return
    const start = Math.max(clock, task.createdAt)
    const finish = start + task.estimatedMinutes * 60_000
    console.log(`  ${(index + 1).toString().padStart(2)}     ${id.padEnd(8)} ${String(task.orderLabel).slice(0, 12).padEnd(13)} ${String(task.productName).slice(0, 31).padEnd(32)} ${new Date(start).toLocaleTimeString()} → ${new Date(finish).toLocaleTimeString()}`)
    clock = finish
  })
  console.log()
  console.log(dim('Nota: el costo es una métrica interna de comparación; no representa pesos ni minutos directamente.'))
  console.log(dim('La secuencia es una recomendación. El cocinero conserva el control de ejecución.'))
  console.log()
  return result
}
function benchmark(tasks, now, runs, baseSeed) {
  console.log(bold(`BENCHMARK · ${runs} EJECUCIONES CON SEMILLAS DIFERENTES`))
  const values = []
  const start = performance.now()
  for (let i = 0; i < runs; i += 1) {
    const seed = baseSeed + i
    const result = optimizeKitchenQueue(tasks, { now, seed })
    values.push({ seed, method: result.method, cost: result.cost })
  }
  const elapsed = performance.now() - start
  const costs = values.map((v) => v.cost)
  const mean = costs.reduce((a, b) => a + b, 0) / costs.length
  const best = Math.min(...costs)
  const worst = Math.max(...costs)
  const gaWins = values.filter((v) => v.method === 'GA').length
  console.log(`  Mejor costo       : ${fmt(best)}`)
  console.log(`  Costo promedio    : ${fmt(mean)}`)
  console.log(`  Peor costo        : ${fmt(worst)}`)
  console.log(`  GA elegido        : ${gaWins}/${runs} ejecuciones`)
  console.log(`  Tiempo total      : ${elapsed.toFixed(2)} ms`)
  console.log()
  console.log(dim('Cada ejecución conserva el mismo escenario y el mismo instante de evaluación.'))
  console.log(dim('El cambio de semilla permite medir la variabilidad propia del algoritmo genético.'))
  console.log()
}

try {
  if (command === 'help' || command === '--help' || command === '-h') {
    help()
    process.exit(0)
  }
  const defaultFile = ['demo', 'benchmark'].includes(command) ? 'examples/kitchen-queue.json' : null
  const fileArg = flags.file || (command === 'analyze' ? args[1] : null) || defaultFile
  if (!fileArg) throw new Error('Indica un archivo JSON. Usa "demo" o --file examples/kitchen-queue.json.')
  const scenario = loadScenario(fileArg)
  const now = Number(flags.now || scenario.now)
  const seed = Number(flags.seed || 20261201)
  const tasks = scenario.tasks.filter((task) => task.status === 'pending')
  header(command === 'benchmark' ? 'ANÁLISIS EXPERIMENTAL · BENCHMARK' : 'CONSOLA TÉCNICA · OPTIMIZADOR DE COCINA')
  printScenario(tasks, now, scenario.description)
  if (command === 'benchmark') {
    const runs = Math.max(1, Math.min(1000, Number(args[1]) || 30))
    benchmark(tasks, now, runs, seed)
  } else {
    printResult(tasks, now, { seed })
    if (command !== 'demo' && command !== 'analyze') console.log(yellow(`Comando desconocido "${command}"; se ejecutó el análisis estándar.`))
  }
  console.log(green('✓ Análisis terminado correctamente.'))
} catch (error) {
  console.error(c('31;1', `\n✖ Error: ${error.message}`))
  console.error(dim('Ejecuta: npm run optimizer:console -- help'))
  process.exitCode = 1
}
