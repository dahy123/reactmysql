import { useCallback, useEffect, useState } from 'react'
import './App.css'

function App() {
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('Test de la connexion en cours...')

  const requestDatabaseStatus = useCallback(async () => {
    try {
      const response = await fetch('/api/health')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.database || 'Connexion impossible')
      }

      return { status: 'success', message: 'Connexion à MySQL réussie.' }
    } catch (error) {
      return {
        status: 'error',
        message: error instanceof Error ? error.message : 'Connexion impossible',
      }
    }
  }, [])

  const checkDatabase = useCallback(async () => {
    setStatus('loading')
    setMessage('Test de la connexion en cours...')

    const result = await requestDatabaseStatus()
    setStatus(result.status)
    setMessage(result.message)
  }, [requestDatabaseStatus])

  useEffect(() => {
    let active = true

    requestDatabaseStatus().then((result) => {
      if (active) {
        setStatus(result.status)
        setMessage(result.message)
      }
    })

    return () => {
      active = false
    }
  }, [requestDatabaseStatus])

  return (
    <main className="database-test">
      <section className="database-card">
        <p className="eyebrow">React + Express + MySQL</p>
        <h1>Test de connexion à la base de données</h1>
        <p className={`status status-${status}`} role="status">
          {message}
        </p>
        <button type="button" onClick={checkDatabase} disabled={status === 'loading'}>
          Tester à nouveau
        </button>
      </section>
    </main>
  )
}

export default App
