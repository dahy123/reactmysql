import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import {
  closeDatabasePool,
  testDatabaseConnection,
} from './db.js'

const app = express()
const port = Number(process.env.PORT || 3000)

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  }),
)
app.use(express.json())

app.get('/api/health', async (_request, response) => {
  try {
    await testDatabaseConnection()
    response.json({ status: 'ok', database: 'connected' })
  } catch (error) {
    console.error('Échec de la connexion à la base de données :', error)
    response.status(503).json({
      status: 'error',
      database: 'disconnected',
    })
  }
})

app.use((_request, response) => {
  response.status(404).json({ error: 'Route introuvable' })
})

async function startServer() {
  try {
    await testDatabaseConnection()
    const server = app.listen(port, () => {
      console.log(`Serveur démarré sur http://localhost:${port}`)
    })

    const shutdown = async (signal) => {
      console.log(`${signal} reçu, arrêt du serveur...`)
      server.close(async (error) => {
        if (error) {
          console.error('Erreur lors de l’arrêt du serveur :', error)
          process.exitCode = 1
        }

        try {
          await closeDatabasePool()
          process.exit()
        } catch (closeError) {
          console.error('Erreur lors de la fermeture MySQL :', closeError)
          process.exit(1)
        }
      })
    }

    process.once('SIGINT', () => shutdown('SIGINT'))
    process.once('SIGTERM', () => shutdown('SIGTERM'))
  } catch (error) {
    console.error('Impossible de démarrer le serveur :', error)
    process.exit(1)
  }
}

startServer()
