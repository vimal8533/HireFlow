import type { Request, Response } from 'express'
import { getDatabaseStatus } from '../config/db'

export function getHealth(_req: Request, res: Response): void {
  const database = getDatabaseStatus()
  const isHealthy = database === 'connected'

  res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    service: 'HireFlow API',
    status: isHealthy ? 'ok' : 'degraded',
    database,
  })
}
