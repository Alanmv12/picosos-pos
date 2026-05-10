import { useState, useEffect } from 'react'
import styles from './TopBar.module.css'

export default function TopBar() {
  const [hora, setHora] = useState('')

  useEffect(() => {
    const tick = () => {
      setHora(
        new Date().toLocaleTimeString('es-MX', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      )
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <header className={styles.bar}>
      <div className={styles.logo}>
        <img src="/logo.png" alt="logo" height={70} />
      </div>
      <div className={styles.right}>
        <span className={styles.hora}>{hora}</span>
      </div>
    </header>
  )
}
