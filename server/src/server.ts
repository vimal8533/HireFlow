import type { Server } from 'node:http'
import app from './app'
import { connectDatabase, disconnectDatabase } from './config/db'
import { env } from './config/env'

let server: Server | null = null

async function startServer(): Promise<void> {
  try {
    await connectDatabase()
    server = app.listen(env.port, () => {
      console.log(`HireFlow API running on http://localhost:${env.port} (${env.nodeEnv})`)
    })
  } catch (err) {
    console.error('Failed to start HireFlow API:', err instanceof Error ? err.message : err)
    process.exit(1)
  }
}

async function shutdown(signal: string): Promise<void> {
  console.log(`Received ${signal}. Shutting down gracefully...`)
  if (server) {
    await new Promise<void>((resolve) => {
      server?.close(() => resolve())
    })
  }
  await disconnectDatabase()
  process.exit(0)
}

process.on('SIGINT', () => {
  void shutdown('SIGINT')
})
process.on('SIGTERM', () => {
  void shutdown('SIGTERM')
})

void startServer()
