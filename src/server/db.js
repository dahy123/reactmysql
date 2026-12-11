import 'dotenv/config'
import mysql from 'mysql'

const requiredVariables = [
  'DB_HOST',
  'DB_USER',
  'DB_NAME',
]

const missingVariables = requiredVariables.filter(
  (variable) => !process.env[variable],
)

if (missingVariables.length > 0) {
  throw new Error(
    `Variables d'environnement manquantes : ${missingVariables.join(', ')}`,
  )
}

if (process.env.DB_PASSWORD === undefined) {
  throw new Error("Variable d'environnement manquante : DB_PASSWORD")
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
  charset: 'utf8mb4',
})

export function query(sql, values) {
  return new Promise((resolve, reject) => {
    pool.query(sql, values, (error, results) => {
      if (error) {
        reject(error)
        return
      }

      resolve(results)
    })
  })
}

export function testDatabaseConnection() {
  return query('SELECT 1 AS connection_ok')
}

export function closeDatabasePool() {
  return new Promise((resolve, reject) => {
    pool.end((error) => {
      if (error) {
        reject(error)
        return
      }

      resolve()
    })
  })
}
