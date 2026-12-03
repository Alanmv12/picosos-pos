import { useMemo } from 'react'
import styles from './PantallaCocina.module.css'

function elapsedLabel(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000))
  return minutes < 1 ? 'Hace menos de 1 min' : `Hace ${minutes} min`
}

export default function PantallaCocina({
  tasks, pendingTasks, completedTasks, activeTask, recommendation, decisions = [], ready = true,
  onOptimize, onStart, onComplete, onCancel, onBack, onExport,
}) {
  const pendingOrder = useMemo(() => {
    if (!recommendation?.sequence?.length) return [...pendingTasks].sort((a, b) => a.createdAt - b.createdAt)
    const byId = new Map(pendingTasks.map((task) => [task.id, task]))
    return recommendation.sequence.map((id) => byId.get(id)).filter(Boolean)
  }, [pendingTasks, recommendation])

  const totalMinutes = pendingOrder.reduce((sum, task) => sum + task.estimatedMinutes, 0)
  const answeredDecisions = decisions.filter((decision) => decision.accepted !== null)
  const acceptanceRate = answeredDecisions.length
    ? Math.round(answeredDecisions.filter((decision) => decision.accepted).length / answeredDecisions.length * 100)
    : null

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <div>
          <div className={styles.brand}>🌶 Picoso's <span>· Cocina</span></div>
          <p>Cola de preparación y recomendación inteligente{!ready ? ' · Sincronizando…' : ''}</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.exportButton} onClick={onExport}>↓ Exportar cola</button>
          <button className={styles.backButton} onClick={onBack}>← Volver a mesas</button>
        </div>
      </header>

      <section className={styles.metrics}>
        <article><strong>{pendingTasks.length}</strong><span>Pendientes</span></article>
        <article><strong>{activeTask ? '1' : '0'}</strong><span>En preparación</span></article>
        <article><strong>{completedTasks.length}</strong><span>Terminados</span></article>
        <article><strong>{totalMinutes} min</strong><span>Trabajo pendiente estimado</span></article>
      </section>

      <section className={styles.optimizer}>
        <div>
          <h2>Planificador de cocina</h2>
          <p>Compara Algoritmo Genético, FIFO y SPT. La recomendación no bloquea el criterio del cocinero.</p>
          {recommendation && (
            <div className={styles.result}>
              Mejor método: <b>{recommendation.method}</b>
              {recommendation.generations ? ` · ${recommendation.generations} generaciones` : ''}
              <div className={styles.comparisons}>
                {recommendation.comparisons?.map((item) => (
                  <span key={item.method}>{item.method}: {item.cost}</span>
                ))}
              </div>
            </div>
          )}
        </div>
        <button className={styles.optimizeButton} onClick={onOptimize} disabled={pendingTasks.length < 2}>
          ✦ Optimizar cola
        </button>
      </section>

      {activeTask && (
        <section className={styles.activeCard}>
          <div>
            <span className={styles.status}>EN PREPARACIÓN</span>
            <h2>{activeTask.productName}</h2>
            <p>{activeTask.orderLabel} · Inició {elapsedLabel(activeTask.startedAt)}</p>
          </div>
          <button onClick={() => onComplete(activeTask.id)}>Marcar terminado</button>
        </section>
      )}

      <p className={styles.acceptance}>Recomendaciones aceptadas: {acceptanceRate === null ? 'Sin datos todavía' : `${acceptanceRate}% (${answeredDecisions.length} decisiones)`}</p>

      <section className={styles.queueSection}>
        <div className={styles.sectionHeading}>
          <h2>Siguiente preparación</h2>
          <span>{pendingOrder.length} productos en espera</span>
        </div>
        {pendingOrder.length === 0 ? (
          <div className={styles.empty}>No hay productos pendientes. Envía una comanda desde la pantalla de venta.</div>
        ) : (
          <div className={styles.queue}>
            {pendingOrder.map((task, index) => (
              <article className={styles.taskCard} key={task.id}>
                <div className={styles.position}>{index + 1}</div>
                <div className={styles.taskInfo}>
                  <h3>{task.productName}</h3>
                  <p>{task.orderLabel} · {elapsedLabel(task.createdAt)}</p>
                </div>
                <div className={styles.duration}>~{task.estimatedMinutes} min</div>
                <button className={styles.startButton} onClick={() => onStart(task.id)} disabled={Boolean(activeTask)}>
                  Preparar
                </button>
                <button className={styles.cancelButton} onClick={() => onCancel(task.id)} title="Cancelar preparación">×</button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className={styles.historySection}>
        <h2>Terminados recientemente</h2>
        {completedTasks.length === 0 ? <p className={styles.muted}>Todavía no hay preparaciones terminadas.</p> : (
          <div className={styles.historyList}>
            {[...completedTasks].slice(-8).reverse().map((task) => (
              <div key={task.id}>
                <span>{task.productName} · {task.orderLabel}</span>
                <small>{task.actualMinutes?.toFixed(1)} min reales</small>
              </div>
            ))}
          </div>
        )}
      </section>
      <p className={styles.footerNote}>Los tiempos iniciales son estimaciones configurables. El sistema los ajusta gradualmente con preparaciones registradas.</p>
    </main>
  )
}
